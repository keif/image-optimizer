#!/usr/bin/env python3
"""Regenerate the raster figures used by the article pages.

Requires vips (with libjpeg, libwebp, libheif/AVIF) and rsvg-convert on PATH.

    python3 web/scripts/article-images/build.py

Outputs land in web/public/images/articles/. The hand-written SVG diagrams in
that folder are not produced here; edit them directly. Licensing and sources
for every file are listed in web/public/images/articles/README.md.
"""
import os
import subprocess
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "source" / "grand-prismatic.jpg"
OUT = HERE.parent.parent / "public" / "images" / "articles"
FONT = "Helvetica, Arial, sans-serif"
BASE_WIDTH = 1200  # every byte count in the figures is for the full 1200px image
DETAIL = (560, 130, 150, 100)  # treeline against cloud: fine edges plus smooth sky


def run(*args):
    subprocess.run([str(a) for a in args], check=True)


def size_kb(path):
    return f"{os.path.getsize(path) / 1024:.0f} KB"


def crop_zoom(src, dst, left, top, w, h, zoom):
    """Crop a region and enlarge it with nearest-neighbour so artifacts stay visible."""
    cropped = dst.with_suffix(".crop.png")
    run("vips", "crop", src, cropped, left, top, w, h)
    run("vips", "resize", cropped, dst, zoom, "--kernel", "nearest")


def compose(svg_path, out_path, panels, cols, pw, ph, title=None):
    """Lay out labelled panels in a grid on a light card, then rasterise."""
    pad, label_h = 16, 54
    title_h = 44 if title else 0
    rows = (len(panels) + cols - 1) // cols
    width = cols * pw + (cols + 1) * pad
    height = title_h + rows * (ph + label_h) + (rows + 1) * pad
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
        f'width="{width}" height="{height}">',
        f'<rect width="100%" height="100%" rx="12" fill="#f8fafc"/>',
    ]
    if title:
        parts.append(f'<text x="{pad}" y="{pad + 22}" font-family="{FONT}" font-size="22" '
                     f'font-weight="700" fill="#0f172a">{title}</text>')
    for i, (img, label, sub) in enumerate(panels):
        x = pad + (i % cols) * (pw + pad)
        y = title_h + pad + (i // cols) * (ph + label_h + pad)
        parts.append(f'<image x="{x}" y="{y}" width="{pw}" height="{ph}" '
                     f'preserveAspectRatio="none" style="image-rendering:pixelated" xlink:href="{img.name}"/>')
        parts.append(f'<text x="{x}" y="{y + ph + 24}" font-family="{FONT}" font-size="20" '
                     f'font-weight="700" fill="#0f172a">{label}</text>')
        parts.append(f'<text x="{x}" y="{y + ph + 46}" font-family="{FONT}" font-size="16" '
                     f'fill="#475569">{sub}</text>')
    parts.append("</svg>")
    svg_path.write_text("\n".join(parts))
    png = out_path.with_suffix(".png")
    run("rsvg-convert", svg_path, "-o", png)
    return png


def to_webp(png, dst, lossless=True):
    if lossless:
        run("vips", "webpsave", png, dst, "--lossless", "--effort", "6")
    else:
        run("vips", "webpsave", png, dst, "--Q", "90", "--effort", "6")
    print(f"{dst.name}: {size_kb(dst)}")


def quality_ladder(t, base):
    panels = []
    for q in (10, 30, 60, 90):
        jpg = t / f"q{q}.jpg"
        run("vips", "jpegsave", base, jpg, "--Q", q)
        zoom = t / f"ladder-q{q}.png"
        crop_zoom(jpg, zoom, *DETAIL, 4)
        panels.append((zoom, f"JPEG quality {q}", f"{size_kb(jpg)} for the full 1200px image"))
    png = compose(t / "ladder.svg", t / "ladder", panels, 2, 600, 400)
    to_webp(png, OUT / "compression-quality-ladder.webp")


def artifacts(t, base):
    # Blocking: very low JPEG quality on the photo.
    jpg = t / "blocky.jpg"
    run("vips", "jpegsave", base, jpg, "--Q", 8)
    blocky = t / "art-blocking.png"
    crop_zoom(jpg, blocky, DETAIL[0], DETAIL[1], 100, 100, 4)

    # Ringing: sharp text and lines, low JPEG quality.
    ring_svg = t / "ring.svg"
    ring_svg.write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">'
        '<rect width="100" height="100" fill="#ffffff"/>'
        f'<text x="8" y="62" font-family="{FONT}" font-size="56" font-weight="700" fill="#111827">Aa</text>'
        '<rect x="8" y="76" width="84" height="5" fill="#7c3aed"/></svg>')
    ring_png = t / "ring-src.png"
    run("rsvg-convert", ring_svg, "-o", ring_png)
    ring_jpg = t / "ring.jpg"
    run("vips", "jpegsave", ring_png, ring_jpg, "--Q", 15)
    ringing = t / "art-ringing.png"
    run("vips", "resize", ring_jpg, ringing, 4, "--kernel", "nearest")

    # Banding: a smooth gradient forced down to 16 colours with no dithering.
    grad_svg = t / "grad.svg"
    grad_svg.write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">'
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
        '<stop offset="0" stop-color="#1e3a8a"/><stop offset="1" stop-color="#f0abfc"/>'
        '</linearGradient></defs><rect width="400" height="400" fill="url(#g)"/></svg>')
    grad_png = t / "grad.png"
    run("rsvg-convert", grad_svg, "-o", grad_png)
    banded = t / "art-banding.png"
    run("vips", "pngsave", grad_png, banded, "--palette", "--bitdepth", 4, "--dither", 0)

    panels = [
        (blocky, "Blocking", "8×8 squares at JPEG quality 8"),
        (ringing, "Ringing", "Halos around sharp edges, quality 15"),
        (banded, "Banding", "Smooth gradient cut to 16 colours"),
    ]
    png = compose(t / "artifacts.svg", t / "artifacts", panels, 3, 400, 400)
    to_webp(png, OUT / "compression-artifacts.webp")


def chroma(t, base):
    panels = []
    for mode, label in (("off", "4:4:4 (full colour detail)"), ("on", "4:2:0 (colour at half resolution)")):
        jpg = t / f"chroma-{mode}.jpg"
        run("vips", "jpegsave", base, jpg, "--Q", 90, "--subsample-mode", mode)
        zoom = t / f"chroma-{mode}.png"
        crop_zoom(jpg, zoom, 620, 395, 96, 96, 6)  # teal pool meets orange mat
        panels.append((zoom, label, f"JPEG quality 90 · {size_kb(jpg)}"))
    png = compose(t / "chroma.svg", t / "chroma", panels, 2, 576, 576)
    to_webp(png, OUT / "chroma-subsampling.webp")


def formats(t, base):
    encodes = [
        ("jpg", ["vips", "jpegsave", base, None, "--Q", 75], "JPEG", "quality 75"),
        ("png", ["vips", "pngsave", base, None, "--compression", 9], "PNG", "lossless"),
        ("webp", ["vips", "webpsave", base, None, "--Q", 75], "WebP", "quality 75"),
        ("avif", ["vips", "heifsave", base, None, "--compression", "av1", "--Q", 50], "AVIF", "quality 50"),
    ]
    panels = []
    for ext, cmd, name, setting in encodes:
        out = t / f"fmt.{ext}"
        cmd[3] = out
        run(*cmd)
        zoom = t / f"fmt-{ext}.png"
        crop_zoom(out, zoom, *DETAIL, 4)
        panels.append((zoom, f"{name} · {size_kb(out)}", f"{setting}, full 1200px image"))
    png = compose(t / "formats.svg", t / "formats", panels, 2, 600, 400)
    to_webp(png, OUT / "format-comparison.webp")


def transparency(t):
    logo_svg = t / "logo.svg"
    logo_svg.write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360">'
        '<defs><filter id="s" x="-20%" y="-20%" width="140%" height="140%">'
        '<feGaussianBlur stdDeviation="10"/></filter>'
        '<radialGradient id="b" cx="0.35" cy="0.3" r="0.8">'
        '<stop offset="0" stop-color="#c4b5fd"/><stop offset="1" stop-color="#6d28d9"/></radialGradient></defs>'
        '<ellipse cx="185" cy="300" rx="110" ry="18" fill="#000" opacity="0.35" filter="url(#s)"/>'
        '<path d="M180 50c70 0 120 60 120 130s-40 110-120 110S60 250 60 180 110 50 180 50z" fill="url(#b)"/>'
        '<circle cx="145" cy="160" r="14" fill="#1e1b4b"/><circle cx="215" cy="160" r="14" fill="#1e1b4b"/>'
        '<path d="M150 205q30 25 60 0" stroke="#1e1b4b" stroke-width="8" fill="none" stroke-linecap="round"/>'
        '</svg>')
    logo_png = t / "logo.png"
    run("rsvg-convert", logo_svg, "-o", logo_png)
    logo_webp = t / "logo.webp"
    run("vips", "webpsave", logo_png, logo_webp, "--Q", 85)
    logo_jpg = t / "logo.jpg"
    run("vips", "jpegsave", logo_png, logo_jpg, "--Q", 85, "--background", 255)

    def on_background(img, name):
        svg = t / f"{name}.svg"
        svg.write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="520" height="420">'
            '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'
            '<stop offset="0" stop-color="#0f766e"/><stop offset="1" stop-color="#1e293b"/></linearGradient></defs>'
            '<rect width="520" height="420" fill="url(#bg)"/>'
            f'<image x="80" y="30" width="360" height="360" xlink:href="{img.name}"/></svg>')
        out = t / f"{name}.png"
        run("rsvg-convert", svg, "-o", out)
        return out

    panels = [
        (on_background(logo_webp, "alpha"), "PNG or WebP with alpha", f"Edges and shadow blend · WebP {size_kb(logo_webp)}"),
        (on_background(logo_jpg, "noalpha"), "JPEG (no alpha channel)", f"Background baked in as white · {size_kb(logo_jpg)}"),
    ]
    png = compose(t / "transparency.svg", t / "transparency", panels, 2, 520, 420)
    to_webp(png, OUT / "transparency-jpeg-vs-png.webp", lossless=False)


def palette(t, base):
    crop = t / "steam.png"
    run("vips", "crop", base, crop, 0, 280, 300, 200)  # steam over the pool
    full = t / "steam-24.png"
    run("vips", "pngsave", crop, full, "--compression", 9)
    pal = t / "steam-8.png"
    run("vips", "pngsave", crop, pal, "--palette", "--bitdepth", 8, "--dither", 0, "--compression", 9)
    panels = []
    for img, label, sub in ((full, "PNG-24 (16.7 million colours)", f"{size_kb(full)} for this 300×200 crop"),
                            (pal, "PNG-8 (256-colour palette)", f"{size_kb(pal)}, subtle shades in the steam are merged")):
        zoom = t / f"zoom-{img.name}"
        run("vips", "resize", img, zoom, 2, "--kernel", "nearest")
        panels.append((zoom, label, sub))
    png = compose(t / "palette.svg", t / "palette", panels, 2, 600, 400)
    to_webp(png, OUT / "png8-vs-png24.webp")


# 12×12 pixel-art icons for the sprite sheet example. '.' is transparent.
ICON_COLOURS = {"k": "#1f2937", "r": "#ef4444", "R": "#b91c1c", "w": "#ffffff", "y": "#facc15",
                "Y": "#ca8a04", "b": "#38bdf8", "B": "#0369a1", "g": "#4ade80", "G": "#15803d",
                "p": "#c084fc", "P": "#7e22ce", "s": "#cbd5e1", "S": "#64748b"}
ICONS = [
    ("heart", ["............", ".kkk....kkk.", "krrrk..kRrrk", "krwrrkkrrrrk", "krrrrrrrrrRk",
               "krrrrrrrrrRk", ".krrrrrrrRk.", "..krrrrrRk..", "...krrrRk...", "....krRk....",
               ".....kk.....", "............"]),
    ("star", [".....kk.....", "....kyyk....", "....kyyk....", "kkkkyyyykkkk", "kyyyywyyyyYk",
              ".kyyyyyyyYk.", "..kyyyyyYk..", "..kyyYYyyk..", ".kyyYkkYyYk.", ".kyYk..kYYk.",
              "kYYk....kYYk", "kkk......kkk"]),
    ("coin", ["...kkkkkk...", "..kyyyyyyk..", ".kyywyyyyYk.", "kyywyYYyyyYk", "kyyyYyyyyyYk",
              "kyyyYyyyyyYk", "kyyyYyyyyyYk", "kyyyYyyyyyYk", "kyyyyYYyyyYk", ".kyyyyyyyYk.",
              "..kYYYYYYk..", "...kkkkkk..."]),
    ("key", ["............", ".kkkk.......", "kyyyyk......", "kyk.kyk.....", "kyk.kyk.....",
             "kyyyyykkkkkk", ".kkkkyyyyyyk", ".....kkykyk.", ".......kkkk.", "............",
             "............", "............"]),
    ("gem", ["............", "..kkkkkkkk..", ".kbwbbbbbBk.", "kbwbbbbbbbBk", "kkkkkkkkkkkk",
             ".kbbbbbbbBk.", "..kbbbbbBk..", "...kbbbBk...", "....kbBk....", ".....kk.....",
             "............", "............"]),
    ("bolt", ["......kkkk..", ".....kyyk...", "....kyyk....", "...kyyk.....", "..kyyykkkk..",
              ".kyyyyyyyk..", "..kkkkyyk...", "....kyyk....", "...kyyk.....", "..kyyk......",
              ".kkkk.......", "............"]),
    ("shield", ["kkkkkkkkkkkk", "ksswsssSSSSk", "kswsssSSSSSk", "ksssssSSSSSk", "ksssssSSSSSk",
                "ksssssSSSSSk", ".kssssSSSSk.", ".kssssSSSSk.", "..kssSSSSk..", "...kssSSk...",
                "....kkkk....", "............"]),
    ("potion", ["....kkkk....", "....kSSk....", ".....kk.....", "....kwwk....", "...kgwggk...",
                "..kgggggGk..", ".kgwggggggk.", ".kgggggggGk.", ".kggggggGGk.", "..kgggGGGk..",
                "...kkkkkk...", "............"]),
]


def sprite_sheet(t):
    scale, cols = 8, 4
    cell = 12 * scale
    rows = (len(ICONS) + cols - 1) // cols
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{cols * cell}" height="{rows * cell}" '
             f'shape-rendering="crispEdges">']
    for i, (_, rows_px) in enumerate(ICONS):
        ox, oy = (i % cols) * cell, (i // cols) * cell
        for y, row in enumerate(rows_px):
            for x, ch in enumerate(row):
                if ch != ".":
                    parts.append(f'<rect x="{ox + x * scale}" y="{oy + y * scale}" width="{scale}" '
                                 f'height="{scale}" fill="{ICON_COLOURS[ch]}"/>')
    parts.append("</svg>")
    svg = t / "sprites.svg"
    svg.write_text("".join(parts))
    raw = t / "sprites.png"
    run("rsvg-convert", svg, "-o", raw)
    dst = OUT / "sprite-sheet-grid.png"
    run("vips", "pngsave", raw, dst, "--palette", "--compression", 9)
    print(f"{dst.name}: {size_kb(dst)} ({cols * cell}×{rows * cell}, {cell}px cells)")


def srcset_sizes(t, base):
    """Print the byte sizes quoted in srcset-sizes.svg."""
    for w in (400, 800, 1200):
        out = t / f"w{w}.png"
        run("vips", "thumbnail", base, out, w)
        run("vips", "webpsave", out, t / f"w{w}-q75.webp", "--Q", 75)
        print(f"srcset {w}w WebP q75: {size_kb(t / f'w{w}-q75.webp')}")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        t = Path(tmp)
        base = t / "base.png"
        run("vips", "thumbnail", SOURCE, base, BASE_WIDTH)
        quality_ladder(t, base)
        artifacts(t, base)
        chroma(t, base)
        formats(t, base)
        transparency(t)
        palette(t, base)
        sprite_sheet(t)
        srcset_sizes(t, base)


if __name__ == "__main__":
    main()
