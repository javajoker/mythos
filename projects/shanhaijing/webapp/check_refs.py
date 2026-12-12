#!/usr/bin/env python3
"""check_refs.py — 核對 webapp 前端引用的 data/images/maps 文件、.js 回退檔與 1:1 映射完整性，且無外部依賴。

用法：python3 check_refs.py（在 webapp/ 目錄內運行）
退出碼 0 = 全部通過。
"""
import hashlib
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)

errors = []
warnings = []


def check(path, why):
    if not os.path.isfile(path):
        errors.append(f"缺失 {path}（{why}）")


def sha256(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


# 1. data/*.json 與 file:// 回退 .js 同步核對（含分片）
DATASETS = [
    "entries", "graph", "graph-index", "graph-edges", "map-chains", "map-points",
    "basemap", "adjudications", "manifest", "timelapse",
]
if os.path.isdir("data/graph-shards"):
    for fn in sorted(os.listdir("data/graph-shards")):
        if fn.endswith(".json"):
            DATASETS.append("graph-shards/" + fn[:-5])
for name in DATASETS:
    jp = f"data/{name}.json"
    jsp = f"data/{name}.js"
    check(jp, "Store.load")
    check(jsp, "file:// 回退")
    if os.path.isfile(jp) and os.path.isfile(jsp):
        jtxt = open(jp, encoding="utf-8").read().strip()
        jstxt = open(jsp, encoding="utf-8").read().strip()
        prefix = f"window.SHJ_DATA=window.SHJ_DATA||{{}};window.SHJ_DATA[{json.dumps(name)}]="
        if not jstxt.startswith(prefix) or not jstxt.endswith(";"):
            errors.append(f"{jsp} 格式不符合 Store.loadViaScript 規範")
        elif jstxt[len(prefix):-1] != jtxt:
            errors.append(f"{jsp} 與 {jp} 內容不同步（請重跑 webapp_export.py）")

# 2. 1:1 正式映射完整度核對（map-chains + map-points）
if os.path.isfile("data/map-chains.json"):
    mc = json.load(open("data/map-chains.json", encoding="utf-8"))
    miss_st = [
        f"{c['slug']}#{p['o']}" for c in mc.get("chains", [])
        for p in c.get("points", []) if not p.get("entry")
    ]
    if miss_st:
        errors.append(f"map-chains.json 有 {len(miss_st)} 站缺少 entry：{miss_st[:5]}")

if os.path.isfile("data/map-points.json"):
    mp = json.load(open("data/map-points.json", encoding="utf-8"))
    miss_pt = [p.get("name") for p in mp if not p.get("entry")]
    if miss_pt:
        errors.append(f"map-points.json 有 {len(miss_pt)} 個地點缺少 entry：{miss_pt[:5]}")
    wrong_bk = [
        f"{p.get('name')}({p.get('book')}!={p.get('entry')})"
        for p in mp if p.get("book") and p.get("entry") and not p["entry"].startswith(f"SHJ-{p['book']}-")
    ]
    if wrong_bk:
        errors.append(f"map-points.json 有 {len(wrong_bk)} 個跨卷錯配：{wrong_bk[:5]}")

# 3. adjudications.json 不得殘留失效 ../docs/ 相對鏈接
if os.path.isfile("data/adjudications.json"):
    adjs = json.load(open("data/adjudications.json", encoding="utf-8"))
    for a in adjs:
        if "../docs/" in a.get("content", ""):
            errors.append(f"adjudications.json 內 {a.get('file')} 殘留失效相對鏈接 ../docs/")

# 4. entries.json 引用的圖片
entries = json.load(open("data/entries.json", encoding="utf-8"))
srcs = set()
for e in entries:
    for im in e["images"]:
        srcs.add(im["src"])
    for m in re.finditer(r"!\[[^\]]*\]\(([^)\s]+)\)", e["reading_md"]):
        srcs.add(m.group(1))
for src in sorted(srcs):
    src = re.sub(r"^(\.\./)*data/derived/era/adaptation/", "maps/", src)
    check(src, "entries.json 配圖")
    if not src.startswith(("images/", "maps/")):
        warnings.append(f"配圖不在 images/ 或 maps/ 下：{src}")

# 5. reading_md 裡的地圖鏈接
for e in entries:
    for m in re.finditer(r"\]\((\.\./)*data/derived/era/adaptation/([^)\s]+)\)", e["reading_md"]):
        check(f"maps/{m.group(2)}", f"{e['id']} 地圖鏈接")

# 6. webapp/maps/*.svg 與源目錄 adaptation/*.svg 同步核對
adj_dir = os.path.normpath(os.path.join(ROOT, "..", "data", "derived", "era", "adaptation"))
if os.path.isdir(adj_dir):
    src_svgs = sorted(f for f in os.listdir(adj_dir) if f.endswith("-map.svg") or f.endswith("-overview.svg"))
    for fn in src_svgs:
        dst = os.path.join("maps", fn)
        if not os.path.isfile(dst):
            errors.append(f"maps/{fn} 缺失（源目錄存在）")
        elif sha256(dst) != sha256(os.path.join(adj_dir, fn)):
            errors.append(f"maps/{fn} 與源 SVG 不同步（請重跑 webapp_export.py）")

# 7. app.js 中 BOOKS 引用的地圖
appjs = open("js/app.js", encoding="utf-8").read()
for m in sorted(set(re.findall(r"'((?:book\d+|[a-z0-9-]+-map|[a-z]+-overview)\.svg)'", appjs))):
    check(f"maps/{m}", "app.js BOOKS.maps")

# 8. HTML 引用的本地資源 + 外部依賴掃描
for html in sorted(f for f in os.listdir(".") if f.endswith(".html")):
    text = open(html, encoding="utf-8").read()
    for m in re.findall(r'(?:src|href)="([^"#]+)"', text):
        if m.startswith(("http://", "https://", "//", "mailto:")):
            errors.append(f"{html} 引用外部資源：{m}")
        elif not m.startswith(("data:", "#")) and ":" not in m.split("/")[0]:
            if not re.search(r"\?\w+=", m) and not m.endswith(".html"):
                check(m.split("?")[0], f"{html} 引用")

# 9. JS 中不得有外部 URL（涵蓋全部前端 JS 模組）
for js in ["js/app.js", "js/map-core.js", "js/map.js", "js/timelapse.js", "js/store.js", "js/kg.js"]:
    check(js, "前端腳本")
    if not os.path.isfile(js):
        continue
    text = open(js, encoding="utf-8").read()
    for m in re.findall(r'["\'](https?://[^"\']+)["\']', text):
        if m == "http://www.w3.org/2000/svg":
            continue
        errors.append(f"{js} 引用外部資源：{m}")

for w in warnings:
    print("WARN:", w)
if errors:
    print(f"\n{len(errors)} 個錯誤：")
    for e in errors:
        print("FAIL:", e)
    sys.exit(1)
print(f"OK：所有引用文件、離線 .js 回退、SVG 同步與 1:1 映射皆完整通過；無外部依賴（警告 {len(warnings)} 條）。")
