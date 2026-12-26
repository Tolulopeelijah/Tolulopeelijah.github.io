#!/usr/bin/env python3
"""Rebuild js/moments.js and images/slides from the photos in images/moments.

Each folder is one moment and its name becomes the title on the first screen:
    convocation_pictures_Nov_2026  ->  "Convocation", "Nov 2026"
A photo outside an event folder is its own moment if its name says what it is:
    Matriculation_2021.jpg  ->  "Matriculation", "2021"
Loose photos with camera names (IMG_2024...) are listed and left out.

The originals stay on this computer. The site gets smaller copies without location data.
Run this after adding, renaming or removing photos:  python3 update-moments.py
Needs Pillow:  pip install pillow   (and pillow-heif for .heic photos)
"""
import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

try:
    from pillow_heif import register_heif_opener
    register_heif_opener()
    HEIC = {".heic", ".heif"}
except ImportError:
    HEIC = set()

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "images" / "moments"
SLIDES = ROOT / "images" / "slides"
UNSORTED = {"port"}  # folders that hold a mix of photos, not one event
# Crops keep the top of a photo. Where the face sits lower, say how far down to look (0 top, 100 bottom)
FOCUS = {"merch_day_2025.jpg": 85, "DSC_5886.jpg": 45, "20241025_140352.jpg": 65, "IMG_20240502_151359_908.jpg": 65}
LONGEST, SMALLEST = 1600, 600  # pixels: copies are shrunk to one, smaller pictures than the other are left out
MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split()
IMAGES = {".jpg", ".jpeg", ".png", ".webp", ".avif"} | HEIC


def read_name(folder):
    words = [w for w in re.split(r"[_\s-]+", folder) if w]
    month = year = None
    title = []
    for word in words:
        low = word.lower()
        if re.fullmatch(r"(19|20)\d\d", word):
            year = int(word)
        elif re.fullmatch(r"(jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)", low) or low in (
            "january", "february", "march", "april", "august", "september", "october", "november", "december"):
            month = MONTHS.index(low[:3])
        elif low not in ("picture", "pictures", "photo", "photos", "image", "images"):
            title.append(word)
    text = " ".join(title) or folder
    date = " ".join(filter(None, [MONTHS[month].title() if month is not None else "", str(year or "")]))
    return text[0].upper() + text[1:], date, (year or 0, month or 0)


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def copy_for_web(job):
    """Turn the photo upright, shrink it and save it without metadata. Returns its slide, or None if it is too small."""
    source, target = job
    with Image.open(source) as original:
        photo = ImageOps.exif_transpose(original).convert("RGB")
    if min(photo.size) < SMALLEST:
        return None
    photo.thumbnail((LONGEST, LONGEST))
    photo.info.clear()
    photo.save(target, "WEBP", quality=80)
    slide = {"src": target.relative_to(ROOT).as_posix()}
    if photo.width > photo.height:
        slide["wide"] = True
    if source.name in FOCUS:
        slide["focus"] = FOCUS[source.name]
    return slide


groups, skipped = [], []  # groups: (name, photos)
for item in sorted(SOURCE.iterdir()):
    loose = [item] if item.is_file() else sorted(item.iterdir()) if item.name.lower() in UNSORTED else []
    for photo in loose:
        camera_name = re.match(r"(IMG|DSC|PXL|WhatsApp|Screenshot|\d)", photo.name, re.I)
        if photo.suffix.lower() not in IMAGES or camera_name:
            skipped.append(photo)
        else:
            groups.append((photo.stem, [photo]))
    if item.is_dir() and not loose:
        files = sorted(p for p in item.iterdir() if p.is_file())
        skipped += [p for p in files if p.suffix.lower() not in IMAGES]
        photos = [p for p in files if p.suffix.lower() in IMAGES]
        if photos:
            groups.append((item.name, photos))

SLIDES.mkdir(exist_ok=True)
jobs = [(photo, SLIDES / f"{slug(name)}-{n}.webp") for name, photos in groups for n, photo in enumerate(photos, 1)]
with ThreadPoolExecutor(4) as pool:
    slides = dict(zip((photo for photo, _ in jobs), pool.map(copy_for_web, jobs)))
skipped += [photo for photo, slide in slides.items() if not slide]

moments = []
for name, photos in groups:
    shown = [slides[p] for p in photos if slides[p]]
    if shown:
        title, date, order = read_name(name)
        moments.append((order, {"title": title, "date": date, "photos": shown}))

used = {ROOT / slide["src"] for slide in slides.values() if slide}
for old in SLIDES.glob("*.webp"):
    if old not in used:
        old.unlink()

moments.sort(key=lambda m: m[0], reverse=True)
data = json.dumps([m for _, m in moments], indent=2, ensure_ascii=False)
(ROOT / "js" / "moments.js").write_text(
    "/* Built by update-moments.py from images/moments. Do not edit by hand. */\nwindow.MOMENTS = " + data + ";\n", encoding="utf-8")
print(f"{len(moments)} moments, {len(used)} photos")
if skipped:
    print("Left out (no event name, too small, or a format this computer cannot read):")
    for photo in sorted(skipped):
        print("  " + photo.relative_to(SOURCE).as_posix())
