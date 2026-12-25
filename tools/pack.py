"""把中英文两个 skill 各打包成 .skill（其实是 zip）。用法：python tools/pack.py"""
import pathlib
import sys
import zipfile

sys.stdout.reconfigure(encoding="utf-8")  # 让 Windows 终端也能显示中文

base = pathlib.Path(__file__).resolve().parent.parent / "skill"
for name in ("math-for-programmers", "math-for-programmers-en"):
    out = base / f"{name}.skill"
    files = sorted(p for p in (base / name).rglob("*") if p.is_file())
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for p in files:
            # 固定时间和换行，内容没变时打包结果也不变
            info = zipfile.ZipInfo(p.relative_to(base).as_posix(), (2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, p.read_bytes().replace(b"\r\n", b"\n"))
    print(f"打包了 {len(files)} 个文件：{out.name}")
