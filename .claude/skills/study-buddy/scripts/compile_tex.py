#!/usr/bin/env python3
r"""编译考试提纲的tex源文件为PDF（xelatex，MiKTeX或TeX Live都行）。

用法：python compile_tex.py 提纲.tex [-o 输出.pdf] [--fill] [--max-pages N] [--keep]
  --fill        编译填空版：模板里的\kw{答案}变成下划线空白；不加时\kw是加粗
  --max-pages   页数上限（如一页A4小抄填1）：超页时不自动缩放字号，直接返回overflow，需要删减内容后重编
结果以JSON输出到stdout，进度日志输出到stderr。成功时返回pages、每页宽高page_sizes_mm和末页填充比例last_page_fill。

退出码：0成功；1编译失败或超页（按errors里的行号改tex后重新编译）；2参数或环境错误（找不到xelatex等）。
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

TIMEOUT = 300
RERUN_PATTERN = re.compile(r"Rerun to get|Label\(s\) may have changed|Table widths have changed\.\s*Rerun LaTeX")

def _install_hint():
    if sys.platform == "win32":
        return ("没有找到xelatex。请安装MiKTeX：winget install MiKTeX.MiKTeX（装完重开终端），"
                "或安装TeX Live，见references/setup.md")
    if sys.platform == "darwin":
        return ("没有找到xelatex。请安装MacTeX：brew install --cask mactex-no-gui（装完重开终端；"
                "也可以装体积小得多的BasicTeX再用tlmgr补宏包），见references/setup.md")
    return "没有找到xelatex。请安装TeX Live，如 sudo apt install texlive-xetex texlive-lang-chinese，见references/setup.md"


INSTALL_HINT = _install_hint()

# 模板里写的是fontset=windows（宋体、黑体、楷体）；编译时按平台换成ctex对应的字体集，模板本身不用改
FONTSET = {"win32": "windows", "darwin": "mac"}.get(sys.platform, "fandol")

ERROR_HINTS = [
    (r"Undefined control sequence", "命令未定义：检查拼写，或是否用了模板里没有的宏；不要自己新增宏和宏包"),
    (r"Misplaced alignment tab", "表格外出现了&：正文里的&要写成\\&"),
    (r"Missing \$ inserted", "公式外出现了_或^：要写成\\_、\\^{}；或者公式漏了$"),
    (r"File .* not found|\.sty.* not found", "缺宏包：MiKTeX会自动安装，TeX Live用tlmgr install；先确认不是拼错了名字"),
    (r"Runaway argument|File ended while scanning|Missing \} inserted|Extra \}", "括号不配对：检查{ }是否成对"),
    (r"Illegal parameter number|You can't use `macro parameter character #'", "正文里的#要写成\\#"),
    (r"Missing number|Illegal unit", "尺寸写法错误：检查单位和数字"),
    (r"Extra alignment tab|Too many columns", "表格列数和&个数对不上"),
]


def log(msg):
    print(msg, file=sys.stderr, flush=True)


def emit(obj, code):
    print(json.dumps(obj, ensure_ascii=False, indent=2))
    sys.exit(code)


def find_engine():
    p = shutil.which("xelatex")
    if p:
        return p
    if sys.platform == "win32":
        # MiKTeX刚装完时当前终端的PATH可能还没刷新，按默认安装位置找一下
        local = os.environ.get("LOCALAPPDATA", "")
        prog = os.environ.get("ProgramFiles", "")
        for base in (Path(local) / "Programs" / "MiKTeX", Path(prog) / "MiKTeX"):
            exe = base / "miktex" / "bin" / "x64" / "xelatex.exe"
            if exe.exists():
                return str(exe)
    elif sys.platform == "darwin":
        # MacTeX、BasicTeX装在/Library/TeX/texbin，Homebrew的cask装完终端没重开时PATH里可能还没有
        for d in ("/Library/TeX/texbin", "/usr/local/texlive/bin", "/opt/homebrew/bin", "/usr/local/bin"):
            exe = Path(d) / "xelatex"
            if exe.exists():
                return str(exe)
    return None


def is_miktex(engine):
    r = subprocess.run([engine, "--version"], capture_output=True, timeout=60)
    return b"MiKTeX" in (r.stdout + r.stderr)


class BuildTimeout(Exception):
    pass


def run_once(engine, miktex, work, defs):
    cmd = [engine, "-interaction=nonstopmode", "-file-line-error", "-jobname=out"]
    if miktex:
        cmd.append("--enable-installer")  # 缺宏包时自动安装
    cmd.append(defs + r"\input{main.tex}")
    try:
        r = subprocess.run(cmd, cwd=work, capture_output=True, timeout=TIMEOUT)
    except subprocess.TimeoutExpired:
        raise BuildTimeout(f"编译超过{TIMEOUT}秒仍未结束（可能死循环，或MiKTeX在等待安装宏包）")
    lp = work / "out.log"
    text = lp.read_text(encoding="utf-8", errors="replace") if lp.exists() else ""
    if not text:
        text = (r.stdout or b"").decode("utf-8", errors="replace")
    return text, r.returncode


def parse_errors(text):
    lines = text.splitlines()
    errors, seen = [], set()
    for i, ln in enumerate(lines):
        m = re.match(r"^(?:.*?\.tex:(\d+):|!)\s*(.*)$", ln)
        if not m:
            continue
        msg = m.group(2).strip()
        if msg.startswith("ignored error:"):
            continue
        line = int(m.group(1)) if m.group(1) else None
        ctx = ""
        for nxt in lines[i + 1:i + 8]:
            if nxt.startswith("l."):
                ctx = nxt.strip()
                if line is None:
                    mm = re.match(r"l\.(\d+)", nxt)
                    line = int(mm.group(1)) if mm else None
                break
        key = (line, msg)
        if key in seen:
            continue
        seen.add(key)
        errors.append({"line": line, "message": msg, "context": ctx})
    return errors[:8]


def parse_warnings(text):
    warns = []
    chars = []
    for c in re.findall(r"Missing character: There is no (.+?) in font", text):
        c = c.strip()
        if c and c not in chars:
            chars.append(c)
    if chars:
        warns.append("字体里没有这些字符，PDF里会缺字：" + " ".join(chars[:10]) + "；换成常见字符")
    wide = [float(x) for x in re.findall(r"Overfull \\hbox \(([\d.]+)pt too wide", text) if float(x) > 10]
    if wide:
        warns.append(f"{len(wide)}处行宽溢出超过10pt（最大{max(wide):.0f}pt），内容可能被页边截掉：检查过长的公式或表格")
    refs = sorted(set(re.findall(r"Reference `(.+?)' on page \d+ undefined", text)))
    if refs:
        warns.append("引用的标签不存在：" + "、".join(refs[:6]))
    return warns


def hints_for(errors):
    out = []
    for e in errors:
        for pat, hint in ERROR_HINTS:
            if re.search(pat, e["message"]) and hint not in out:
                out.append(hint)
    return out


def build(engine, miktex, work, defs):
    """最多三遍：目录、引用、longtable需要多遍才稳定。返回(日志, 错误列表)"""
    text, errors = "", []
    for i in range(3):
        (work / "out.pdf").unlink(missing_ok=True)
        text, rc = run_once(engine, miktex, work, defs)
        errors = parse_errors(text)
        if rc != 0 and not errors:
            errors = [{"line": None, "message": f"xelatex返回码{rc}", "context": text[-300:]}]
        if errors:
            break
        if i >= 1 and not RERUN_PATTERN.search(text):
            break
    return text, errors


def page_sizes_mm(pdf):
    import pymupdf

    sizes = []
    with pymupdf.open(str(pdf)) as doc:
        for page in doc:
            box = page.mediabox
            width, height = box.width, box.height
            if page.rotation in (90, 270):
                width, height = height, width
            sizes.append([round(width * 25.4 / 72, 2), round(height * 25.4 / 72, 2)])
    if not sizes:
        raise RuntimeError("无法读取PDF页数")
    return sizes


# 最后一页的填充比例交给 LaTeX 自己算：\pagetotal 是当前页已用高度，\pagegoal 是页面目标高度，
# 两者相除得到百分比，编译时打到日志里，由parse_fill读出来。
# 探针注入在 \end{document} 之前，模板源文件不用改，也不需要 agent 手写这段。
# 注意用 \newcount 分配独立寄存器：裸用 \count254 会撞上 LaTeX 的 \count@，引发 Arithmetic overflow。
# 最后一页刚好写满、页面已输出时 \pagegoal 回到 \maxdimen，此时按满页算。
FILL_PROBE = r"""
\newcount\sbfilltotal
\newcount\sbfillgoal
\newcount\sbfillpct
\AtEndDocument{%
  \par
  \ifdim\pagegoal=\maxdimen
    \sbfillpct=100
  \else
    \sbfilltotal=\pagetotal
    \sbfillgoal=\pagegoal
    \divide\sbfilltotal by65536
    \divide\sbfillgoal by65536
    \ifnum\sbfillgoal<1 \sbfillgoal=1 \fi
    \sbfillpct=\sbfilltotal
    \multiply\sbfillpct by100
    \divide\sbfillpct by\sbfillgoal
    \ifnum\sbfillpct>100 \sbfillpct=100 \fi
  \fi
  \typeout{SB-FILL:\the\sbfillpct}%
}
"""


def inject_fill_probe(tex):
    r"""把统计填充比例的探针插到\end{document}之前。源码里没有\end{document}时原样返回"""
    idx = tex.rfind(r"\end{document}")
    if idx < 0:
        return tex
    return tex[:idx] + FILL_PROBE + tex[idx:]


def parse_fill(text):
    """从编译日志里取最后一页内容占页面高度的比例（0到1）。每遍编译各打一条，取最后一条"""
    vals = re.findall(r"SB-FILL:(\d+)", text)
    if not vals:
        return None
    try:
        return round(min(int(vals[-1]), 100) / 100, 2)
    except ValueError:
        return None


def main():
    ap = argparse.ArgumentParser(description="编译考试提纲tex为PDF")
    ap.add_argument("tex", help="tex源文件（UTF-8）")
    ap.add_argument("-o", "--output", help="输出PDF路径；默认与tex同名，--fill时加“_填空版”后缀；同名PDF会被覆盖")
    ap.add_argument("--fill", action="store_true", help="编译填空版（\\kw{答案}变成下划线）")
    ap.add_argument("--max-pages", type=int, help="页数上限；超页时不自动缩放字号，直接返回overflow")
    ap.add_argument("--keep", action="store_true", help="保留临时编译目录（排查用）")
    args = ap.parse_args()

    src = Path(args.tex).resolve()
    if not src.exists() or src.suffix.lower() != ".tex":
        emit({"status": "error", "message": f"需要一个存在的.tex文件：{src}"}, 2)
    if args.output is not None:
        output = Path(args.output)
        if output.suffix.lower() != ".pdf":
            emit({"status": "error", "message": f"输出路径必须以.pdf结尾：{output}"}, 2)
    else:
        output = src.with_name(src.stem + "_填空版.pdf") if args.fill else src.with_suffix(".pdf")
    try:
        out = output.resolve()
        same_as_src = out == src or (out.exists() and os.path.samefile(out, src))
    except OSError as e:
        emit({"status": "error", "message": f"无法校验输出路径：{output}（{e}）"}, 2)
    if same_as_src:
        emit({"status": "error", "message": f"输出路径不能指向输入的.tex文件：{output}"}, 2)
    try:
        src_text = src.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        emit({"status": "error", "message": "tex文件需要是UTF-8编码"}, 2)
    if args.max_pages is not None and args.max_pages < 1:
        emit({"status": "error", "message": "--max-pages需要大于0"}, 2)

    engine = find_engine()
    if not engine:
        # tex源文件已经在用户手里，没有编译器时不算失败，装好之后再编译即可
        emit({"status": "no_engine", "message": INSTALL_HINT, "tex": str(src)}, 2)
    base_defs = r"\def\SBFILL{1}" if args.fill else ""
    result = {"status": "error", "tex": str(src), "variant": "填空版" if args.fill else "正常版",
              "fontset": FONTSET}
    code = 1
    work = None
    try:
        miktex = is_miktex(engine)
        result["engine"] = "MiKTeX" if miktex else "xelatex"
        work = Path(tempfile.mkdtemp(prefix="sbtex_"))
        src_text = src_text.replace("fontset=windows", f"fontset={FONTSET}")
        (work / "main.tex").write_text(inject_fill_probe(src_text), encoding="utf-8")
        log("编译……")
        text, errors = build(engine, miktex, work, base_defs)
        if errors:
            result.update(errors=errors, hints=hints_for(errors), message="编译失败，请查看errors")
        else:
            pdf = work / "out.pdf"
            sizes = page_sizes_mm(pdf)
            pages = len(sizes)
            warnings = parse_warnings(text)
            if RERUN_PATTERN.search(text):
                warnings.append("已达到3遍编译上限，LaTeX仍提示重跑，引用或表格列宽可能尚未稳定")
            result.update(pages=pages, page_sizes_mm=sizes, warnings=warnings)
            if args.max_pages is not None and pages > args.max_pages:
                result.update(status="overflow",
                              message=f"共{pages}页，超过上限{args.max_pages}页，请删减低权重内容后重新编译")
            else:
                out.parent.mkdir(parents=True, exist_ok=True)
                fd, tmp = tempfile.mkstemp(suffix=".part", dir=out.parent)
                try:
                    with os.fdopen(fd, "wb") as dst, pdf.open("rb") as src_pdf:
                        shutil.copyfileobj(src_pdf, dst)
                    os.replace(tmp, out)
                except BaseException:
                    Path(tmp).unlink(missing_ok=True)
                    raise
                result.update(status="ok", pdf=str(out), last_page_fill=parse_fill(text))
                code = 0
    except (BuildTimeout, OSError, subprocess.SubprocessError, ImportError, RuntimeError, ValueError) as e:
        result["message"] = str(e)
    finally:
        if work is not None:
            if args.keep:
                result["build_dir"] = str(work)
            else:
                shutil.rmtree(work, ignore_errors=True)

    emit(result, code)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    try:
        main()
    except (OSError, RuntimeError, ValueError) as e:
        emit({"status": "error", "message": str(e)}, 2)
    except SystemExit as e:
        code = e.code
    if code in (0, 1):
        try:
            sys.path.insert(0, str(Path(__file__).resolve().parent))
            from check_update import notify_if_update
            notify_if_update()
        except Exception:  # noqa: BLE001
            pass
    sys.exit(code)
