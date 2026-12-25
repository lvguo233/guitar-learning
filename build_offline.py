"""Build the single-file edition with Python 3's standard library."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"


def build():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for marker, tag, source in [
        ('<link rel="stylesheet" href="style.css" />', "style", "style.css"),
        ('<script src="app.js"></script>', "script", "app.js"),
    ]:
        body = (ROOT / source).read_text(encoding="utf-8")
        if html.count(marker) != 1 or f"</{tag}" in body.lower():
            raise ValueError(f"Cannot safely inline {source}")
        html = html.replace(marker, f"<{tag}>\n{body}</{tag}>")

    DIST.mkdir(exist_ok=True)
    data = html.encode("utf-8")
    name = "Guitar.html"
    (DIST / name).write_bytes(data)
    # Fixed ZIP metadata and no compression for byte-identical builds.
    entry = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
    entry.create_system = 0
    entry.external_attr = 0x20
    with ZipFile(DIST / "Guitar-offline.zip", "w") as archive:
        archive.writestr(entry, data)


if __name__ == "__main__":
    build()
