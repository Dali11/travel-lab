"""
Makes the ground for the flight on the home page, in public/flight/.

Colour: ESA WorldCover Sentinel-2 yearly composite, 2021 (CC BY 4.0).
Height: Terrain Tiles on AWS. Both are credited on /about.

    pip install rasterio numpy scipy pillow
    python scripts/make-terrain.py

The areas here must match OUTER and INNER in components/home/flight-scene.ts.
"""
import concurrent.futures as cf
import io
import math
import os
import urllib.request

import numpy as np
import rasterio
from PIL import Image
from rasterio.enums import Resampling
from rasterio.env import Env
from scipy import ndimage

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "flight")
OUTER = (22, 46, -21, -4)  # west, east, south, north
INNER = (32, 37, -18, -9)
LAKE_LEVEL = 474


def colour(area, per_degree):
    west, east, south, north = area
    image = np.zeros((4, (north - south) * per_degree, (east - west) * per_degree), np.float32)

    def tile(at):
        lat, lon = at
        name = f"S{-lat:02d}E{lon:03d}"
        url = f"/vsicurl/https://esa-worldcover-s2.s3.amazonaws.com/rgbnir/2021/{name[:3]}/ESA_WorldCover_10m_2021_v200_{name}_S2RGBNIR.tif"
        try:
            with Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_MAX_RETRY=4), rasterio.open(url) as source:
                return at, source.read(out_shape=(4, per_degree, per_degree), resampling=Resampling.average)
        except rasterio.errors.RasterioIOError:
            return at, None  # open sea has no tile

    with cf.ThreadPoolExecutor(12) as pool:
        for (lat, lon), data in pool.map(tile, [(a, b) for a in range(south, north) for b in range(west, east)]):
            if data is not None:
                y, x = (north - 1 - lat) * per_degree, (lon - west) * per_degree
                image[:, y : y + per_degree, x : x + per_degree] = data
    return image


def height(area, shape, zoom):
    west, east, south, north = area
    n = 2**zoom
    column = lambda lon: (lon + 180) / 360 * n
    row = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    x0, x1, y0, y1 = int(column(west)), int(column(east)), int(row(north)), int(row(south))

    def tile(at):
        data = urllib.request.urlopen(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{at[0]}/{at[1]}.png").read()
        rgb = np.asarray(Image.open(io.BytesIO(data)).convert("RGB")).astype(np.float32)
        return at, rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768

    mosaic = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    with cf.ThreadPoolExecutor(12) as pool:
        for (i, j), data in pool.map(tile, [(i, j) for i in range(x0, x1 + 1) for j in range(y0, y1 + 1)]):
            mosaic[(j - y0) * 256 : (j - y0 + 1) * 256, (i - x0) * 256 : (i - x0 + 1) * 256] = data
    lats = north - (np.arange(shape[0]) + 0.5) / shape[0] * (north - south)
    lons = west + (np.arange(shape[1]) + 0.5) / shape[1] * (east - west)
    ys = np.array([(row(lat) - y0) * 256 for lat in lats])
    xs = (column(lons) - x0) * 256
    return np.maximum(ndimage.map_coordinates(mosaic, np.meshgrid(ys, xs, indexing="ij"), order=1, mode="nearest"), 0)


def smooth(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def make(name, area, per_degree, zoom, height_size, sizes):
    bands = colour(area, per_degree)
    ground = height(area, bands.shape[1:], zoom)
    red, green, blue, nir = bands
    empty = red + green + blue == 0
    # Water reflects almost no near infrared.
    water = smooth(0.02, 0.3, (green - nir) / (green + nir + 1))
    water = np.where(empty, 1, water)
    # Sun glint leaves specks in the lake. Close them, but keep real islands such as Likoma.
    wet = water > 0.4
    specks, count = ndimage.label(~wet)
    area_of = ndimage.sum_labels(np.ones_like(specks), specks, np.arange(count + 1))
    wet |= (area_of < 90)[specks] & (np.abs(ground - LAKE_LEVEL) < 14)
    lake = ndimage.gaussian_filter((np.abs(ground - LAKE_LEVEL) < 14).astype(np.float32) * wet, 1.2)

    rgb = np.stack([red, green, blue], -1) / 10000
    rgb = np.clip(rgb * [4.3, 4.7, 5.0], 0, None)
    rgb = rgb / (1 + 0.35 * rgb)
    rgb = np.clip(rgb, 0, 1) ** 0.72
    grey = rgb.mean(-1, keepdims=True)
    rgb = grey + (rgb - grey) * 1.28
    # Greener where plants are, warmer where the soil is bare.
    plants = smooth(0.15, 0.6, (nir - red) / (nir + red + 1))[..., None]
    rgb = rgb * (1 - plants * [0.12, -0.04, 0.10]) * (1 + (1 - plants) * [0.06, 0.0, -0.08])

    # Low sun from the north-west, as in most relief maps.
    scale = 111_000 / per_degree
    dy, dx = np.gradient(ndimage.gaussian_filter(ground, 0.7), scale)
    lift = 5
    normal = np.stack([-dx * lift, dy * lift, np.ones_like(dx)], -1)
    normal /= np.linalg.norm(normal, axis=-1, keepdims=True)
    sun = np.array([-0.62, 0.45, 0.64])
    light = np.clip((normal * sun).sum(-1) / 0.64, 0, 2.1)[..., None]
    rgb = rgb * (0.34 + 0.66 * light)
    rgb = rgb + np.clip(light - 1.1, 0, 1) * [0.10, 0.07, 0.02]

    # The lake: pale in the shallows, deep blue in the middle.
    is_water = np.maximum(lake, water * 0.85)[..., None]
    far = ndimage.gaussian_filter(ndimage.distance_transform_edt(np.maximum(lake, water) > 0.4), 3) / per_degree
    deep = smooth(0, 0.3, far)[..., None]
    shore = smooth(0, 0.028, far)[..., None]
    lake_colour = np.array([0.30, 0.62, 0.70]) * (1 - shore) + (np.array([0.13, 0.43, 0.62]) * (1 - deep) + np.array([0.055, 0.27, 0.46]) * deep) * shore
    rgb = rgb * (1 - is_water) + lake_colour * is_water
    rgb = np.where(empty[..., None], [0.055, 0.27, 0.46], rgb)

    picture = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8))
    for label, width in sizes.items():
        size = (width, round(width * picture.height / picture.width))
        picture.resize(size, Image.LANCZOS).save(os.path.join(OUT, f"{name}{label}.webp"), quality=74, method=6)

    small = Image.fromarray(np.stack([np.clip(ground / 3060 * 255, 0, 255), np.clip(is_water[..., 0] * 255, 0, 255), np.zeros_like(ground)], -1).astype(np.uint8))
    small.resize(height_size, Image.BOX).save(os.path.join(OUT, f"{name}-height.webp"), lossless=True, method=6)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    make("malawi", INNER, 500, 9, (500, 900), {"": 2250, "-small": 1125})
    make("around", OUTER, 80, 7, (480, 340), {"": 1536})
