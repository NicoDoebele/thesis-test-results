# Thesis Data Analysis

Analysis of vehicle location tracking data for thesis research.

## Project Structure

```
clean-data/          Data cleaning pipeline (DynamoDB CSV -> structured JSON)
analytics/
  analysis.ipynb     Jupyter notebook with statistical analysis
  output/            Pre-executed notebook with all outputs
  dashboard/         Next.js interactive dashboard (Leaflet maps + Recharts)
  data/              Cleaned dataset (clean_results.json)
```

## Prerequisites

- Python 3.11+
- [uv](https://docs.astral.sh/uv/) (Python package manager)
- Node.js 20+ and pnpm

## Getting Started

### 1. Prepare data

The cleaned dataset is already available at `analytics/data/clean_results.json`. To re-generate it from raw CSV exports:

```bash
cd clean-data
uv sync
uv run main.py
```

This reads `results.csv` (DynamoDB export) and outputs `clean_results.json` with unmarshalled types and structured fields.

To use new data, replace `clean-data/results.csv` with a fresh DynamoDB export, run the cleaning script, then copy the output:

```bash
cp clean-data/clean_results.json analytics/data/clean_results.json
```

### 2. Run the notebook

```bash
cd analytics
uv sync
uv run jupyter notebook analysis.ipynb
```

The notebook is located at `analytics/analysis.ipynb`. A pre-executed version with all outputs is available at `analytics/output/analysis_executed.ipynb`.

### 3. Start the dashboard

```bash
cd analytics/dashboard
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.
