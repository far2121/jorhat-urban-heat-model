
from pathlib import Path

import rasterio
from rasterio.warp import (
    transform,
    calculate_default_transform,
    reproject,
    Resampling,
)
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from io import BytesIO

import numpy as np
from PIL import Image
from fastapi.responses import Response
from rasterio.transform import array_bounds

app = FastAPI(title="Jorhat Urban Heat API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

RASTER_PATH = Path(__file__).resolve().parent.parent / "heat_predictions.tif"


@app.get("/")
def home():
    return {"message": "Jorhat Urban Heat API is running"}


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "raster_available": RASTER_PATH.exists()
    }


@app.get("/api/heat/metadata")
def heat_metadata():
    if not RASTER_PATH.exists():
        raise HTTPException(status_code=404, detail="Prediction raster not found")

    with rasterio.open(RASTER_PATH) as src:
        dst_transform, dst_width, dst_height = calculate_default_transform(
            src.crs,
            "EPSG:4326",
            src.width,
            src.height,
            *src.bounds
        )

        geographic_bounds = array_bounds(
            dst_height,
            dst_width,
            dst_transform
        )

        return {
            "width": src.width,
            "height": src.height,
            "crs": str(src.crs),
            "bounds": list(src.bounds),
            "resolution": list(src.res),
            "nodata": src.nodata,
            "geographic_bounds": list(geographic_bounds)
        }


@app.get("/api/heat/value")
def heat_value(lon: float, lat: float):
    if not RASTER_PATH.exists():
        raise HTTPException(status_code=404, detail="Prediction raster not found")

    with rasterio.open(RASTER_PATH) as src:
        x, y = transform("EPSG:4326", src.crs, [lon], [lat])
        row, col = src.index(x[0], y[0])

        if not (0 <= row < src.height and 0 <= col < src.width):
            raise HTTPException(status_code=404, detail="Location outside study area")

        value = src.read(1)[row, col]

        if src.nodata is not None and value == src.nodata:
            raise HTTPException(status_code=404, detail="No data at this location")

        return {
            "longitude": lon,
            "latitude": lat,
            "predicted_lst_c": round(float(value), 2)
        }
# Same colour ramp as frontend/src/config.js
HEAT_RAMP = [
    (0.0, (58, 110, 165)),
    (0.25, (120, 183, 166)),
    (0.5, (240, 224, 138)),
    (0.75, (238, 154, 69)),
    (1.0, (184, 50, 42)),
]

HEAT_MIN = 27.0
HEAT_MAX = 34.0


def colourise_heat(data, nodata):
    """Convert temperature raster into a transparent RGBA heat image."""

    valid = np.isfinite(data)

    if nodata is not None:
        valid &= data != nodata

    normalized = np.clip(
        (data - HEAT_MIN) / (HEAT_MAX - HEAT_MIN),
        0,
        1
    )

    rgb = np.zeros((*data.shape, 3), dtype=np.uint8)

    for i in range(1, len(HEAT_RAMP)):
        f0, c0 = HEAT_RAMP[i - 1]
        f1, c1 = HEAT_RAMP[i]

        mask = (normalized >= f0) & (normalized <= f1)

        t = (normalized[mask] - f0) / (f1 - f0)

        for channel in range(3):
            rgb[mask, channel] = (
                c0[channel] +
                (c1[channel] - c0[channel]) * t
            ).astype(np.uint8)

    rgba = np.zeros((*data.shape, 4), dtype=np.uint8)
    rgba[:, :, :3] = rgb
    rgba[:, :, 3] = np.where(valid, 210, 0).astype(np.uint8)

    return rgba


@app.get("/api/heat/image")
def heat_image():
    if not RASTER_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Prediction raster not found"
        )

    with rasterio.open(RASTER_PATH) as src:
        dst_crs = "EPSG:4326"

        dst_transform, dst_width, dst_height = calculate_default_transform(
            src.crs,
            dst_crs,
            src.width,
            src.height,
            *src.bounds
        )

        data = np.full(
            (dst_height, dst_width),
            np.nan,
            dtype=np.float32
        )

        reproject(
            source=src.read(1),
            destination=data,
            src_transform=src.transform,
            src_crs=src.crs,
            src_nodata=src.nodata,
            dst_transform=dst_transform,
            dst_crs=dst_crs,
            dst_nodata=np.nan,
            resampling=Resampling.bilinear
        )

        rgba = colourise_heat(data, None)

    image = Image.fromarray(rgba)

    buffer = BytesIO()
    image.save(buffer, format="PNG")
    buffer.seek(0)

    return Response(
        content=buffer.getvalue(),
        media_type="image/png",
        headers={"Cache-Control": "no-cache"}
    )