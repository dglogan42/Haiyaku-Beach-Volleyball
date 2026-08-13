#!/usr/bin/env python3
"""Copy the HTML5 game into Android assets and bake launcher icons."""
from __future__ import annotations

import shutil
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT.parent
WWW = ROOT / "app" / "src" / "main" / "assets" / "www"
RES = ROOT / "app" / "src" / "main" / "res"


def copy_www() -> None:
    if WWW.exists():
        shutil.rmtree(WWW)
    WWW.mkdir(parents=True)
    shutil.copy2(WEB / "index.html", WWW / "index.html")
    shutil.copytree(WEB / "css", WWW / "css")
    shutil.copytree(WEB / "js", WWW / "js")
    shutil.copytree(WEB / "assets", WWW / "assets")
    print("www files", sum(1 for _ in WWW.rglob("*") if _.is_file()))


def make_icons() -> None:
    src = Image.open(WEB / "assets" / "img" / "icon_src.jpg").convert("RGBA")
    densities = {
        "mdpi": 48,
        "hdpi": 72,
        "xhdpi": 96,
        "xxhdpi": 144,
        "xxxhdpi": 192,
    }
    for dens, sz in densities.items():
        d = RES / f"mipmap-{dens}"
        d.mkdir(parents=True, exist_ok=True)
        full = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
        draw = ImageDraw.Draw(full)
        draw.ellipse([0, 0, sz - 1, sz - 1], fill=(255, 107, 74, 255))
        ball = src.copy()
        pad = int(sz * 0.12)
        ball.thumbnail((sz - pad * 2, sz - pad * 2), Image.LANCZOS)
        ox = (sz - ball.size[0]) // 2
        oy = (sz - ball.size[1]) // 2
        full.alpha_composite(ball, (ox, oy))
        full.save(d / "ic_launcher.png")
        full.save(d / "ic_launcher_round.png")
        fg = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
        inner = src.copy()
        pad2 = int(sz * 0.18)
        inner.thumbnail((sz - pad2 * 2, sz - pad2 * 2), Image.LANCZOS)
        fg.alpha_composite(inner, ((sz - inner.size[0]) // 2, (sz - inner.size[1]) // 2))
        fg.save(d / "ic_launcher_fg.png")
    print("icons written")


def main() -> None:
    copy_www()
    make_icons()


if __name__ == "__main__":
    main()
