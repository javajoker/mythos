#!/usr/bin/env python3
"""Apply and persist human (initiator) review decisions to KG attributes.

Reads a review-actions JSONL file ({"attribute_id", "decision":
"accepted|contested|rejected", "note"?, "reviewer"?, "date"?}), upserts
the decisions into the persistent ledger `ledgers/review-decisions.jsonl`
so they survive KG rebuilds (`check_all.py`), and applies the ledger to
`kg/attributes.jsonl`.

Usage:
  python3 tools/shj/apply_review.py <review-actions.jsonl>
  python3 tools/shj/apply_review.py --apply-ledger
"""
import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ATTRS = ROOT / "projects/shanhaijing/data/derived/kg/attributes.jsonl"
LEDGER = ROOT / "projects/shanhaijing/ledgers/review-decisions.jsonl"
VALID = {"accepted", "contested", "rejected"}


def read_jsonl(path):
    if not path.exists():
        return []
    with path.open(encoding="utf-8") as fh:
        return [json.loads(line) for line in fh if line.strip()]


def write_jsonl(path, rows):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as fh:
        for row in rows:
            fh.write(json.dumps(row, ensure_ascii=False) + "\n")


def upsert_ledger(actions):
    ledger = {r["attribute_id"]: r for r in read_jsonl(LEDGER) if r.get("attribute_id")}
    skipped = 0
    for act in actions:
        aid = act.get("attribute_id")
        dec = act.get("decision")
        if not aid or dec not in VALID:
            skipped += 1
            continue
        ledger[aid] = {
            "attribute_id": aid,
            "decision": dec,
            "reviewer": act.get("reviewer", "initiator"),
            "date": act.get("date", str(date.today())),
            **({"note": act["note"]} if act.get("note") else {}),
        }
    ordered = [ledger[k] for k in sorted(ledger)]
    write_jsonl(LEDGER, ordered)
    return ordered, skipped


def apply_decisions(decisions):
    if not decisions:
        print("review ledger empty; 0 applied")
        return 0
    rows = read_jsonl(ATTRS)
    by_id = {a["id"]: a for a in rows}
    applied, missing = 0, []
    for act in decisions:
        aid = act["attribute_id"]
        a = by_id.get(aid)
        if not a:
            missing.append(aid)
            continue
        a["status"] = act["decision"]
        prov = a.setdefault("provenance", {})
        prov["reviewed_by"] = act.get("reviewer", "initiator")
        prov["review_date"] = act.get("date", str(date.today()))
        if act.get("note"):
            prov["review_note"] = act["note"]
        applied += 1
    write_jsonl(ATTRS, rows)
    print(f"applied {applied}; missing {len(missing)} (ledger total {len(decisions)})")
    for m in missing[:10]:
        print("  missing:", m)
    return 1 if missing else 0


def main(argv):
    if len(argv) == 2 and argv[1] == "--apply-ledger":
        return apply_decisions(read_jsonl(LEDGER))
    if len(argv) == 2:
        actions = read_jsonl(Path(argv[1]))
        decisions, skipped = upsert_ledger(actions)
        if skipped:
            print(f"skipped {skipped} invalid action(s)")
        return apply_decisions(decisions)
    print("usage: apply_review.py <review-actions.jsonl> | --apply-ledger")
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
