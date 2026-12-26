"""The country round the map, for the horizon and for views from high up: coast, desert and mountains
from the Gulf to Oman by day, and their lights at night. Both pictures are NASA's and free of rights:
Blue Marble Next Generation and Black Marble 2016, from the Global Imagery Browse Services (GIBS).

A third picture tells how much light the streets and towers of the map itself send up at night, from the
network of roads: there the satellite only sees one white cloud.

    python around.py            writes public/dubai/around.webp, around-night.webp and lights.webp
"""
import io
import urllib.request

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

from common import *

# Metres of the map that the pictures cover, west to east and north to south; see AROUND in materials.ts.
WEST, NORTH, WIDE, HIGH = -500_000, -300_000, 960_000, 720_000
SIZE = (1600, 1200)
# West, south, east, north in degrees, with room on all sides.
BOX = (49.5, 20.5, 60.5, 28.5)
SERVICE = (
    "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0"
    "&CRS=EPSG:4326&FORMAT=image/jpeg&WIDTH=2640&HEIGHT=1920&BBOX={1},{0},{3},{2}&LAYERS={4}"
)


def picture(layer):
    kept = WORK / f"data/{layer}.jpg"
    if not kept.exists():
        kept.write_bytes(urllib.request.urlopen(SERVICE.format(*BOX, layer), timeout=60).read())
    a = np.asarray(Image.open(io.BytesIO(kept.read_bytes())).convert("RGB"), np.float32) / 255
    # From degrees to metres of the map.
    x = WEST + (np.arange(SIZE[0]) + 0.5) * WIDE / SIZE[0]
    y = -(NORTH + (np.arange(SIZE[1]) + 0.5) * HIGH / SIZE[1])
    lon, lat = PROJ(*np.meshgrid(x, y), inverse=True)
    at = [(BOX[3] - lat) / (BOX[3] - BOX[1]) * a.shape[0] - 0.5, (lon - BOX[0]) / (BOX[2] - BOX[0]) * a.shape[1] - 0.5]
    return np.dstack([ndi.map_coordinates(a[..., k], at, order=1, mode="nearest") for k in range(3)])


def day():
    a = picture("BlueMarble_NextGeneration")
    # Measured where both show the same land: the picture of the map is what the colours have to meet.
    own = np.asarray(Image.open(PUBLIC / "overview.webp").convert("RGB"), np.float32) / 255
    i0, i1 = round((X0 - WEST) / WIDE * SIZE[0]), round((X0 + NX * BLOCK - WEST) / WIDE * SIZE[0])
    top = -(Y0 + NY * BLOCK)
    j0, j1 = round((top - NORTH) / HIGH * SIZE[1]), round((top + NY * BLOCK - NORTH) / HIGH * SIZE[1])
    small = np.asarray(Image.fromarray((own * 255).astype(np.uint8)).resize((i1 - i0, j1 - j0), Image.BOX), np.float32) / 255
    there = a[j0:j1, i0:i1]
    soft = lambda p: np.dstack([ndi.gaussian_filter(p[..., k], 3) for k in range(3)])
    s, t = soft(small), soft(there)
    sea = lambda p: p[..., 2] - p[..., 0] > 0.0
    land, wet = ~sea(s) & ~sea(t), sea(s) & sea(t)
    out = np.empty_like(a)
    water = np.clip((a[..., 2] - a[..., 0] + 0.03) / 0.06, 0, 1)[..., None]
    for k in range(3):
        slope, base = np.polyfit(t[land][:, k], s[land][:, k], 1)
        out[..., k] = np.clip(base + slope * a[..., k], 0.02, 1)
    # Open water off the coast, as the map's own picture has it along its northern rim.
    rim = np.zeros(wet.shape, bool)
    rim[:12, : wet.shape[1] // 3] = True
    deep = np.median(s[wet & rim], 0)
    # The deep Gulf is black on theirs; shallows stand out from it by their green.
    green = np.clip(ndi.gaussian_filter(a[..., 1], 1.6) - 0.06, 0, 1)[..., None]
    shoal = green * np.array([0.3, 0.8, 0.66])
    out = out * (1 - water) + np.clip(deep + shoal, 0, 1) * water
    print("land", [np.round(np.median(p[land], 0), 3).tolist() for p in (s, t, out[j0:j1, i0:i1])], "sea", np.round(deep, 3).tolist())
    return out


def night():
    a = picture("VIIRS_Black_Marble")
    # Land without lamps glows dark blue there; lamps are warm white. The light of large towns
    # swells far beyond them on the sensor, so only its brighter part counts.
    return np.clip((a[..., 0] - 0.3) / 0.7, 0, 1) ** 1.6


# Light that a metre of road sends up, by class: motorways first, tracks and paths last.
LAMPS = np.array([1.0, 0.8, 0.95, 0.8, 0.6, 0.42, 0.42, 0.16, 0.05])


def lights():
    wide, high = 2048, 1024
    d = np.load(CACHE / "roads2.npz")
    pts, start, kind = d["pts"], d["start"], d["kind"]
    grid = np.zeros((high, wide))
    a, b = pts[:-1, :2], pts[1:, :2]
    of = np.repeat(np.arange(len(kind)), np.diff(start))
    same = of[:-1] == of[1:]
    a, b, k = a[same], b[same], kind[of[:-1][same]]
    ok = k < len(LAMPS)
    a, b, k = a[ok], b[ok], k[ok]
    size = np.hypot(*(b - a).T)
    steps = np.maximum(np.ceil(size / 20).astype(int), 1)
    n = np.repeat(np.arange(len(steps)), steps)
    s = (np.arange(len(n)) - np.repeat(np.cumsum(steps) - steps, steps) + 0.5) / steps[n]
    p = a[n] + (b - a)[n] * s[:, None]
    u, v = (p[:, 0] - X0) / (NX * BLOCK) * wide, (Y0 + NY * BLOCK - p[:, 1]) / (NY * BLOCK) * high
    inside = (u >= 0) & (u < wide) & (v >= 0) & (v < high)
    # Tracks through the open desert and between solar panels have no lamps: small roads
    # are lit where houses stand.
    h = np.load(CACHE / "heights.npz")
    hu, hv = (h["x"] - X0) / (NX * BLOCK) * wide, (Y0 + NY * BLOCK - h["y"]) / (NY * BLOCK) * high
    on = (hu >= 0) & (hu < wide) & (hv >= 0) & (hv < high)
    houses = np.zeros((high, wide))
    np.add.at(houses, (hv[on].astype(int), hu[on].astype(int)), 1)
    homes = np.clip(ndi.gaussian_filter(houses, 3) / 0.25, 0, 1)
    light = (LAMPS[k[n]] * size[n] / steps[n])[inside]
    v, u, small = v[inside].astype(int), u[inside].astype(int), k[n][inside]
    light *= np.where(small >= 7, homes[v, u], np.where(small >= 4, 0.2 + 0.8 * homes[v, u], 1))
    np.add.at(grid, (v, u), light)
    # Windows and crowns of what stands higher than the lamps.
    u, v = hu, hv
    tall = (h["height"] > 25) & on
    np.add.at(grid, (v[tall].astype(int), u[tall].astype(int)), np.minimum(h["height"][tall], 250) * 0.5)
    print("light in a cell, percentiles", np.percentile(grid[grid > 0], [25, 50, 75, 90, 99]).round().tolist())
    own = 1 - np.exp(-grid / 230)
    # The neighbours' streets are not in the map. Their towns shine as the satellite saw them,
    # drawn with what the photo of the ground shows of streets and roofs.
    far = Image.fromarray((night() * 255).astype(np.uint8))
    box = [(X0 - WEST) / WIDE, (-(Y0 + NY * BLOCK) - NORTH) / HIGH, (X0 + NX * BLOCK - WEST) / WIDE, (-Y0 - NORTH) / HIGH]
    far = far.resize((wide, high), Image.BICUBIC, box=[v * SIZE[k % 2] for k, v in enumerate(box)])
    ground = np.asarray(Image.open(PUBLIC / "overview.webp").convert("L").resize((wide, high), Image.BOX), np.float32) / 255
    rough = np.clip(np.abs(ground - ndi.gaussian_filter(ground, 4)) / 0.045, 0, 1)
    cells = [(X0 + NX * BLOCK * (np.arange(wide) + 0.5) / wide), (Y0 + NY * BLOCK - NY * BLOCK * (np.arange(high) + 0.5) / high)]
    shapely.prepare(emirate := dubai())
    here = shapely.contains_xy(emirate, *np.meshgrid(*cells)).astype(np.float32)
    other = np.asarray(far, np.float32) / 255 * (0.05 + 0.5 * rough**1.6) * (1 - ndi.gaussian_filter(here, 2))
    return np.maximum(own, other)


if __name__ == "__main__":
    for name, a in (("around", day()), ("around-night", night()), ("lights", lights())):
        image = Image.fromarray((a.clip(0, 1) * 255).round().astype(np.uint8))
        image.save(PUBLIC / f"{name}.webp", quality=78 if name == "around-night" else 72, method=6)
        print(name, image.size, (PUBLIC / f"{name}.webp").stat().st_size)
