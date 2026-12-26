import pathlib
import sys
import tempfile
import unittest
from types import SimpleNamespace
from unittest.mock import patch


SCRIPT_DIR = pathlib.Path(__file__).resolve().parents[1] / ".claude" / "skills" / "study-buddy" / "scripts"
sys.path.insert(0, str(SCRIPT_DIR))

import ocr_cli  # noqa: E402
import check_env  # noqa: E402
import office_compat  # noqa: E402


class ParsePagesTests(unittest.TestCase):
    def test_parses_and_deduplicates_ranges(self):
        self.assertEqual(ocr_cli.parse_pages("1,3-4,4"), [1, 3, 4])

    def test_rejects_non_positive_or_malformed_pages(self):
        for spec in ("0", "-1", "2-1", "1,,2", "1-x", "", "1-100001"):
            with self.subTest(spec=spec):
                with self.assertRaises(ValueError):
                    ocr_cli.parse_pages(spec)

    def test_out_of_range_selection_exits_with_environment_error(self):
        with self.assertRaises(SystemExit) as ctx:
            ocr_cli.select_pages(1, [2], "exam.pdf")
        self.assertEqual(ctx.exception.code, 2)


class SafetyAndPersistenceTests(unittest.TestCase):
    def test_invalid_config_shape_exits_cleanly(self):
        with tempfile.TemporaryDirectory() as td:
            config = pathlib.Path(td) / "config.json"
            config.write_text("[]", encoding="utf-8")
            with self.assertRaises(SystemExit) as ctx:
                ocr_cli.load_config(pathlib.Path(td))
            self.assertEqual(ctx.exception.code, 2)

            config.write_text('{"vlm": []}', encoding="utf-8")
            with self.assertRaises(SystemExit) as ctx:
                ocr_cli.load_config(pathlib.Path(td))
            self.assertEqual(ctx.exception.code, 2)

    def test_invalid_manifest_shape_exits_cleanly(self):
        with tempfile.TemporaryDirectory() as td:
            manifest = pathlib.Path(td) / "manifest.json"
            manifest.write_text("[]", encoding="utf-8")
            with self.assertRaises(SystemExit) as ctx:
                ocr_cli.read_manifest(manifest, {"materials": []})
            self.assertEqual(ctx.exception.code, 2)

            manifest.write_text('{"materials": {}}', encoding="utf-8")
            with self.assertRaises(SystemExit) as ctx:
                ocr_cli.read_manifest(manifest, {"materials": []})
            self.assertEqual(ctx.exception.code, 2)

            manifest.write_text('{"materials": [{"id": "001"}]}', encoding="utf-8")
            with self.assertRaises(SystemExit) as ctx:
                ocr_cli.read_manifest(manifest, {"materials": []})
            self.assertEqual(ctx.exception.code, 2)

    def test_corrupt_cache_is_removed(self):
        with tempfile.TemporaryDirectory() as td:
            cache = pathlib.Path(td) / "chunk.json"
            cache.write_text("{broken", encoding="utf-8")
            with self.assertRaises(RuntimeError):
                ocr_cli.read_cache(cache)
            self.assertFalse(cache.exists())

    def test_atomic_json_write_round_trips(self):
        with tempfile.TemporaryDirectory() as td:
            cache = pathlib.Path(td) / "chunk.json"
            ocr_cli.atomic_write_json(cache, {"pages": []})
            self.assertEqual(ocr_cli.read_cache(cache), {"pages": []})
            self.assertEqual(list(pathlib.Path(td).glob("*.part")), [])

    def test_local_image_cannot_escape_cache_root(self):
        from PIL import Image

        with tempfile.TemporaryDirectory() as td:
            root = pathlib.Path(td) / ".缓存"
            root.mkdir()
            outside = pathlib.Path(td) / "outside.png"
            Image.new("RGB", (2, 2), "red").save(outside)
            with self.assertRaises(ocr_cli.ImageFetchError):
                ocr_cli.fetch_image(
                    "local:" + str(outside), pathlib.Path(td) / "out" / "image",
                    allowed_local_root=root, max_bytes=1024 * 1024)

    def test_local_image_inside_cache_root_is_copied(self):
        from PIL import Image

        with tempfile.TemporaryDirectory() as td:
            root = pathlib.Path(td) / ".缓存"
            root.mkdir()
            source = root / "nested" / "source.png"
            source.parent.mkdir()
            Image.new("RGB", (2, 2), "green").save(source)
            dest, retries = ocr_cli.fetch_image(
                "local:" + str(source), pathlib.Path(td) / "media" / "image",
                allowed_local_root=root, max_bytes=1024 * 1024)
            self.assertEqual(retries, 0)
            self.assertTrue(dest.is_file())

    def test_manifest_media_path_cannot_escape_course_media(self):
        with tempfile.TemporaryDirectory() as td:
            media = pathlib.Path(td) / "媒体"
            media.mkdir()
            with self.assertRaises(ValueError):
                ocr_cli.safe_media_path(media, "..\\outside.png")

    def test_completed_material_with_missing_image_is_not_skipped(self):
        with tempfile.TemporaryDirectory() as td:
            root = pathlib.Path(td)
            draft = root / "draft.md"
            draft.write_text("done", encoding="utf-8")
            mat = {
                "status": "ok",
                "dirname": "001_course",
                "images": {"p001_01": {"file": "missing.png"}},
            }
            self.assertFalse(ocr_cli.is_done(mat, draft, SimpleNamespace(enabled=False), root))

    def test_corrupt_image_map_is_not_treated_as_complete(self):
        with tempfile.TemporaryDirectory() as td:
            draft = pathlib.Path(td) / "draft.md"
            draft.write_text("done", encoding="utf-8")
            mat = {"status": "ok", "images": []}
            self.assertFalse(ocr_cli.is_done(mat, draft, SimpleNamespace(enabled=False)))

    def test_remote_image_size_is_limited_before_write(self):
        class Response:
            status_code = 200
            headers = {}

            def iter_content(self, chunk_size):
                return [b"x" * 32]

            def close(self):
                pass

        with patch("requests.get", return_value=Response()):
            with self.assertRaises(ocr_cli.ImageFetchError):
                ocr_cli.fetch_image(
                    "https://example.invalid/image.png", pathlib.Path(tempfile.gettempdir()) / "image",
                    attempts=1, max_bytes=16)

    def test_vlm_payload_is_compressed_to_limit(self):
        from PIL import Image

        with tempfile.TemporaryDirectory() as td:
            image = pathlib.Path(td) / "large.png"
            Image.new("RGB", (400, 400), "blue").save(image)
            raw, mime = ocr_cli.prepare_vlm_image(image, 512, 20_000_000)
            self.assertLessEqual(len(raw), 512)
            self.assertEqual(mime, "image/jpeg")


class RemoteResponseTests(unittest.TestCase):
    class Response:
        def __init__(self, payload, status_code=200, content=b"", headers=None):
            self.payload = payload
            self.status_code = status_code
            self.text = "response"
            self.content = content
            self.headers = headers or {}

        def json(self):
            if isinstance(self.payload, Exception):
                raise self.payload
            return self.payload

    def test_response_json_requires_object(self):
        with self.assertRaisesRegex(RuntimeError, "超过128MB安全上限"):
            ocr_cli._response_json(
                self.Response({}, headers={"Content-Length": str(ocr_cli.MAX_REMOTE_RESPONSE_BYTES + 1)}),
                "OXR", "提交")
        with self.assertRaisesRegex(RuntimeError, "顶层必须是JSON对象"):
            ocr_cli._response_json(self.Response([]), "OXR", "提交")
        with self.assertRaisesRegex(RuntimeError, "不是合法JSON"):
            ocr_cli._response_json(self.Response(ValueError("bad")), "Paddle", "查询")
        with self.assertRaisesRegex(RuntimeError, "缺少code"):
            ocr_cli._mineru_json(self.Response({}))

    def test_final_ocr_result_requires_pages_and_blocks(self):
        with self.assertRaisesRegex(RuntimeError, "缺少pages数组"):
            ocr_cli._validate_ocr_result({}, "OXR")
        with self.assertRaisesRegex(RuntimeError, "缺少blocks数组"):
            ocr_cli._validate_ocr_result({"pages": [{}]}, "Paddle")
        with self.assertRaisesRegex(RuntimeError, "缺少type"):
            ocr_cli._validate_ocr_result({"pages": [{"blocks": [{}]}]}, "MinerU")
        with self.assertRaisesRegex(RuntimeError, "markdown.text"):
            ocr_cli.paddle_page_to_blocks({})
        with self.assertRaisesRegex(RuntimeError, "block_label"):
            ocr_cli.paddle_page_to_blocks({"prunedResult": {"parsing_res_list": [{}]}})

    def test_oxr_missing_nested_payload_is_reported(self):
        with tempfile.TemporaryDirectory() as td:
            pdf = pathlib.Path(td) / "input.pdf"
            pdf.write_bytes(b"%PDF-1.7\n")
            response = self.Response({"code": 0, "data": {}})
            with patch("requests.post", return_value=response), patch("ocr_cli.time.sleep"):
                with self.assertRaisesRegex(RuntimeError, "缺少data.result.outputs.json"):
                    ocr_cli.oxr_parse({"base_url": "https://example.invalid"}, pdf)


class EnvironmentCheckTests(unittest.TestCase):
    def test_locked_runtime_requirements_are_present(self):
        root = pathlib.Path(__file__).resolve().parents[1]
        requirements = (root / ".claude" / "skills" / "study-buddy" / "requirements.txt").read_text(encoding="utf-8")
        for locked in ("PyMuPDF==2.0", "requests==2.34.2", "Pillow==13.0.0"):
            self.assertIn(locked, requirements)
        windows = (root / ".claude" / "skills" / "study-buddy" / "requirements-windows.txt").read_text(encoding="utf-8")
        self.assertIn("pywin32==312", windows)

    def test_version_constraint(self):
        self.assertTrue(check_env.version_matches("2.0", "==2.0"))
        self.assertFalse(check_env.version_matches("1.28.0", "==2.0"))
        self.assertTrue(check_env.version_matches("2.34.2", ""))

    def test_pdf_success_requires_pdf_magic(self):
        with tempfile.TemporaryDirectory() as td:
            pdf = pathlib.Path(td) / "output.pdf"
            pdf.write_bytes(b"not a pdf")
            self.assertFalse(office_compat._pdf_ok(pdf))
            pdf.write_bytes(b"%PDF-1.7\n")
            self.assertTrue(office_compat._pdf_ok(pdf))


if __name__ == "__main__":
    unittest.main()
