"""Calculate the next review date for the Study Buddy learning loop."""
from __future__ import annotations

import argparse
import json
import sys
from datetime import date, timedelta

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

CORRECT_INTERVALS = (1, 3, 7, 14, 30)


def parse_date(value: str) -> date:
    try:
        return date.fromisoformat(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(f"invalid date: {value}") from exc


def schedule(base: date, correct_count: int, result: str, exam_date: date | None) -> dict[str, object]:
    if correct_count < 0:
        raise ValueError("correct_count must be >= 0")
    if result == "correct":
        next_count = correct_count + 1
        interval = CORRECT_INTERVALS[min(next_count - 1, len(CORRECT_INTERVALS) - 1)]
        reason = f"连续答对{next_count}次"
    elif result in {"incorrect", "variant-fail"}:
        next_count = 0
        interval = 0 if result == "incorrect" else 1
        reason = "错题当天补做" if result == "incorrect" else "变式题答错，次日重测"
    else:
        raise ValueError("result must be correct, incorrect, or variant-fail")
    target = base + timedelta(days=interval)
    capped = False
    if exam_date and target >= exam_date:
        target = max(base, exam_date - timedelta(days=1))
        capped = True
        reason += "，已按考试日期前移"
    return {
        "base_date": base.isoformat(),
        "result": result,
        "correct_count": next_count,
        "interval_days": (target - base).days,
        "next_review": target.isoformat(),
        "reason": reason,
        "capped_by_exam": capped,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="计算学习回路的下一次复习日期")
    parser.add_argument("--date", type=parse_date, default=date.today(), help="最近一次检验日期，格式 YYYY-MM-DD")
    parser.add_argument("--correct-count", type=int, default=0, help="检验前连续答对次数")
    parser.add_argument("--result", choices=("correct", "incorrect", "variant-fail"), required=True)
    parser.add_argument("--exam-date", type=parse_date, help="考试日期，复习日期不会排到考试当天")
    args = parser.parse_args()
    try:
        result = schedule(args.date, args.correct_count, args.result, args.exam_date)
    except ValueError as exc:
        parser.error(str(exc))
    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    main()
