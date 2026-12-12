#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""五臧山經 26 鏈「嚴格走向」審計 v4（2026-12-12 強化版）。

三層檢驗：
A. 站位 vs 聲明腿（specs/<slug>.json legs 或 station-grid 內腿記錄）：
   每腿實際方位（fit_coords 優先、缺則退回網格）是否落在聲明方位 ±22.5° 容差錐。
B. 聲明腿 vs 原文腿（working-text.jsonl 逐條解析，複用 cn_numerals.parse）：
   腿數、逐腿方位/里數是否一致（不一致＝spec 腿被改動過，屬校勘留痕點）。
C. 覆蓋診斷：標註哪些鏈尚未設定 fit_coords（退回算術網格者 A 層必然為 0，不代表語義站位已經方位檢核）。

Exit code: non-zero if A-layer violations > 0 (use --strict-b to also fail on B-layer mismatches).
"""
import argparse
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import cn_numerals  # noqa: E402

SHJ = HERE.parents[1] / "projects/shanhaijing"
ADJ = SHJ / "data/derived/era/adaptation"
WORK = SHJ / "data/derived/working-text.jsonl"

BOOK_SLUGS = {"01": (3, "nanci"), "02": (4, "xici"), "03": (3, "beici"),
              "04": (4, "dongci"), "05": (12, "zhongci")}
DIRS = {"北": 0, "東北": 45, "東": 90, "東南": 135, "南": 180, "西南": 225, "西": 270, "西北": 315}

NUM = r"[〇零一二兩三四五六七八九十百千萬]+"
# Primary leg at start of entry; handles typo like 「三百裏五十里」 and compound legs like 「北水行五百里，流沙三百里」
LEG_RE = re.compile(
    rf"(?:又)?(東北|東南|西北|西南|[東南西北])(?:山行|水行)?({NUM})[里裏]"
    rf"(?:({NUM})[里裏])?"
    rf"(?:[，,](?:山行|水行|流沙)({NUM})[里裏])?"
    rf"(?:[，,]?(?:曰)?流沙[，,]?行({NUM})[里裏])?"
)
# Two-station single entry (e.g. SHJ-02-3-010: 西水行四百里，曰流沙，二百裏至于蠃母之山)
CONT_RE = re.compile(rf"曰流沙[，,]({NUM})[里裏]至于")


def parse_num(s):
    if not s:
        return 0
    val = cn_numerals.parse(s)
    return val if val is not None else 0


def text_legs(book, sub):
    out = []
    pref = f"SHJ-{book}-{sub}-"
    with WORK.open(encoding="utf-8") as fh:
        for line in fh:
            r = json.loads(line)
            eid = r.get("entry_id") or ""
            text = r.get("text") or ""
            if not eid.startswith(pref) or not text:
                continue
            m = LEG_RE.search(text)
            if m:
                bearing_deg = DIRS[m.group(1)]
                li = sum(parse_num(m.group(k)) for k in (2, 3, 4, 5))
                out.append((eid, bearing_deg, li))
                # Continuation station inside same entry (e.g., 流沙 → 蠃母之山)
                cm = CONT_RE.search(text[m.end():])
                if cm:
                    out.append((eid + "#2", bearing_deg, parse_num(cm.group(1))))
    return out


def bearing(p, q):
    dn = (q[1] - p[1]) * 110.9
    de = (q[0] - p[0]) * 111.3 * math.cos(math.radians((p[1] + q[1]) / 2))
    return math.degrees(math.atan2(de, dn)) % 360


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--strict-b", action="store_true", help="Also exit non-zero on B-layer mismatches")
    args = ap.parse_args()

    grand_bad = grand_mismatch = 0
    fit_chains = grid_only_chains = 0
    for book, (nsub, slugp) in BOOK_SLUGS.items():
        for sub in range(1, nsub + 1):
            slug = f"{slugp}{sub}"
            legs_decl = None
            gspec = ADJ / "specs" / f"{slug}.json"
            gridrecs = {}
            gfile = ADJ / f"{slug}-station-grid.jsonl"
            if gfile.exists():
                with gfile.open(encoding="utf-8") as fh:
                    for line in fh:
                        r = json.loads(line)
                        if "station" in r:
                            gridrecs[r["order"]] = r
            g_data = None
            if gspec.exists():
                g_data = json.loads(gspec.read_text(encoding="utf-8"))
                legs_decl = [tuple(l) if l else None for l in g_data["legs"]]
                n_st = len(g_data["stations"])
            elif gridrecs:
                n_st = max(gridrecs)
                legs_decl = []
                for i in range(1, n_st + 1):
                    lg = gridrecs.get(i, {}).get("leg")
                    legs_decl.append((DIRS.get(lg["bearing"], -1), lg["li"]) if lg else None)
            else:
                print(f"{slug}: 無 spec 亦無 grid")
                continue

            pos = {}
            mspec = ADJ / "specs" / f"{slug}-map.json"
            fit_count = 0
            if mspec.exists():
                fit_map = json.loads(mspec.read_text(encoding="utf-8")).get("fit_coords", {})
                fit_count = len(fit_map)
                for k, v in fit_map.items():
                    pos[int(k)] = tuple(v)
            if fit_count > 0:
                fit_chains += 1
            else:
                grid_only_chains += 1
            for o, r in gridrecs.items():
                if o not in pos:
                    pos[o] = (r["grid"]["0.385"]["lon"], r["grid"]["0.385"]["lat"])

            breaks = set((g_data or {}).get("breaks", []))
            deviations = {int(k): v for k, v in (g_data or {}).get("deviations", {}).items()}
            dev_count = 0
            bad = []
            for i in range(2, n_st + 1):
                if i in breaks:
                    continue
                dl = legs_decl[i - 1] if i - 1 < len(legs_decl) else None
                if not dl or dl[0] < 0:
                    continue
                p, q = pos.get(i - 1), pos.get(i)
                if not p or not q:
                    bad.append((i, "站位缺失"))
                    continue
                real = bearing(p, q)
                diff = (real - dl[0] + 180) % 360 - 180
                if abs(diff) > 22.5:
                    if i in deviations:
                        dev_count += 1
                        continue
                    bad.append((i, f"經文{dl[0]}° 實際{real:.1f}° 偏差{diff:+.1f}°（{dl[1]}里）"))

            tl = text_legs(book, sub)
            mism = []
            decl_legs = [l for l in legs_decl[1:] if l]
            if len(decl_legs) != len(tl):
                mism.append(f"腿數不合：聲明{len(decl_legs)} vs 文本{len(tl)}")
            for k, (d, t) in enumerate(zip(decl_legs, tl)):
                if d[0] != t[1] or d[1] != t[2]:
                    mism.append(f"腿{k+2}（{t[0]}）：聲明{d[0]}°/{d[1]}里 vs 文本{t[1]}°/{t[2]}里")
            grand_bad += len(bad)
            grand_mismatch += len(mism)
            src_tag = f"fit:{fit_count}/{n_st}" if fit_count else "grid-only"
            print(f"{slug:10s} [{src_tag:10s}]: 站 {n_st:2d} A層違背 {len(bad)}（豁免 {dev_count}）；B層不符 {len(mism)}")
            for i, msg in bad:
                print(f"    leg→站{i}: {msg}")
            for msg in mism[:6]:
                print(f"    B: {msg}")
    print(f"\n=== A層總違背 {grand_bad}；B層總不符 {grand_mismatch}；語義站位鏈 {fit_chains}/26（純網格鏈 {grid_only_chains}/26） ===")
    if grand_bad > 0 or (args.strict_b and grand_mismatch > 0):
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
