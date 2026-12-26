import pathlib
import sys
import unittest


SCRIPT_DIR = pathlib.Path(__file__).resolve().parents[1] / ".claude" / "skills" / "study-buddy" / "scripts"
sys.path.insert(0, str(SCRIPT_DIR))

import ocr_cli  # noqa: E402


class ParsePagesTests(unittest.TestCase):
    def test_parses_and_deduplicates_ranges(self):
        self.assertEqual(ocr_cli.parse_pages("1,3-4,4"), [1, 3, 4])

    def test_rejects_non_positive_or_malformed_pages(self):
        for spec in ("0", "-1", "2-1", "1,,2", "1-x", ""):
            with self.subTest(spec=spec):
                with self.assertRaises(ValueError):
                    ocr_cli.parse_pages(spec)

    def test_out_of_range_selection_exits_with_environment_error(self):
        with self.assertRaises(SystemExit) as ctx:
            ocr_cli.select_pages(1, [2], "exam.pdf")
        self.assertEqual(ctx.exception.code, 2)


if __name__ == "__main__":
    unittest.main()
