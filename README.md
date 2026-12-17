# PitSense

**A prototype concept for mine-site monitoring and rockfall hazard assessment.**

PitSense brings together a dashboard concept and a set of separate computer-vision, rainfall-forecasting, risk-scoring, and terrain-analysis experiments. The overall idea is to support mine-site awareness by combining information such as visible cracks, rainfall, terrain slope, and environmental or sensor readings into an understandable view of potential rockfall risk.

> **Project status:** Development is currently paused. This repository is a snapshot of the work completed so far, intended for documentation and reference. The components are not yet a single integrated application.

## Important: current implementation vs. intended design

The five folders in this repository contain independent prototypes and experiments. The machine-learning models are **not currently integrated with the dashboard backend**.

- The dashboard has a frontend and an Express backend, but the backend currently returns simulated/mock values for risk scores, zone alerts, zone risk levels, suggested actions, weather, and system status.
- The crack-detection, rainfall-forecasting, risk-scoring, and slope-analysis work is stored separately in notebooks, scripts, datasets, and model artifacts.
- The dashboard backend does not currently load these trained models, run their inference, or combine their outputs.
- There is no implemented end-to-end sensor-data pipeline connecting live mine sensors to the models and dashboard.

The longer-term idea is to connect the separate analysis modules to a common backend, standardize their inputs and outputs, combine their results into a site-level risk assessment, and present the resulting information in the dashboard. That integration is a **planned direction only**, not a feature of the current codebase.

## Project modules

### 1. `basic dashboard/` — Monitoring dashboard prototype

A browser-based dashboard concept titled **PitSense / Smart Rockfall Monitoring**.

**Frontend**
- HTML, CSS, and JavaScript interface.
- Dashboard sections for a mine map, zone risk indicators, rockfall risk score, alerts, suggested actions, and weather information.
- JavaScript requests dashboard data from the local backend API and refreshes it periodically.
- Includes a Google Maps integration placeholder.

**Backend**
- Node.js with Express and CORS.
- Exposes API routes for risk score, zone alerts, zone risks, suggested actions, weather, and system status.
- Includes POST routes for acknowledging alerts, requesting reports, and sending notifications.

**Current limitation:** the API data is simulated. The POST routes currently log requests or return placeholder success responses; they do not perform real alert delivery or report generation. Although a MySQL package is listed among the backend dependencies, the current server code does not establish or use a database connection.

### 2. `crack_detection_yolov8/` — Crack detection experiment

A YOLO-based computer-vision experiment for identifying cracks in images.

- Includes a Jupyter notebook for model training and image prediction using Ultralytics YOLO.
- The notebook loads `yolov8n.pt`, trains against a dataset configuration, and demonstrates prediction on an image.
- The dataset configuration identifies one class: `crack`.
- An example annotated output image is included in the project archive.

**Current limitation:** training and prediction are notebook-based. The notebook and dataset configuration contain machine-specific absolute paths that need to be updated on another computer. The dataset and model-weight files are excluded from this repository by `.gitignore` and must be obtained or placed locally before reproducing the experiment. The dataset folder name refers to YOLOv8-OBB, while the notebook loads the standard `yolov8n.pt` checkpoint; verify that the dataset annotation format and selected YOLO task match before retraining.

### 3. `Forecasting/` — Rainfall forecasting

A time-series forecasting experiment using **Prophet** and historical precipitation data from the Open-Meteo archive.

The main notebook, `Daily.ipynb`:
- Retrieves daily precipitation totals in chunks.
- Uses coordinates `23.78, 86.43`, documented in the notebook as the centre of the Jharia Coalfields.
- Uses historical data from `1979-01-01` to `2025-09-18` in the archived notebook.
- Fits a Prophet model with yearly seasonality.
- Generates a one-year daily forecast and visualizes the forecast and its components.
- Includes a backtesting section that calculates MAE and RMSE.

The folder also contains historical and forecast CSV files, a saved Prophet pickle, and an earlier exploratory notebook for hourly rainfall forecasting. The moisture-forecast section in that earlier notebook is commented out because the required moisture data and forecast are not defined there.

**Current limitation:** the forecasting notebook and outputs are separate from the dashboard backend. The saved `.pkl` model is excluded by `.gitignore`; the notebooks can recreate it after the required data has been fetched and the model has been trained.

### 4. `Risk Score/` — Rockfall risk modelling

A tabular-data experiment using environmental and terrain-related features to classify rockfall risk.

The archived CSV contains these input fields:

- `moisture`
- `temperature`
- `temp_rate`
- `vibration`
- `rainfall`
- `slope_angle`
- `crack_flag`

The target column is `label`.

The folder contains two modelling approaches:

- **LSTM:** a notebook that scales the input features, forms sliding-window sequences (sequence length 10), trains a stacked LSTM classifier, evaluates it, and saves a Keras model and scaler.
- **XGBoost:** a notebook that trains an `XGBClassifier`, evaluates predictions, saves the model in JSON format, and demonstrates a risk-probability prediction using an example feature row.

**Current limitation:** these models are developed and demonstrated in notebooks. They are not exposed as backend API endpoints and are not connected to live sensors, the crack-detection notebook, or the dashboard. The LSTM `.h5` model and scaler `.pkl` are excluded by `.gitignore`.

### 5. `slope_detection_model/` — Slope analysis from DEM data

A terrain-analysis experiment that calculates slope from Digital Elevation Model (DEM) raster data.

- Uses Python with RichDEM, Rasterio, NumPy, and Matplotlib.
- Reads a DEM raster and optionally resamples it.
- Calculates slope in degrees using RichDEM.
- Converts slope values to percentage slope.
- Visualizes the outputs and saves slope rasters.
- Includes a notebook and a standalone Python script.

**Current limitation:** the notebook and script use environment-specific paths (including Kaggle input/working paths). These paths must be adapted to the local dataset location. The DEM datasets, raster files, and local virtual environment are excluded from this repository.

## Intended high-level workflow (not yet implemented)

The intended direction for a future integrated version is:

1. Collect or load site information, such as environmental readings, rainfall information, images, and DEM data.
2. Run the relevant analysis modules: crack detection, rainfall forecasting, and slope calculation.
3. Prepare the required feature values for the rockfall risk model.
4. Combine model outputs through a backend service and make the results available through a consistent API.
5. Display site and zone information, risk indicators, and alerts in the PitSense dashboard.

This describes the intended architecture; the current repository does not implement this end-to-end workflow.

## Repository structure

```text
PitSense/
├── .github/                    # GitHub configuration, if used
├── basic dashboard/            # HTML/CSS/JS dashboard and Express backend
├── crack_detection_yolov8/     # YOLO crack-detection notebook and related files
├── Forecasting/                # Prophet rainfall-forecasting notebooks and CSVs
├── Risk Score/                 # LSTM and XGBoost risk-modelling notebooks/data
├── slope_detection_model/      # DEM-based slope-analysis script and notebook
├── .gitignore
└── README.md
```

Large datasets, virtual environments, and selected trained model files are intentionally excluded through `.gitignore`. Therefore, the repository may not contain every input or generated artifact needed to reproduce each experiment. Keep local copies of the required datasets and model files in their expected locations, or obtain them from their original sources where permitted.

## Technology stack

| Area | Technologies found in the project |
|---|---|
| Dashboard frontend | HTML, CSS, JavaScript, Google Maps JavaScript API placeholder |
| Dashboard backend | Node.js, Express, CORS |
| Crack detection | Python, Ultralytics YOLO, PyTorch, Pillow (PIL) |
| Rainfall forecasting | Python, Prophet, Pandas, NumPy, Requests, Matplotlib, Plotly, scikit-learn |
| Risk modelling | Python, TensorFlow/Keras, LSTM, XGBoost, scikit-learn, Pandas, NumPy |
| Slope analysis | Python, RichDEM, Rasterio, NumPy, Matplotlib |
| Experimentation | Jupyter Notebook |

## Running the prototypes

The modules are independent. Their setup steps are separate, and running one module does not automatically start or connect the others.

### Dashboard

**Start the backend** from a terminal:

```bash
cd "basic dashboard/backend"
npm install
npm run dev
```

The backend listens at `http://localhost:3000`.

**Serve the frontend** in a second terminal:

```bash
cd "basic dashboard/frontend"
python -m http.server 5500
```

Then open `http://localhost:5500` in a browser. You can also use a local static-file development server such as the VS Code Live Server extension.

The Google Maps script contains a `YOUR_API_KEY` placeholder. Add a valid Google Maps JavaScript API key locally if you want the map integration to load. The JavaScript also contains an OpenWeatherMap key placeholder; when it is unchanged, the dashboard requests simulated weather data from the backend instead.

### Rainfall forecasting

From the repository root:

```bash
python -m venv .venv-forecasting
```

Activate the environment, then install the dependencies:

```bash
pip install -r "Forecasting/requirements.txt"
```

Open `Forecasting/Daily.ipynb` in Jupyter and run the cells in order. The data-retrieval section requires an internet connection to access the Open-Meteo archive. The notebook's saved outputs and paths may need updating for the local environment.

### Crack detection

Install the required packages in a suitable Python environment:

```bash
pip install ultralytics torch torchvision pillow
```

Open `crack_detection_yolov8/crack_detection.ipynb`. Before training or prediction, obtain the dataset, check its usage terms, and update the absolute dataset and image paths in both the notebook and `data.yaml` to match your local setup. The required YOLO checkpoint must also be available locally or downloaded by the Ultralytics workflow.

### Risk scoring

Install the main packages:

```bash
pip install tensorflow pandas numpy scikit-learn matplotlib seaborn xgboost joblib
```

Open the notebooks under `Risk Score/Notebook & Model/`. Update the CSV path in the notebooks if your repository is stored in a different location. The LSTM notebook trains and saves its model and scaler; the XGBoost notebook trains and saves its model separately.

### Slope analysis

Install the packages needed by the script and notebook in a compatible Python environment:

```bash
pip install richdem rasterio numpy matplotlib
```

Open `slope_detection_model/slope-from-dem-using-richdem.ipynb` or run `slope_detection_model/script.py` after updating the DEM input path and output paths for your machine. The corresponding DEM data is not included in the Git repository.

> These are indicative setup steps based on the files currently present. Dependency compatibility, dataset availability, and local file paths may require adjustments. No single command currently launches all five modules as one application.

## Configuration and data notes

- Do not commit API keys, database passwords, personal credentials, or other secrets. Use local configuration files and provide sanitized example configuration files when needed.
- The dashboard's `dbconfig.json` contains local database configuration values and is excluded by `.gitignore`. Do not publish real credentials.
- The dashboard currently uses coordinates `39.5230, -119.8160` in its map/weather JavaScript configuration, while the rainfall notebook uses `23.78, 86.43` for Jharia Coalfields. Confirm the intended mine-site location and make the coordinates consistent before any future integration.
- Some notebooks contain absolute Windows or Kaggle paths. Update them before running on another machine.
- Check the source and redistribution terms for each dataset and any third-party model weights before sharing them publicly.

## Limitations and safety notice

PitSense is an experimental project snapshot, not a validated mine-safety system. The current dashboard displays simulated values, and the separate models have not been connected into a tested operational pipeline. Model outputs and example data must not be treated as verified predictions or used as the sole basis for evacuation, mine operations, or other safety-critical decisions.

## Development status

The project is currently paused. This repository is preserved to document the dashboard prototype and the associated standalone ML/terrain-analysis experiments. No claim is made that the planned model-to-backend integration, real-time sensor connectivity, production database, automated reporting, or operational alerting has been completed.

## License

No project-level license is currently specified. Add a license only after confirming the rights and redistribution terms for the source code, datasets, model weights, and other included third-party materials.
