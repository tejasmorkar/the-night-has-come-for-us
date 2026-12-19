#!/usr/bin/env python3
"""Build the web-ready images for both site versions.

Usage:
    python3 scripts/build_images.py <source_dir> [--bts <dir>] [--deck <dir>]

<source_dir> is the unzipped "website" folder from the production's Google
Drive (film stills, character stills, posters, logos). --bts and --deck are
folders of images extracted from the pitch deck PDF (pdfimages -j): the
behind-the-scenes photos (page 14) and the slide images that are not in the
Drive folder (see DECK_ONLY). Output goes to assets/img/ and assets/press/.
Re-run whenever the source images change.
"""
import argparse
import re
import shutil
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img"
PRESS = ROOT / "assets" / "press"

STILL_WIDTHS = (640, 1280, 1920)
POSTER_WIDTHS = (480, 960, 1600)
WEBP_QUALITY = 78

CHARACTERS = {
    "raghav.jpg": "raghav",
    "raman.jpg": "raman",
    "akku.jpg": "akku",
    "heenu.jpg": "heenu",
    "harsh and heenu.jpg": "harsh-heenu",
    "kabir.jpg": "kabir",
    "sana.jpg": "sana",
    "viraj.jpg": "viraj",
}
# Stills kept off the site and out of the press kit: they show the film's
# ending (the deck's "Breakdown" slide) or its violence.
EXCLUDED_STILLS = {20, 21, 22}

# Slide images that exist only in the pitch deck, by pdfimages file name.
DECK_ONLY = {
    "p03-002.jpg": "logline-room",      # 02 / Logline
    "p03-007.jpg": "logline-mask",      # 02 / Logline
    "p05-002.jpg": "setup",             # 04 / Treatment: The setup
    "p05-004.jpg": "other-world",       # 04 / Treatment: The other world
    "p08-004.jpg": "kabir-2",           # 06 / Faces of the night
    "p08-010.jpg": "arrivals",          # 06 / Faces of the night
    "p08-011.jpg": "doorstep",          # 06 / Faces of the night
    "p11-012.jpg": "gathering-room",    # 09 / The warmth of a gathering
    "p11-013.jpg": "gathering-bottle",  # 09 / The warmth of a gathering
}

POSTERS = {
    "Poster 1.png": "poster-1",  # horned-devil key art
    "poster 2.png": "poster-2",  # B&W Hindi-text art
    "poster 3.png": "poster-3",  # "starry night" art
    "poster 4.png": "poster-4",  # purple fire silhouette
    "poster 5.png": "banner",    # wide three-face banner (hero)
}


def save_webp(img, path, quality=WEBP_QUALITY, lossless=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "WEBP", quality=quality, method=6, lossless=lossless)


def resize_to_width(img, width):
    if img.width <= width:
        return img.copy()
    h = round(img.height * width / img.width)
    return img.resize((width, h), Image.LANCZOS)


def build_responsive(img, name, widths, folder):
    for w in widths:
        save_webp(resize_to_width(img, w), OUT / folder / f"{name}-{w}.webp")


def trim_alpha(img, pad=24):
    bbox = img.getchannel("A").getbbox()
    img = img.crop(bbox)
    return ImageOps.expand(img, pad, fill=(0, 0, 0, 0))


def trim_dark_bars(img, threshold=12):
    """Crop black letterbox/pillarbox bars baked into a still."""
    g = np.asarray(img.convert("L"))
    cols = np.where(g.max(axis=0) > threshold)[0]
    rows = np.where(g.max(axis=1) > threshold)[0]
    if not len(cols) or not len(rows):
        return img
    box = (int(cols[0]), int(rows[0]), int(cols[-1]) + 1, int(rows[-1]) + 1)
    if box[2] - box[0] < img.width * 0.98 or box[3] - box[1] < img.height * 0.98:
        return img.crop(box)
    return img


def black_to_alpha(img):
    """Turn artwork drawn on solid black into a transparent image.

    Alpha comes from the brightest channel; colours are unpremultiplied so
    soft edges keep their red instead of fading to grey on light backgrounds.
    """
    img = img.convert("RGB")
    img = img.crop(img.getbbox())
    a = np.asarray(img).astype(np.float32)
    alpha = a.max(axis=2)
    alpha = np.clip((alpha - 18) * 1.35, 0, 255)
    safe = np.where(alpha > 0, alpha, 1)[..., None]
    rgb = np.clip(a * 255.0 / safe, 0, 255)
    out = np.dstack([rgb, alpha]).astype(np.uint8)
    return trim_alpha(Image.fromarray(out, "RGBA"), pad=8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source")
    ap.add_argument("--bts", help="folder of behind-the-scenes images")
    ap.add_argument("--deck", help="folder of images extracted from the pitch deck")
    args = ap.parse_args()
    src = Path(args.source)

    if OUT.exists():
        shutil.rmtree(OUT)
    PRESS.mkdir(parents=True, exist_ok=True)
    press_files = []  # (arcname, PIL image)

    # Film stills
    for f in sorted(src.glob("film stills *.jpg")):
        n = int(re.search(r"(\d+)", f.stem).group(1))
        if n in EXCLUDED_STILLS:
            continue
        name = f"still-{n:02d}"
        img = trim_dark_bars(Image.open(f).convert("RGB"))
        build_responsive(img, name, STILL_WIDTHS, "stills")
        press_files.append((f"stills/{name}.jpg", img))

    # Character stills
    for fname, name in CHARACTERS.items():
        img = Image.open(src / fname).convert("RGB")
        build_responsive(img, name, STILL_WIDTHS, "characters")
        press_files.append((f"characters/{name}.jpg", img))

    # Posters
    for fname, name in POSTERS.items():
        img = Image.open(src / fname).convert("RGB")
        widths = (960, 1920, 2400) if name == "banner" else POSTER_WIDTHS
        build_responsive(img, name, widths, "posters")
        press_files.append((f"posters/{name}.jpg", img))

    # Title logotype (transparent)
    title = black_to_alpha(Image.open(src / "film title.png"))
    for w in (480, 960, 1600):
        save_webp(resize_to_width(title, w), OUT / "logo" / f"title-{w}.webp", quality=90)
    title_png = resize_to_width(title, 1600)
    title_png.save(OUT / "logo" / "title.png", optimize=True)
    press_files.append(("logos/title.png", title_png))

    # Studio logo (drawn on black -> transparent)
    studio = black_to_alpha(Image.open(src / "edge of madnesss logo.png"))
    studio = resize_to_width(studio, 800)
    save_webp(studio, OUT / "logo" / "edge-of-madnesss.webp", quality=90)
    studio.save(OUT / "logo" / "edge-of-madnesss.png", optimize=True)
    press_files.append(("logos/edge-of-madnesss.png", studio))

    # Behind the scenes (extracted from the pitch deck; low resolution)
    if args.bts:
        shots = [Image.open(f).convert("RGB") for f in sorted(Path(args.bts).glob("*.png"))]
        shots = [im for im in shots if im.width >= 200 and im.height >= 200]
        for i, img in enumerate(shots, 1):
            save_webp(img, OUT / "bts" / f"bts-{i}.webp")

    # Slide images that exist only in the deck (lower resolution)
    if args.deck:
        for fname, name in DECK_ONLY.items():
            img = Image.open(Path(args.deck) / fname).convert("RGB")
            build_responsive(img, name, (640, 1280), "deck")

    # Open Graph share image (1200x630): banner + title
    banner = Image.open(src / "poster 5.png").convert("RGB")
    og = ImageOps.fit(banner, (1200, 630), Image.LANCZOS, centering=(0.6, 0.5))
    t = resize_to_width(title, 520)
    og.paste(t, (60, (630 - t.height) // 2), t)
    og.save(OUT / "og-image.jpg", quality=86, optimize=True)

    # Favicons: title logotype on black, square
    for size in (32, 180, 512):
        canvas = Image.new("RGBA", (size, size), (10, 8, 7, 255))
        t = title.copy()
        t.thumbnail((int(size * 0.9), int(size * 0.9)), Image.LANCZOS)
        canvas.paste(t, ((size - t.width) // 2, (size - t.height) // 2), t)
        canvas.convert("RGB").save(OUT / f"icon-{size}.png", optimize=True)

    # Press kit ZIP: high-quality JPGs, long edge capped at 3000px
    zpath = PRESS / "the-night-has-come-for-us-press-kit.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_STORED) as z:
        tmp = PRESS / "_tmp.jpg"
        for arc, img in press_files:
            im = img.copy()
            im.thumbnail((3000, 3000), Image.LANCZOS)
            if arc.endswith(".png"):
                im.save(tmp.with_suffix(".png"), optimize=True)
                z.write(tmp.with_suffix(".png"), arc)
            else:
                im.convert("RGB").save(tmp, quality=86, optimize=True, progressive=True)
                z.write(tmp, arc)
        tmp.unlink(missing_ok=True)
        tmp.with_suffix(".png").unlink(missing_ok=True)
    print("done:", sum(1 for _ in OUT.rglob("*.*")), "web files;", zpath.stat().st_size // 1024, "KB press kit")


if __name__ == "__main__":
    main()
