"""Build the public ZIP from the bank, never from a personal HTML or a downloaded backup."""
from hashlib import sha256
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
dest = root / "portable"
dest.mkdir(exist_ok=True)
with TemporaryDirectory() as temp:
    output = Path(temp) / "suxue.html"
    run(["node", str(root / "scripts/build-offline.mjs"), str(output)], check=True)
    html = output.read_bytes()
    if html.count(b'<script id="suxue-snapshot" type="application/json"></script>') != 1:
        raise RuntimeError("expected exactly one empty snapshot")
    if b'data:audio/' in html:
        raise RuntimeError("audio is not part of the public edition")
    run(["node", str(root / "scripts/test-browser-backup.mjs"), str(output)], check=True)
    text = """苏学练习室 · 江苏七年级

用电脑浏览器打开 suxue.html 即可练习。不要直接在压缩包预览里作答。
要恢复进度，请进入「学习记录」里的「换工作区」，选择自己保存的私人随身版 HTML 或 JSON。
换电脑、路径或浏览器前，请先在原来的软件里保存最新进度。把存档留在私人位置。
本包没有私人学习记录。在线同步和聊天助手需要工作区中的私人网站。
https://github.com/zhuy3457-cell/-
"""
    with ZipFile(dest / "suxue.zip", "w") as archive:
        for name, data in [("suxue.html", html), ("README.txt", text.encode("utf-8"))]:
            info = ZipInfo(name)
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    digest = sha256((dest / "suxue.zip").read_bytes()).hexdigest()
    (dest / "SHA256SUMS").write_text(digest + "  suxue.zip\n", encoding="ascii")
    print(digest)
