"""Render the Daily's pictures with headless Edge (Windows).   python tools/make_images.py

  images/then-vs-now-card.png and images/daily-card.png (1200x630 link previews),
  images/home-card.png (1200x675, for the home page's game card),
  images/what-year-card.jpg (1200x630) and images/what-year-home.webp (1200x675) for What Year Is This Room?,
  icons/icon-512|192|180.png (home screen) and icons/icon-32.png (favicon).
Sources: social/card.html, social/what-year.html and tools/icon.html. `--what-year` renders only that game's two (needs Pillow). Run it again after changing either, or the tag sprite.
"""
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")


def shot(page, query, out, w, h, transparent=False):
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        out.unlink()
    url = (ROOT / page).as_uri() + (("?" + query) if query else "")
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
        args = [str(EDGE), "--headless", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}",
                f"--window-size={w},{h}", "--virtual-time-budget=4000", f"--screenshot={out}", url]
        if transparent:
            args.insert(4, "--default-background-color=00000000")
        subprocess.run(args, check=True, capture_output=True, timeout=60)
        for _ in range(40):  # Edge may write the file a moment after it returns.
            if out.exists() and out.stat().st_size > 0:
                break
            time.sleep(0.25)
    print("  wrote", out.relative_to(ROOT))


def what_year():
    from PIL import Image
    for query, name, h in (("", "what-year-card.jpg", 630), ("c=home", "what-year-home.webp", 675)):
        png = ROOT / "images" / "tmp.png"
        shot("social/what-year.html", query, png, 1200, h)
        with Image.open(png) as im:
            im.convert("RGB").save(ROOT / "images" / name, quality=85)
        png.unlink()


def main():
    if not EDGE.exists():
        sys.exit("Edge not found.")
    what_year()
    if "--what-year" in sys.argv:
        return
    shot("social/card.html", "c=tvn", ROOT / "images" / "then-vs-now-card.png", 1200, 630)
    shot("social/card.html", "c=hub", ROOT / "images" / "daily-card.png", 1200, 630)
    shot("social/card.html", "c=home", ROOT / "images" / "home-card.png", 1200, 675)
    for s in (512, 192, 180):
        shot("tools/icon.html", f"s={s}", ROOT / "icons" / f"icon-{s}.png", s, s)
    shot("tools/icon.html", "s=32&bg=0", ROOT / "icons" / "icon-32.png", 32, 32, transparent=True)


if __name__ == "__main__":
    main()
