
# %%
import richdem as rd
import rasterio
import numpy as np
import matplotlib.pyplot as plt

# %%
# Set downscale factor (1 = full resolution, >1 = coarser grid)
downscale_factor = 1   # use 10 if you need speed, 1 for accuracy

input_file = "/kaggle/input/testing-dataset/P5_PAN_CD_N20_000_E085_000_DEM_30m.tif"
dem_resampled = "/kaggle/working/dtm_resampled.tif"
slope_deg_file = "/kaggle/working/slope_degrees.tif"
slope_pct_file = "/kaggle/working/slope_percent.tif"

# %%
# --- Read DEM and optionally resample ---
with rasterio.open(input_file) as dataset:
    nodata_val = dataset.nodata if dataset.nodata is not None else -9999
    
    data = dataset.read(
        out_shape=(
            dataset.count,
            int(dataset.height / downscale_factor),
            int(dataset.width / downscale_factor)
        ),
        out_dtype="float32"
    )

    transform = dataset.transform * dataset.transform.scale(
        (dataset.width / data.shape[-1]),
        (dataset.height / data.shape[-2])
    )
    
    profile = dataset.profile
    profile.update({
        "nodata": nodata_val,
        "dtype": "float32",
        "transform": transform,
        "width": int(dataset.width / downscale_factor),
        "height": int(dataset.height / downscale_factor)
    })

# Write resampled DEM
with rasterio.open(dem_resampled, "w", **profile) as dst:
    dst.write(np.squeeze(data), 1)

# %%
# --- Load DEM with RichDEM ---
dataset = rasterio.open(dem_resampled)
data = np.squeeze(dataset.read())
sp_dem = rd.rdarray(data, no_data=nodata_val)

# %%
# --- Compute slope in degrees ---
slope_deg = rd.TerrainAttribute(sp_dem, attrib="slope_degrees")

# --- Convert to percent slope ---
slope_pct = np.tan(np.radians(slope_deg)) * 100

# %%
# --- Show results ---
rd.rdShow(slope_deg, axes=False, cmap="magma", figsize=(20, 12))
plt.title("Slope (degrees)")
plt.show()

rd.rdShow(slope_pct, axes=False, cmap="viridis", figsize=(20, 12))
plt.title("Slope (%)")
plt.show()

# %%
# --- Save outputs ---
profile = dataset.profile
profile.update({
    "nodata": -9999.,
    "dtype": "float32"
})

# Save slope in degrees
with rasterio.open(slope_deg_file, "w", **profile) as dst:
    dst.write(slope_deg, 1)

# Save slope in percent
with rasterio.open(slope_pct_file, "w", **profile) as dst:
    dst.write(slope_pct.astype("float32"), 1)

print("✅ Saved slope maps:")
print("Degrees:", slope_deg_file)
print("Percent:", slope_pct_file)
