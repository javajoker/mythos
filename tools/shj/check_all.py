#!/usr/bin/env python3
"""One-shot regression: rebuild KG layers, apply persistent review ledger,
validate KG & bearings, re-render all maps with overflow audit, rebuild draft,
and run zero-omission / JSONL / SVG integrity checks.

All builders are deterministic and idempotent; this script rewrites derived
files in place. Exit non-zero on any failure.

Usage: python3 tools/shj/check_all.py [--with-webapp]
"""
import argparse
import glob as g
import json
import re
import subprocess
import sys
import xml.dom.minidom
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SHJ = ROOT / "projects/shanhaijing"
ADJ = SHJ / "data/derived/era/adaptation"
FAIL = []


def step(name, cmd, grep_bad=None):
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    out = (r.stdout or "") + (r.stderr or "")
    bad = r.returncode != 0
    if grep_bad and re.search(grep_bad, out):
        bad = True
    print(("FAIL" if bad else " ok "), name)
    if bad:
        FAIL.append((name, out[-1500:]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--with-webapp", action="store_true",
                    help="Also run webapp_export.py and webapp/check_refs.py")
    args = ap.parse_args()

    # 1. KG 層（順序依賴）
    step("kg_v1_assemble", ["python3", "tools/shj/kg_v1_assemble.py"])
    step("kg_readings_build", ["python3", "tools/shj/kg_readings_build.py"])
    step("kg_assoc_ded_build", ["python3", "tools/shj/kg_assoc_ded_build.py"])
    step("kg_framework_build", ["python3", "tools/shj/kg_framework_build.py"])
    step("kg_edges_build", ["python3", "tools/shj/kg_edges_build.py"])
    if (SHJ / "ledgers/review-decisions.jsonl").exists():
        step("apply_review_ledger", ["python3", "tools/shj/apply_review.py", "--apply-ledger"])
    step("kg_validate", ["python3", "-I", "tools/shj/kg_validate.py", "--require-graph"], grep_bad=r"ERROR")

    # 2. 走向審計（嚴格 A+B 層全檢，26/26 fit_coords 單一真相源）
    step("audit_bearings", ["python3", "tools/shj/audit_bearings.py", "--strict-b"])

    # 3. 地圖審計
    for f in sorted(f for f in g.glob(str(ADJ / "specs/*-map.json")) if not Path(f).name.startswith("book")):
        step("render " + Path(f).name, ["python3", "tools/shj/render_nanci_map.py", f], grep_bad=r"overflow: \[")
    overview_specs = sorted(
        f for f in (g.glob(str(ADJ / "specs/*-overview.json")) + g.glob(str(ADJ / "specs/book*-map.json")))
        if Path(f).name != "shanjing-overview.json"
    )
    for f in overview_specs:
        step("render " + Path(f).name, ["python3", "tools/shj/render_overview_map.py", f], grep_bad=r"overflow: \[")
    step("build_shanjing_overview", ["python3", "tools/shj/build_shanjing_overview.py"])
    step("render shanjing-overview", ["python3", "tools/shj/render_overview_map.py", str(ADJ / "specs/shanjing-overview.json")], grep_bad=r"overflow: \[")

    # 4. 草稿重建
    step("draft_wuzang_build", ["python3", "tools/shj/draft_wuzang_build.py"])

    # 5. 零遺漏與結構核對
    # 5a. JSONL 逐行可解析（涵蓋 derived、ledgers、data/era、deliverables）
    bad_jsonl = []
    jsonl_files = sorted(
        list(SHJ.glob("data/derived/**/*.jsonl"))
        + list(SHJ.glob("data/era/*.jsonl"))
        + list(SHJ.glob("ledgers/*.jsonl"))
        + list(SHJ.glob("deliverables/**/*.jsonl"))
    )
    for f in jsonl_files:
        try:
            with f.open(encoding="utf-8") as fh:
                for i, l in enumerate(fh, 1):
                    if l.strip():
                        json.loads(l)
        except Exception as e:
            bad_jsonl.append(f"{f.name}:{i} {e}")
    print(("FAIL" if bad_jsonl else " ok "), f"jsonl validity ({len(jsonl_files)} files)")
    if bad_jsonl:
        FAIL.append(("jsonl", "\n".join(bad_jsonl[:10])))

    # 5a2. SVG 良構性（文字轉義缺漏會讓整圖無法顯示）
    bad_svg = []
    svg_files = sorted(ADJ.glob("*.svg"))
    for f in svg_files:
        try:
            xml.dom.minidom.parse(str(f))
        except Exception as e:
            bad_svg.append(f"{f.name}: {e}")
    print(("FAIL" if bad_svg else " ok "), f"svg well-formedness ({len(svg_files)} files)")
    if bad_svg:
        FAIL.append(("svg", "\n".join(bad_svg[:10])))

    # 5b. 框架書 mapping 實體名 → 草稿覆蓋
    books = {}
    for f in sorted(g.glob(str(SHJ / "deliverables/draft-v1/book-*.md"))):
        books[re.search(r"book-(\d+)-", f).group(1)] = Path(f).read_text(encoding="utf-8")
    miss = []
    for f in sorted(g.glob(str(ADJ / "book*-mappings.jsonl"))):
        bk = re.search(r"book(\d+)", f).group(1)
        with open(f, encoding="utf-8") as fh:
            for l in fh:
                if not l.strip():
                    continue
                d = json.loads(l)
                if "disposition" not in d:
                    continue
                base = re.split(r"[（(]", d["name"])[0]
                if base and base not in books.get(bk, ""):
                    miss.append((bk, d["name"]))
    print(("FAIL" if miss else " ok "), f"draft coverage (framework names) miss={len(miss)}")
    if miss:
        FAIL.append(("draft-coverage", str(miss[:10])))

    # 5c. KG 非 DOC 節點屬性覆蓋
    with open(SHJ / "data/derived/kg/attributes.jsonl", encoding="utf-8") as fh:
        attrs = [json.loads(l) for l in fh if l.strip()]
    covered = {a["subject"] for a in attrs if a["id"].startswith(("ATTMAP:", "ATTRD:", "ATTFW:", "ATTAD:"))}
    with open(SHJ / "data/derived/kg/nodes.jsonl", encoding="utf-8") as fh:
        nodes = [json.loads(l) for l in fh if l.strip()]
    miss_kg = [n["id"] for n in nodes if n["type"] != "DOC" and n["id"] not in covered]
    print(("FAIL" if miss_kg else " ok "), f"KG attribute coverage miss={len(miss_kg)}")
    if miss_kg:
        FAIL.append(("kg-coverage", str(miss_kg[:10])))

    # 6. 可選：Web App 導出與引用檢查
    if args.with_webapp:
        step("webapp_export", ["python3", "tools/shj/webapp_export.py"])
        step("webapp_check_refs", ["python3", "projects/shanhaijing/webapp/check_refs.py"])

    print()
    if FAIL:
        print(f"=== {len(FAIL)} FAILED ===")
        for n, o in FAIL:
            print(f"--- {n} ---\n{o[:600]}")
        return 1
    print("=== ALL CHECKS PASSED ===")
    return 0


if __name__ == "__main__":
    sys.exit(main())
