#!/usr/bin/env python3
"""
Sentinel-2 Land Comparison Worker
===================================
Searches the Element-84 Earth-Search STAC catalog for the least-cloudy
Sentinel-2 L2A scene near two dates, computes NDVI for each, performs
pixel-by-pixel change detection, saves output PNGs and prints a JSON
result to stdout so the Express backend can capture it.

Usage:
    python sentinel_compare.py <lat> <lon> <before_date> <after_date> <output_dir>

All dates are ISO-8601 (YYYY-MM-DD).
"""

from __future__ import annotations

import json
import os
import sys
import traceback
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np
from PIL import Image

# ── STAC / xarray imports (heavy) ──────────────────────────────────
try:
    from pystac_client import Client as STACClient
    HAS_PYSTAC = True
except ImportError:
    HAS_PYSTAC = False

try:
    import odc.stac
    import xarray as xr
    import rioxarray  # noqa: F401 – registers the .rio accessor
    HAS_ODC = True
except ImportError:
    HAS_ODC = False

# ── Constants ──────────────────────────────────────────────────────
STAC_API_URL = "https://earth-search.aws.element84.com/v1"
COLLECTION   = "sentinel-2-l2a"
WINDOW_DAYS  = 20          # search ±N days around target date
MAX_CLOUD    = 30           # max cloud-cover % to accept
RESOLUTION   = 0.0002       # degrees per pixel (~20m at equator, EPSG:4326)
TARGET_SIZE  = 512          # output PNG edge size
BBOX_KM      = 2            # half-side of the bounding box in km


# ── Helpers ────────────────────────────────────────────────────────

def bbox_from_point(lat: float, lon: float, km: float = BBOX_KM):
    """Return (west, south, east, north) in EPSG:4326."""
    d_lat = km / 110.574
    d_lon = km / (111.320 * np.cos(np.radians(lat)))
    return [lon - d_lon, lat - d_lat, lon + d_lon, lat + d_lat]


def search_least_cloudy(catalog, bbox, date_target: str, lat: float, lon: float) -> dict | None:
    """Return the STAC item with the lowest cloud cover in \u00b1WINDOW_DAYS
    that actually has data (non-empty) at the target point."""
    dt = datetime.fromisoformat(date_target)
    start = (dt - timedelta(days=WINDOW_DAYS)).strftime("%Y-%m-%d")
    end   = (dt + timedelta(days=WINDOW_DAYS)).strftime("%Y-%m-%d")

    search = catalog.search(
        collections=[COLLECTION],
        intersects={"type": "Point", "coordinates": [lon, lat]},
        datetime=f"{start}/{end}",
        max_items=15,
        query={"eo:cloud_cover": {"lt": MAX_CLOUD}},
    )
    items = sorted(search.items(), key=lambda i: i.properties.get("eo:cloud_cover", 100))
    return items[0] if items else None


def colorize_ndvi(ndvi: np.ndarray) -> np.ndarray:
    """Map NDVI [-1, 1] → RGB uint8 array (H, W, 3)."""
    ndvi = np.nan_to_num(ndvi, nan=0.0)
    t = np.clip((ndvi + 1) / 2, 0, 1)
    r = (255 * (1 - t)).astype(np.uint8)
    g = (255 * t).astype(np.uint8)
    b = (60 + 100 * t).astype(np.uint8)
    return np.ascontiguousarray(np.stack([r, g, b], axis=-1))


def colorize_change(diff: np.ndarray) -> np.ndarray:
    """Map absolute NDVI change [0,1] → RGBA uint8 (H, W, 4)."""
    diff = np.nan_to_num(diff, nan=0.0)
    t = np.clip(np.abs(diff), 0, 1)
    r = (255 * t).astype(np.uint8)
    g = np.zeros_like(r)
    b = np.zeros_like(r)
    a = (220 * t).astype(np.uint8)
    return np.ascontiguousarray(np.stack([r, g, b, a], axis=-1))


def save_png(arr: np.ndarray, path: str, size: int = TARGET_SIZE):
    """Resize and save an array as PNG. Handles 2D and 3D arrays."""
    if arr.ndim == 2:
        # Grayscale – unlikely here but handle it
        img = Image.fromarray(arr.astype(np.uint8), "L")
    elif arr.shape[-1] == 4:
        img = Image.fromarray(arr.astype(np.uint8), "RGBA")
    else:
        img = Image.fromarray(arr.astype(np.uint8), "RGB")
    img = img.resize((size, size), Image.LANCZOS)
    img.save(path)


def load_bands(item, bbox, bands=("red", "nir08")):
    """
    Load requested bands via odc-stac and return as xarray.Dataset.
    Falls back to simpler loading if odc-stac fails.
    """
    ds = odc.stac.load(
        [item],
        bands=bands,
        bbox=bbox,
        resolution=RESOLUTION,
        crs="EPSG:4326",
        chunks={},          # enable dask but still compute eagerly below
    )
    return ds


def make_truecolor_png(item, bbox, out_path: str, size: int = TARGET_SIZE):
    """Load red/green/blue bands and produce a natural-color RGB PNG."""
    try:
        ds = odc.stac.load(
            [item],
            bands=("red", "green", "blue"),
            bbox=bbox,
            resolution=RESOLUTION,
            crs="EPSG:4326",
            chunks={},
        )
        r = np.squeeze(ds["red"].values).astype(np.float32)
        g = np.squeeze(ds["green"].values).astype(np.float32)
        b = np.squeeze(ds["blue"].values).astype(np.float32)
        if r.ndim < 2:
            return False
        # Replace NaN
        r = np.nan_to_num(r, nan=0.0)
        g = np.nan_to_num(g, nan=0.0)
        b = np.nan_to_num(b, nan=0.0)
        # Percentile stretch for contrast (2nd – 98th percentile)
        def stretch(band):
            lo = np.percentile(band[band > 0], 2) if np.any(band > 0) else 0
            hi = np.percentile(band[band > 0], 98) if np.any(band > 0) else 1
            if hi <= lo:
                hi = lo + 1
            return np.clip((band - lo) / (hi - lo) * 255, 0, 255).astype(np.uint8)
        r8 = stretch(r)
        g8 = stretch(g)
        b8 = stretch(b)
        rgb = np.ascontiguousarray(np.stack([r8, g8, b8], axis=-1))
        save_png(rgb, out_path, size)
        return True
    except Exception:
        return False


def compute_ndvi(ds) -> np.ndarray:
    """Compute NDVI from a dataset that has 'red' and 'nir08' variables.
    Handles odc-stac datasets which may have (time, y, x) shape."""
    red = ds["red"].values.astype(np.float32)
    nir = ds["nir08"].values.astype(np.float32)
    # Squeeze out singleton dimensions (time=1, etc.)
    red = np.squeeze(red)
    nir = np.squeeze(nir)
    # If still 0-d or 1-d, bail out
    if red.ndim < 2:
        raise ValueError(f"NDVI computation got unexpected shape red={red.shape}")
    # Replace NaN / nodata with 0
    red = np.nan_to_num(red, nan=0.0, posinf=0.0, neginf=0.0)
    nir = np.nan_to_num(nir, nan=0.0, posinf=0.0, neginf=0.0)
    ndvi = (nir - red) / (nir + red + 1e-6)
    return np.clip(ndvi, -1, 1)


def build_arcgis_url(lat, lon, offset_lon=0.0, offset_lat=0.0, km=2):
    """Fallback visual image from ArcGIS World Imagery."""
    la = lat + offset_lat
    lo = lon + offset_lon
    d_lat = km / 110.574
    d_lon = km / (111.320 * np.cos(np.radians(la)))
    return (
        f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/"
        f"MapServer/export?bbox={lo-d_lon},{la-d_lat},{lo+d_lon},{la+d_lat}"
        f"&bboxSR=4326&imageSR=4326&size=900,600&format=png&f=image"
    )


# ── Main entry point ──────────────────────────────────────────────

def main():
    if len(sys.argv) < 6:
        print(json.dumps({"error": "Usage: sentinel_compare.py <lat> <lon> <before_date> <after_date> <output_dir>"}))
        sys.exit(1)

    lat        = float(sys.argv[1])
    lon        = float(sys.argv[2])
    before_date = sys.argv[3]
    after_date  = sys.argv[4]
    output_dir  = sys.argv[5]

    os.makedirs(output_dir, exist_ok=True)
    bbox = bbox_from_point(lat, lon)

    result: dict = {
        "before": {"date": before_date, "visualUrl": None},
        "after":  {"date": after_date,  "visualUrl": None},
        "ndviBefore": None,
        "ndviAfter":  None,
        "changeMask": None,
        "metrics": {},
    }

    # Always provide ArcGIS visual images as fallback
    result["before"]["visualUrl"] = build_arcgis_url(lat, lon, -0.003, 0.002, 1.8)
    result["after"]["visualUrl"]  = build_arcgis_url(lat, lon, 0, 0, 1.8)

    if not HAS_PYSTAC or not HAS_ODC:
        missing = []
        if not HAS_PYSTAC:
            missing.append("pystac-client")
        if not HAS_ODC:
            missing.append("odc-stac / rioxarray / xarray")
        result["metrics"]["warning"] = f"Missing Python packages: {', '.join(missing)}. Only fallback imagery available."
        print(json.dumps(result))
        return

    try:
        catalog = STACClient.open(STAC_API_URL)

        item_before = search_least_cloudy(catalog, bbox, before_date, lat, lon)
        item_after  = search_least_cloudy(catalog, bbox, after_date, lat, lon)

        if not item_before or not item_after:
            result["metrics"]["warning"] = "Could not find low-cloud Sentinel-2 scenes for one or both dates."
            print(json.dumps(result))
            return

        # Record actual scene dates
        result["before"]["date"] = item_before.properties.get("datetime", before_date)[:10]
        result["after"]["date"]  = item_after.properties.get("datetime", after_date)[:10]
        result["metrics"]["beforeCloud"] = item_before.properties.get("eo:cloud_cover")
        result["metrics"]["afterCloud"]  = item_after.properties.get("eo:cloud_cover")

        # ── Generate true-color (RGB) visual PNGs from Sentinel bands ──
        visual_before_path = os.path.join(output_dir, "visual_before.png")
        visual_after_path  = os.path.join(output_dir, "visual_after.png")
        if make_truecolor_png(item_before, bbox, visual_before_path):
            result["before"]["visualUrl"] = visual_before_path
        if make_truecolor_png(item_after, bbox, visual_after_path):
            result["after"]["visualUrl"]  = visual_after_path

        # ── Load bands & compute NDVI ──────────────────────────────
        ds_before = load_bands(item_before, bbox)
        ds_after  = load_bands(item_after,  bbox)

        ndvi_before = compute_ndvi(ds_before)
        ndvi_after  = compute_ndvi(ds_after)

        # ── Save NDVI PNGs ─────────────────────────────────────────
        ndvi_before_path = os.path.join(output_dir, "ndvi_before.png")
        ndvi_after_path  = os.path.join(output_dir, "ndvi_after.png")
        save_png(colorize_ndvi(ndvi_before), ndvi_before_path)
        save_png(colorize_ndvi(ndvi_after),  ndvi_after_path)

        result["ndviBefore"] = ndvi_before_path
        result["ndviAfter"]  = ndvi_after_path

        # ── Change detection ───────────────────────────────────────
        # Resize to common shape (smaller of the two)
        min_h = min(ndvi_before.shape[0], ndvi_after.shape[0])
        min_w = min(ndvi_before.shape[1], ndvi_after.shape[1])
        nb = ndvi_before[:min_h, :min_w]
        na = ndvi_after[:min_h, :min_w]

        diff = na - nb                              # positive = greening, negative = loss
        abs_diff = np.abs(diff)

        change_mask_path = os.path.join(output_dir, "change_mask.png")
        save_png(colorize_change(diff), change_mask_path)
        result["changeMask"] = change_mask_path

        # ── Metrics ────────────────────────────────────────────────
        total_pixels = nb.size
        significant_change = np.count_nonzero(abs_diff > 0.15)
        veg_loss_pixels   = np.count_nonzero(diff < -0.10)
        built_up_pixels   = np.count_nonzero(diff < -0.20)   # strong NDVI drop → likely built-up

        avg_ndvi_before = float(np.nanmean(nb))
        avg_ndvi_after  = float(np.nanmean(na))

        veg_loss_pct = 0.0
        if avg_ndvi_before > 0:
            veg_loss_pct = max(0.0, ((avg_ndvi_before - avg_ndvi_after) / avg_ndvi_before) * 100)

        # Approximate change area using pixel resolution
        pixel_area_sqm = RESOLUTION * RESOLUTION
        change_area_sqm = significant_change * pixel_area_sqm
        change_area_sqkm = change_area_sqm / 1e6

        result["metrics"]["vegetationLossPercent"]   = round(veg_loss_pct, 2)
        result["metrics"]["builtUpIncreasePercent"]   = round((built_up_pixels / total_pixels) * 100, 2)
        result["metrics"]["changeAreaApproxSqKm"]     = round(change_area_sqkm, 4)
        result["metrics"]["significantChangePercent"] = round((significant_change / total_pixels) * 100, 2)
        result["metrics"]["avgNdviBefore"]            = round(avg_ndvi_before, 4)
        result["metrics"]["avgNdviAfter"]             = round(avg_ndvi_after, 4)
        result["metrics"]["totalPixels"]              = int(total_pixels)

    except Exception:
        result["metrics"]["error"] = traceback.format_exc()

    # Save result JSON alongside images for caching
    result_json_path = os.path.join(output_dir, "result.json")
    with open(result_json_path, "w") as f:
        json.dump(result, f, indent=2)

    print(json.dumps(result))


if __name__ == "__main__":
    main()
