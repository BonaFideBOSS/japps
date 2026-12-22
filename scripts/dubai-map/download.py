"""Stage 0: fetch the open source data into $DUBAI_WORK (about 4 GB)."""
import os
import pickle
import shutil
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import pyarrow.compute as pc
import pyarrow.dataset as ds
import pyarrow.fs as fs
import pyarrow.parquet as pq

from common import *

RELEASE = "overturemaps-us-west-2/release/2026-12-16.0"
BOX = (54.6, 24.6, 56.23, 25.55)
THEMES = {
    "buildings": ["building", "building_part"],
    "transportation": ["segment"],
    "base": ["water", "land", "land_use", "land_cover", "infrastructure"],
    "places": ["place"],
}


def overture(theme, kind, box):
    options = {}
    if os.environ.get("HTTPS_PROXY"):
        options["proxy_options"] = os.environ["HTTPS_PROXY"]
    if os.environ.get("SSL_CERT_FILE"):
        options["tls_ca_file_path"] = os.environ["SSL_CERT_FILE"]
    s3 = fs.S3FileSystem(anonymous=True, region="us-west-2", **options)
    data = ds.dataset(f"{RELEASE}/theme={theme}/type={kind}", filesystem=s3, format="parquet")
    f = pc.field
    return data.to_table(filter=(f("bbox", "xmin") < box[2]) & (f("bbox", "xmax") > box[0])
                         & (f("bbox", "ymin") < box[3]) & (f("bbox", "ymax") > box[1]))


def fetch(url, path):
    if path.exists():
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_suffix(".part")
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=60) as r, open(part, "wb") as out:
                shutil.copyfileobj(r, out)
            part.rename(path)
            return
        except OSError:
            if attempt == 3:
                raise
            time.sleep(2 ** attempt)


(WORK / "data").mkdir(parents=True, exist_ok=True)
areas = overture("divisions", "division_area", (54.7, 24.5, 56.4, 25.6)).to_pylist()
emirate = {a["class"]: shapely.from_wkb(a["geometry"]) for a in areas
           if a["region"] == "AE-DU" and a["subtype"] == "region"}
pickle.dump(emirate, open(WORK / "data/dubai.pkl", "wb"))
pq.write_table(overture("divisions", "division", BOX), WORK / "data/division.parquet")
shapely.prepare(emirate["maritime"])
for theme, kinds in THEMES.items():
    for kind in kinds:
        table = overture(theme, kind, BOX)
        geoms = shapely.from_wkb(table["geometry"].to_numpy(zero_copy_only=False))
        table = table.filter(shapely.intersects(emirate["maritime"], geoms))
        pq.write_table(table, WORK / f"data/d_{kind}.parquet")
        print(kind, table.num_rows)

jobs = []
for lat in (24, 25):
    for lon in (54, 55, 56):
        name = f"Copernicus_DSM_COG_10_N{lat}_00_E{lon:03}_00_DEM"
        jobs.append((f"https://copernicus-dem-30m.s3.eu-central-1.amazonaws.com/{name}/{name}.tif",
                     WORK / f"dem/N{lat}E{lon:03}.tif"))
for square, day in (("BN", "20261213"), ("CN", "20261213"), ("CP", "20261213"),
                    ("DN", "20261213"), ("BN", "20261216")):
    for band in ("B02", "B03", "B04", "B08"):
        scene = f"S2C_40R{square}_{day}_0_L2A"
        jobs.append((f"https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/40/R/{square}/{day[:4]}/{int(day[4:6])}/{scene}/{band}.tif",
                     WORK / f"s2/{square}_{day}_{band}.tif"))
with ThreadPoolExecutor(4) as pool:
    list(pool.map(lambda job: fetch(*job), jobs))
