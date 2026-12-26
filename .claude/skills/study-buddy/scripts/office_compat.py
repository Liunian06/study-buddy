#!/usr/bin/env python3
"""Office文件转PDF的跨平台实现，供ocr_cli.py使用。

选择顺序（Windows）：
- 先用Office COM（PowerPoint、Word），排版最接近原文件
- 没装Office、COM报错或没装pywin32时，改用WPS COM（WPS演示KWPP.Application、WPS文字KWPS.Application）
- 再不行退到LibreOffice；三者都没有才报错
- 当注册表显示Office的ProgID已被WPS接管时，跳过第一轮Office COM、直接用WPS（避免重复驱动WPS）
macOS、Linux：直接用LibreOffice（soffice --headless），不需要pywin32。

WPS的支持：WPS Office在Windows上注册的COM ProgID与Microsoft Office不同，文字是KWPS.Application、
演示是KWPP.Application（老版本演示可能叫KPR.Application），但导PDF的接口与Office一致：
文字用ExportAsFixedFormat(路径, 17)（wdExportFormatPDF=17），演示用SaveAs(路径, 32)（ppSaveAsPDF=32）。
部分WPS演示版本没有SaveAs的PDF导出，脚本会改用ExportAsFixedFormat(路径, 2)（ppFixedFormatTypePDF=2）。

LibreOffice版本的限制：字体、版式与Office有细微差别（如PPT里的特殊字体、艺术字），不影响OCR取字，
但提交用的PDF如果对版式有要求，建议在装了Office的电脑上导出。
"""
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

OFFICE_PPT = {".ppt", ".pptx"}
OFFICE_DOC = {".doc", ".docx"}
# WPS的COM ProgID与Microsoft Office不同：文字KWPS.Application、演示KWPP.Application（老版本可能叫KPR.Application）。
# WPS各版本的ProgID不完全一样，按列表逐个探测注册表，找到哪个用哪个
WPS_PPT_PROGIDS = ("KWPP.Application", "KPR.Application")
WPS_DOC_PROGIDS = ("KWPS.Application",)
SOFFICE_TIMEOUT = 300
COM_TIMEOUT = int(os.environ.get("STUDY_BUDDY_COM_TIMEOUT", "180"))
IS_WINDOWS = sys.platform == "win32"
IS_MAC = sys.platform == "darwin"


class OfficeUnavailable(RuntimeError):
    """当前电脑上没有可用的转换工具。信息里带安装建议"""


def install_hint():
    if IS_WINDOWS:
        return ("安装Microsoft Office（PowerPoint和Word）、WPS Office（https://www.wps.cn 下载），"
                "或安装LibreOffice：winget install TheDocumentFoundation.LibreOffice")
    if IS_MAC:
        return "安装LibreOffice：brew install --cask libreoffice（或到 https://www.libreoffice.org 下载）"
    return "安装LibreOffice，如 sudo apt install libreoffice（或到 https://www.libreoffice.org 下载）"


def _pdf_ok(path):
    """成功判据：文件存在、非空且有PDF文件头。COM层的异常一律不参与成败判定"""
    try:
        p = Path(path)
        if not p.is_file() or p.stat().st_size < 5:
            return False
        with p.open("rb") as f:
            return f.read(5) == b"%PDF-"
    except OSError:
        return False


def _safe(label, fn, log):
    """best-effort清理：失败只记日志，绝不覆盖已经拿到的结果"""
    try:
        return fn()
    except Exception as ex:  # noqa: BLE001
        detail = str(ex) or type(ex).__name__
        log(f"  清理失败（{label}：{detail[:60]}），忽略")
        return None


def _first_progid(progids):
    """从一组ProgID里返回第一个在注册表里注册了的（WPS各版本的ProgID不完全一样）。只查注册表，不启动程序"""
    if not IS_WINDOWS:
        return None
    import winreg
    for p in progids:
        try:
            winreg.CloseKey(winreg.OpenKey(winreg.HKEY_CLASSES_ROOT, p))
            return p
        except OSError:
            continue
    return None


def wps_registered():
    """Windows上WPS文字、演示是否注册了COM。只查注册表，不启动WPS"""
    return {"powerpoint": _first_progid(WPS_PPT_PROGIDS) is not None,
            "word": _first_progid(WPS_DOC_PROGIDS) is not None}


def _split_exe(raw):
    """LocalServer32的值形如 '"C:\\...\\WINWORD.EXE" /Automation'，取出可执行文件名"""
    raw = (raw or "").strip()
    if not raw:
        return ""
    if raw.startswith('"'):
        end = raw.find('"', 1)
        return raw[1:end] if end > 0 else raw[1:]
    return raw.split(" ")[0].split(",")[0]


def progid_provider(progid):
    """Word.Application / PowerPoint.Application 到底由谁实现：office / wps / other / unknown。
    只读注册表，不启动任何程序，也不依赖.Version（WPS会把它伪装成12.0）"""
    if not IS_WINDOWS:
        return "unknown"
    import winreg
    try:
        with winreg.OpenKey(winreg.HKEY_CLASSES_ROOT, rf"{progid}\CLSID") as k:
            clsid = str(winreg.QueryValueEx(k, "")[0]).strip()
    except OSError:
        return "unknown"
    for sub in ("LocalServer32", "InprocServer32"):
        try:
            with winreg.OpenKey(winreg.HKEY_CLASSES_ROOT, rf"CLSID\{clsid}\{sub}") as k:
                raw = str(winreg.QueryValueEx(k, "")[0])
        except OSError:
            continue
        # 注册表里的exe名大小写不统一（可能是WINWORD.EXE），且路径可能带空格还不加引号，
        # 按split(" ")切会截断成"C:\Program"。所以直接在整条值里（小写化）找已知exe的基名
        base = _split_exe(raw).lower()
        name = Path(base).name or base
        blob = (raw + " " + base + " " + name).lower()
        if any(e in blob for e in ("winword.exe", "powerpnt.exe", "excel.exe")):
            return "office"
        if any(e in blob for e in ("wps.exe", "wpp.exe", "et.exe", "wpscloudsvr.exe", "wpsoffice.exe")):
            return "wps"
        if name:
            return "other"
    return "unknown"


def find_soffice():
    """找LibreOffice的命令行入口。PATH里没有时按各系统的默认安装位置找"""
    for name in ("soffice", "libreoffice"):
        p = shutil.which(name)
        if p:
            return p
    cands = []
    if IS_WINDOWS:
        for env in ("ProgramFiles", "ProgramFiles(x86)"):
            base = os.environ.get(env)
            if base:
                cands.append(Path(base) / "LibreOffice" / "program" / "soffice.exe")
    elif IS_MAC:
        cands.append(Path("/Applications/LibreOffice.app/Contents/MacOS/soffice"))
        cands.append(Path.home() / "Applications" / "LibreOffice.app" / "Contents" / "MacOS" / "soffice")
    for c in cands:
        if c.exists():
            return str(c)
    return None


def _profile_uri(path):
    """LibreOffice的-env:UserInstallation要file:///形式的URI"""
    return Path(path).resolve().as_uri()


def libreoffice_to_pdf(src, out_pdf, soffice=None):
    """用LibreOffice无界面转PDF。用独立的临时用户配置目录，避免和用户正在开着的LibreOffice抢锁。
    LibreOffice的输出文件名由输入文件名决定，所以先转到临时目录再改名到out_pdf"""
    soffice = soffice or find_soffice()
    if not soffice:
        raise OfficeUnavailable("没有找到LibreOffice。" + install_hint())
    src, out_pdf = Path(src).resolve(), Path(out_pdf).resolve()
    with tempfile.TemporaryDirectory(prefix="sb_lo_") as tmp:
        tmp = Path(tmp)
        outdir, profile = tmp / "out", tmp / "profile"
        outdir.mkdir()
        # 源文件复制成ASCII文件名放进临时目录：避开路径里的中文、空格和特殊字符在命令行上的差异
        local_src = tmp / f"in{src.suffix.lower()}"
        shutil.copyfile(src, local_src)
        cmd = [soffice, f"-env:UserInstallation={_profile_uri(profile)}", "--headless", "--norestore",
               "--convert-to", "pdf", "--outdir", str(outdir), str(local_src)]
        try:
            r = subprocess.run(cmd, capture_output=True, timeout=SOFFICE_TIMEOUT)
        except subprocess.TimeoutExpired:
            raise RuntimeError(f"LibreOffice转换超过{SOFFICE_TIMEOUT}秒仍未结束")
        produced = outdir / "in.pdf"
        if not produced.exists() or produced.stat().st_size == 0:
            msg = ((r.stderr or b"") + (r.stdout or b"")).decode("utf-8", errors="replace").strip()
            raise RuntimeError(f"LibreOffice未生成PDF（返回码{r.returncode}）：{msg[:200]}")
        out_pdf.parent.mkdir(parents=True, exist_ok=True)
        shutil.move(str(produced), str(out_pdf))


def _convert_via_com(progid, src, out_pdf, log):
    """所有COM转换共用一条通道：产物写出来就算成功，Close/Quit一律best-effort。
    WPS以/Automation接管Word.Application时不暴露Quit，AttributeError不能再把成功判成失败"""
    import win32com.client  # ImportError由调用方处理
    src_s, out_s = str(Path(src).resolve()), str(Path(out_pdf).resolve())
    is_ppt = Path(src).suffix.lower() in OFFICE_PPT
    app = win32com.client.DispatchEx(progid)
    try:
        if is_ppt:
            try:
                pres = app.Presentations.Open(src_s, True, False, False)
            except Exception as ex:  # noqa: BLE001
                log(f"  直接打开失败（{str(ex)[:60]}），尝试自动修复后转换：{Path(src).name}")
                pres = app.Presentations.Open2007(src_s, True, False, False, True)  # OpenAndRepair
            try:
                try:
                    pres.SaveAs(out_s, 32)  # ppSaveAsPDF
                except Exception as ex:  # noqa: BLE001
                    log(f"  SaveAs转PDF失败（{str(ex)[:60]}），改用ExportAsFixedFormat：{Path(src).name}")
                    pres.ExportAsFixedFormat(out_s, 2)  # ppFixedFormatTypePDF
            finally:
                _safe(f"{progid}.Presentation.Close", lambda: pres.Close(), log)
        else:
            _safe(f"{progid}.Visible", lambda: setattr(app, "Visible", False), log)
            try:
                doc = app.Documents.Open(src_s, ReadOnly=True)
            except Exception as ex:  # noqa: BLE001
                log(f"  直接打开失败（{str(ex)[:60]}），尝试自动修复后转换：{Path(src).name}")
                doc = app.Documents.Open(src_s, ReadOnly=True, OpenAndRepair=True)
            try:
                doc.ExportAsFixedFormat(out_s, 17)  # wdExportFormatPDF
            finally:
                _safe(f"{progid}.Document.Close", lambda: doc.Close(False), log)
    finally:
        _safe(f"{progid}.Quit", lambda: app.Quit(), log)


_COM_WORKER = (
    "import sys\n"
    "from pathlib import Path\n"
    "sys.path.insert(0, sys.argv[1])\n"
    "from office_compat import _convert_via_com\n"
    "_convert_via_com(sys.argv[2], Path(sys.argv[3]), Path(sys.argv[4]),\n"
    "                 lambda m: print(m, file=sys.stderr, flush=True))\n"
)


def _com_to_pdf_isolated(progid, src, out_pdf, log):
    """在子进程里跑COM转换：挂死可以超时杀掉。默认不启用（保持真机行为不变）"""
    cmd = [sys.executable, "-c", _COM_WORKER, str(Path(__file__).resolve().parent),
           progid, str(src), str(out_pdf)]
    kw = {"creationflags": 0x08000000} if IS_WINDOWS else {}  # CREATE_NO_WINDOW
    try:
        r = subprocess.run(cmd, capture_output=True, timeout=COM_TIMEOUT, **kw)
    except subprocess.TimeoutExpired:
        raise RuntimeError(f"{progid}超过{COM_TIMEOUT}秒未结束，已放弃（可能有弹窗或COM挂死）")
    tail = ((r.stderr or b"") + (r.stdout or b"")).decode("utf-8", errors="replace").strip()
    if not _pdf_ok(out_pdf):
        raise RuntimeError(tail[-300:] or f"子进程返回码{r.returncode}")
    for line in tail.splitlines():
        if line.strip():
            log("  " + line.strip())


def _com_to_pdf(src, out_pdf, log, progid=None):
    """用指定ProgID的COM转PDF。progid省略时按格式用Office的ProgID（保持旧调用方式可用）"""
    if progid is None:
        progid = ("PowerPoint.Application" if Path(src).suffix.lower() in OFFICE_PPT
                  else "Word.Application")
    if os.environ.get("STUDY_BUDDY_COM_ISOLATED") == "1" and IS_WINDOWS:
        _com_to_pdf_isolated(progid, src, out_pdf, log)
    else:
        _convert_via_com(progid, src, out_pdf, log)
    if not _pdf_ok(out_pdf):
        raise RuntimeError(f"{progid}未生成PDF")


def _wps_to_pdf(src, out_pdf, log):
    """Windows下用WPS COM转PDF，供没装Microsoft Office或Office COM失败时使用。
    WPS的ProgID与Office不同（文字KWPS.Application、演示KWPP.Application/KPR.Application），
    走统一的_convert_via_com通道：文字ExportAsFixedFormat(路径, 17)、演示SaveAs(路径, 32)，
    SaveAs不导出PDF时退用ExportAsFixedFormat(路径, 2)；Close/Quit失败只记日志不判失败"""
    if Path(src).suffix.lower() in OFFICE_PPT:
        progid = _first_progid(WPS_PPT_PROGIDS) or "KWPP.Application"
    else:
        progid = _first_progid(WPS_DOC_PROGIDS) or "KWPS.Application"
    _com_to_pdf(src, out_pdf, log, progid=progid)


def _rounds(src):
    """返回(Office ProgID, WPS ProgID, 该Office ProgID的实际实现方)"""
    is_ppt = Path(src).suffix.lower() in OFFICE_PPT
    office_progid = "PowerPoint.Application" if is_ppt else "Word.Application"
    wps_progid = ((_first_progid(WPS_PPT_PROGIDS) or "KWPP.Application") if is_ppt
                  else (_first_progid(WPS_DOC_PROGIDS) or "KWPS.Application"))
    provider = progid_provider(office_progid)
    return office_progid, wps_progid, provider


def convert_to_pdf(src, out_pdf, log=print):
    """把ppt、pptx、doc、docx转成PDF，写到out_pdf。
    没有任何可用工具时抛OfficeUnavailable，调用方按环境错误处理；转换本身失败抛RuntimeError"""
    src, out_pdf = Path(src), Path(out_pdf)
    if src.suffix.lower() not in OFFICE_PPT | OFFICE_DOC:
        raise RuntimeError(f"不支持的Office格式：{src.suffix}")
    out_pdf.parent.mkdir(parents=True, exist_ok=True)
    out_pdf.unlink(missing_ok=True)  # 清掉上次残留，避免旧文件被当成这次的成功产物

    if not IS_WINDOWS:
        log(f"  转PDF（LibreOffice）：{src.name}")
        libreoffice_to_pdf(src, out_pdf)
        if not _pdf_ok(out_pdf):
            raise RuntimeError("LibreOffice未生成PDF")
        return

    office_progid, wps_progid, provider = _rounds(src)
    if provider == "wps":
        log(f"  {office_progid}由WPS接管，跳过第一轮，直接用{wps_progid}")
    elif provider == "other":
        log(f"  {office_progid}由第三方程序接管，仍先按Office试一轮")

    errors = []
    if provider == "wps":
        errors.append(f"Office COM跳过（{office_progid}由WPS接管）")
    else:
        try:
            _com_to_pdf(src, out_pdf, log, progid=office_progid)
        except ImportError:
            errors.append("Office COM需要pywin32")
        except Exception as ex:  # noqa: BLE001  没装软件、COM启动失败、文件打不开等
            errors.append(f"Office COM转换失败（{(str(ex) or type(ex).__name__)[:80]}）")
        if _pdf_ok(out_pdf):
            return
        errors.append("Office COM未生成PDF")
        out_pdf.unlink(missing_ok=True)
        log(f"  {errors[-1]}，试下一档")

    try:
        _com_to_pdf(src, out_pdf, log, progid=wps_progid)
    except ImportError:
        errors.append("WPS COM需要pywin32")
    except Exception as ex:  # noqa: BLE001
        errors.append(f"WPS COM转换失败（{(str(ex) or type(ex).__name__)[:80]}）")
    if _pdf_ok(out_pdf):
        return
    errors.append("WPS COM未生成PDF")
    out_pdf.unlink(missing_ok=True)
    log(f"  {errors[-1]}，试下一档")

    soffice = find_soffice()
    if soffice:
        log(f"  改用LibreOffice转换：{src.name}")
        try:
            libreoffice_to_pdf(src, out_pdf, soffice=soffice)
        except Exception as ex:  # noqa: BLE001
            errors.append(f"LibreOffice转换失败（{(str(ex) or type(ex).__name__)[:80]}）")
        if _pdf_ok(out_pdf):
            return
        errors.append("LibreOffice未生成PDF")
        out_pdf.unlink(missing_ok=True)
    else:
        errors.append("没有找到LibreOffice")
    raise OfficeUnavailable("；".join(errors) + "。" + install_hint())
