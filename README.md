# Jorhat Urban Heat Intelligence

An AI-powered geospatial prototype for estimating Land Surface Temperature (LST), identifying relative surface heat zones, and exploring urban environments in Jorhat, Assam, India.

## Project Overview

Jorhat Urban Heat Intelligence is a geospatial machine learning project that combines satellite remote sensing, spatial analysis, and interactive 3D visualisation.

The current heat-prediction pipeline uses Landsat 8/9 Collection 2 Level-2 imagery to derive environmental predictors and train a Random Forest regression model. The trained model generates spatial estimates of Land Surface Temperature across the study area.

A React-based dashboard with CesiumJS provides an interactive 3D geospatial environment for exploring the project area. The broader project aims to develop an editable digital twin and a decision-support system for evaluating proposed urban infrastructure and heat-mitigation strategies.

## Objectives

- Process multi-year satellite imagery for the Jorhat study area.
- Derive vegetation, built-up, water-related, and terrain predictors.
- Train and spatially evaluate a machine learning model for LST estimation.
- Generate georeferenced LST prediction and relative heat-zone rasters.
- Visualise the study area through an interactive 3D geospatial interface.
- Develop an urban-planning decision-support prototype for infrastructure scenario exploration.

## Technology Stack

### Geospatial and Machine Learning
- Python
- Google Earth Engine
- Landsat 8/9 Collection 2 Level-2
- SRTM DEM
- Pandas and NumPy
- Scikit-learn
- Rasterio
- Matplotlib

### Backend
- FastAPI
- Uvicorn
- Python

### Frontend and Visualisation
- React
- JavaScript
- Vite
- CesiumJS
- OpenStreetMap

## Study Area and Data

- **Location:** Jorhat, Assam, India
- **Coordinate Reference System:** EPSG:32646 (WGS 84 / UTM Zone 46N)
- **Prediction grid resolution:** 100 metres
- **Satellite data:** Landsat 8/9 Collection 2 Level-2
- **Observation period:** March–April, 2022–2025
- **Input dataset:** 13,214 valid spatial samples

The current study area uses a provisional project-defined area of interest. It should not be interpreted as an official municipal or master-plan boundary.

## Model Features

| Feature | Description |
|---|---|
| NDVI | Normalized Difference Vegetation Index |
| NDBI | Normalized Difference Built-up Index |
| MNDWI | Modified Normalized Difference Water Index |
| Elevation | Terrain elevation derived from SRTM DEM |

**Target variable:** Land Surface Temperature (LST), in °C.

## Machine Learning Model

**Algorithm:** Random Forest Regressor

The model is trained using satellite-derived environmental predictors. Spatial validation is performed using geographically grouped train-test samples to reduce spatial leakage compared with a conventional random split.

### Spatial Validation Results

| Metric | Result |
|---|---:|
| MAE | 0.501 °C |
| RMSE | 0.661 °C |
| R² | 0.611 |

The results are from a single spatial holdout evaluation and should be interpreted as prototype performance, not independent temporal validation.

### Feature Importance

Permutation importance from the spatial test set:

| Feature | Importance |
|---|---:|
| NDBI | 0.233 |
| NDVI | 0.224 |
| MNDWI | 0.139 |
| Elevation | 0.088 |

These values indicate the relative contribution of each feature to predictive performance in the evaluation dataset. They do not establish causal relationships.

## Heat-Zone Classification

Predicted LST values are divided into three relative classes using the 33rd and 67th percentiles:

1. Low relative surface temperature
2. Moderate relative surface temperature
3. High relative surface temperature

These classifications describe relative temperature patterns within the study area. They are not absolute heat-risk thresholds.

## Backend API

The FastAPI backend exposes endpoints for accessing prediction raster information and querying estimated LST at geographic coordinates.

| Endpoint | Description |
|---|---|
| `GET /` | API status |
| `GET /api/health` | Backend and raster availability |
| `GET /api/heat/metadata` | Prediction raster metadata |
| `GET /api/heat/value?lon={longitude}&lat={latitude}` | Estimated LST at a location |

The prediction endpoint returns the estimated LST value for a valid coordinate within the raster coverage.

## Project Structure

```text
jorhat-urban-heat-model/
│
├── backend/
│   └── main.py
│
├── frontend/
│   ├── public/
│   │   └── cesium/
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── CesiumMap.jsx
│       └── index.css
│
├── clean_dataset.py
├── evaluate_model.py
├── train_model.py
├── predict_heat.py
│
├── jorhat_heat_dataset.csv
├── jorhat_heat_dataset_clean.csv
├── jorhat_heat_predictors.tif
├── heat_predictions.tif
├── heat_zones.tif
├── model_metrics.json
│
├── requirements.txt
└── README.md
```

## Project Outputs

| File | Description |
|---|---|
| `jorhat_heat_dataset.csv` | Satellite-derived spatial dataset |
| `jorhat_heat_dataset_clean.csv` | Validated dataset used for modelling |
| `jorhat_heat_predictors.tif` | Georeferenced predictor raster |
| `heat_predictions.tif` | Predicted LST raster |
| `heat_zones.tif` | Relative heat-zone classification raster |
| `jorhat_heat_zones.png` | Heat-zone visualisation |
| `model_metrics.json` | Spatial model evaluation metrics |
| `feature_importance.csv` | Permutation feature importance |
| `spatial_test_predictions.csv` | Held-out spatial predictions |

**Note:** The trained model file `heat_model.pkl` is excluded from Git because of its size. It must be generated locally using the training script or obtained separately.

## How to Run

### 1. Clone the Repository

```bash
git clone https://github.com/far2121/jorhat-urban-heat-model.git
cd jorhat-urban-heat-model
```

### 2. Set Up Python Environment

```bash
python -m venv .venv
```

Activate on Windows:

```powershell
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Prepare and Train the Model

```bash
python clean_dataset.py
python evaluate_model.py
python train_model.py
python predict_heat.py
```

The required dataset and predictor raster must be present in the project directory.

### 4. Start the Backend

```powershell
cd backend
python -m uvicorn main:app --reload --port 8001
```

Backend documentation:

`http://127.0.0.1:8001/docs`

### 5. Start the Frontend

Open a separate terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local Vite URL, normally:

`http://localhost:5173/`

## Limitations

- The model estimates satellite-derived Land Surface Temperature, not near-surface air temperature.
- The multi-year March–April composite represents pooled seasonal observations, not a year-specific forecast.
- Spatial validation currently uses a single grouped train-test split; independent temporal validation remains necessary.
- Landsat thermal measurements have coarser native spatial support than the 100-metre output grid.
- Relative heat-zone classes are not universal heat-risk categories.
- Feature importance does not establish causation.
- The study boundary is provisional and requires verification against an authoritative planning boundary.
- Infrastructure scenario impacts require additional modelling and validation; changing map objects alone does not establish physical temperature changes.

## Future Development

- Integrate an editable 3D digital twin of the Jorhat study area.
- Enable placement and editing of proposed buildings, roads, and green spaces.
- Develop explainable heat-mitigation recommendations for infrastructure scenarios.
- Add environmental impact comparison between baseline and proposed scenarios.
- Improve model robustness through additional observations and independent validation.
- Integrate authoritative GIS boundaries and more detailed urban datasets.

## Project Status

**Current milestone:** Heat prediction pipeline, spatial model evaluation, FastAPI backend, and initial React + CesiumJS frontend implemented.

**Overall direction:** An AI-powered urban infrastructure planning and heat-mitigation decision-support prototype for Jorhat.