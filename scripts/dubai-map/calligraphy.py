"""Compose the script that forms the windows of the Museum of the Future.

Words of the three quotations on the building are packed along flowing lines
over the unrolled ring, then stored as a small distance field, so strokes stay
sharp from any distance. Needs only the Amiri Bold font (SIL Open Font License):
    AMIRI=/path/to/amiri-arabic-700-normal.woff2 python calligraphy.py
"""
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as ndi
from scipy.signal import fftconvolve

from common import PUBLIC

W, H = 116.0, 86.0  # metres of the unrolled sheet, same as in museum.ts
FINE, COARSE = 16, 4  # pixels per metre
OUT = (2048, 1536)
rng = np.random.default_rng(11)

QUOTES = [
    "لَنْ نَعِيشَ مِئَاتِ السِّنِينَ وَلَكِنْ يُمْكِنُ أَنْ نُبْدِعَ شَيْئًا يَسْتَمِرُّ لِمِئَاتِ السِّنِينَ",
    "المُسْتَقْبَلُ سَيَكُونُ لِمَنْ يَسْتَطِيعُ تَخَيُّلَهُ وَتَصْمِيمَهُ وَتَنْفِيذَهُ المُسْتَقْبَلُ لَا يُنْتَظَرُ المُسْتَقْبَلُ يُمْكِنُ تَصْمِيمُهُ وَبِنَاؤُهُ اليَوْمَ",
    "سِرُّ تَجَدُّدِ الحَيَاةِ وَتَطَوُّرِ الحَضَارَةِ وَتَقَدُّمِ البَشَرِيَّةِ هُوَ فِي كَلِمَةٍ وَاحِدَةٍ الِابْتِكَارُ",
]
ACCENTS = ["ـَـ", "ـُـ", "ـْـ", "ـّـ", "ـٌـ", "ـٍـ"]


def region():
    """Sheet that lies on the ring: between the unrolled void and outer edge."""
    v, u = np.mgrid[0:int(H * COARSE), 0:int(W * COARSE)] / COARSE
    x, y = u - W / 2, H / 2 - v
    # x is mirrored: seen from the road the thick end is on the left.
    outer = (x / 55.5) ** 2 + (y / 40.5) ** 2 < 1
    t = np.radians(7)
    a, b = (x - 4) * np.cos(t) - (y - 2.5) * np.sin(t), (x - 4) * np.sin(t) + (y - 2.5) * np.cos(t)
    return outer & ((a / 14.5) ** 2 + (b / 5.6) ** 2 > 1)


def word(text, size, tall=1.32, weight=0.0):
    """Ink of one word at FINE resolution, letters `size` metres high."""
    font = ImageFont.truetype(os.environ["AMIRI"], int(size * FINE * 1.45))
    b = font.getbbox(text, direction="rtl", language="ar")
    m = Image.new("L", (b[2] - b[0] + 60, b[3] - b[1] + 60))
    ImageDraw.Draw(m).text((30 - b[0], 30 - b[1]), text, 255, font, direction="rtl", language="ar",
                           stroke_width=max(1, round(size * FINE * weight)))
    m = m.resize((m.width, int(m.height * tall)), Image.LANCZOS)
    a = np.asarray(m) / 255
    ys, xs = np.nonzero(a > 0.3)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def stretched(text):
    """Draw out one joint of a longer word, as calligraphers do."""
    for joint in ("بَل", "يع", "مِيمَ", "نِين", "كِن", "يَاة", "يَّة", "كَار", "ِمَة", "فِيذ"):
        at = text.find(joint)
        if at >= 0 and rng.random() < 0.75:
            cut = at + (2 if joint[1] in "\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652" else 1)
            return text[:cut] + "ـ" * int(rng.integers(2, 5)) + text[cut:]
    return text


def shrink(ink):
    k = FINE // COARSE
    h, w = [int(np.ceil(s / k)) for s in ink.shape]
    pad = np.zeros((h * k, w * k))
    pad[:ink.shape[0], :ink.shape[1]] = ink
    return pad.reshape(h, k, w, k).max((1, 3)) > 0.35


sheet = np.zeros((int(H * FINE), int(W * FINE)))
taken = ~region()


def free(small):
    """Top-left corners where the word touches nothing."""
    if small.shape[0] >= taken.shape[0] or small.shape[1] >= taken.shape[1]:
        return np.zeros((1, 1), bool)
    return fftconvolve(taken.astype(np.float32), small[::-1, ::-1].astype(np.float32), "valid") < 0.5


def put(ink, small, r, c):
    k = FINE // COARSE
    part = sheet[r * k:r * k + ink.shape[0], c * k:c * k + ink.shape[1]]
    np.maximum(part, ink[:part.shape[0], :part.shape[1]], out=part)
    taken[r:r + small.shape[0], c:c + small.shape[1]] |= ndi.binary_dilation(small, iterations=1)


words = [w for q in QUOTES for w in q.split()]
k = 0
# Rows of large words, read from right to left, sinking into one another.
for top in np.arange(0.5, H - 6, 7.3):
    edge = int(W * COARSE)
    miss = 0
    while miss < 7:
        size = 6.7 * (0.9 + 0.36 * rng.random())
        ink = word(stretched(words[k % len(words)]), size, 1.25 + 0.35 * rng.random(), 0.012)
        small = shrink(ink)
        ok = free(small)
        rr, cc = np.nonzero(ok)
        if len(rr):
            base = (top + 1.6 * np.sin(cc / COARSE * 0.09 + top)) * COARSE
            right = cc + small.shape[1]
            cost = np.abs(rr - base) * 1.2 + np.maximum(edge - right, 0) + np.where(right > edge + 14, 1e6, 0)
            i = cost.argmin()
            if cost[i] < 60:
                put(ink, small, rr[i], cc[i])
                edge = cc[i]
                k += 1
                miss = 0
                continue
        miss += 1
        edge -= 14
        if edge < 20:
            break
# Smaller words, then vowel marks, settle into the gaps.
for size, tries, texts in ((5.6, 130, words), (4.2, 150, words), (3.2, 60, words), (6.4, 60, ACCENTS), (4.4, 230, ACCENTS)):
    for i in range(tries):
        if texts is ACCENTS:
            ink = word(texts[i % len(texts)].replace("ـ", "\u00a0"), size, 1.2, 0.02)
        else:
            ink = word(words[int(rng.integers(len(words)))], size, 1.3, 0.014)
        small = shrink(ink)
        rr, cc = np.nonzero(free(small))
        if not len(rr):
            continue
        # Snug spots first: many taken pixels around the word.
        crowd = ndi.uniform_filter(taken.astype(np.float32), 25)
        i = np.argmax(crowd[(rr + small.shape[0] // 2).clip(0, taken.shape[0] - 1), (cc + small.shape[1] // 2).clip(0, taken.shape[1] - 1)]
                      + rng.random(len(rr)) * 0.2)
        put(ink, small, rr[i], cc[i])
print("ink", round(float((sheet > 0.5).mean() / region().mean()), 3))

# Bend the straight lines into waves that follow the ring.
v, u = np.mgrid[0:OUT[1], 0:OUT[0]].astype(np.float32)
x, y = (u + 0.5) / OUT[0] * W, (v + 0.5) / OUT[1] * H
dy = 1.7 * np.sin(x * 0.085 + y * 0.03) + 0.8 * np.sin(x * 0.19 + 2 + y * 0.05)
dx = 0.9 * np.sin(y * 0.16 + x * 0.04)
big = ndi.zoom(sheet, 2, order=1) > 0.5
s = np.where(big, ndi.distance_transform_edt(big), -ndi.distance_transform_edt(~big)) / (FINE * 2)
s = ndi.map_coordinates(s, [(y + dy) * FINE * 2, (x + dx) * FINE * 2], order=1, mode="nearest")
# 0.5 is the edge of a stroke; the full range spans 1.2 m to either side.
img = Image.fromarray((np.clip(0.5 + s / 2.4, 0, 1) * 255).astype(np.uint8))
img.save(PUBLIC / "museum.webp", quality=82, method=6)
print("bytes", (PUBLIC / "museum.webp").stat().st_size)
