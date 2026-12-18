# Gastrack

Gastrack is a fuel price tracker for comparing station prices and exploring price history in Philippine cities. I built this to improve my backend development and to learn the Rust language.

> **Work in progress:** the site currently displays generated sample stations, prices, and history. These are not verified pump prices or official Department of Energy (DOE) data.

## Current features

- Dashboard with cheapest-price summaries and a sortable station price table.
- City selection and fuel-type controls.
- Selectable station markers on a schematic SVG overview—not a geographic basemap.
- Sample price-history chart and table with 30-day, 90-day, and one-year views.
- Shared loading, error, and empty-state components.

## Tech Stack

| Layer     | Tools                               |
| --------- | ----------------------------------- |
| Interface | React, Vite, React Router, CSS, SVG |
| API       | Rust, Axum, Tokio, Serde            |
| Database  | PostgreSQL, PostGIS, SQLx           |

## Run the frontend

### Dependencies

- Node.js 24 LTS and npm.

After cloning the repository:

```sh
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

### Try the demo

1. Choose a city on the dashboard.
2. Compare the cheapest-price cards and sort the station table.
3. Select a fuel type and a station marker.
4. Open **History** and change the fuel type and date range.

All displayed records in this flow are generated examples, even when they use real brand or city names.

## Run the backend

### Dependencies

- A current stable Rust toolchain with Cargo and Rust 2024 edition support.
- A running PostgreSQL server with PostGIS installed.
- The PostgreSQL `psql` client.

### 1. Prepare a local database

Using a PostgreSQL administrator connection, create a development role and database. Replace the example password before running:

```sql
CREATE ROLE gastrack_dev WITH LOGIN PASSWORD 'replace-with-local-password';
CREATE DATABASE gastrack OWNER gastrack_dev;
```

Then connect to the `gastrack` database as an administrator and enable PostGIS:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

From the repository root, initialize the tables using the development role:

```sh
psql -h localhost -U gastrack_dev -d gastrack -v ON_ERROR_STOP=1 -f backend/src/temp_db.sql
```

The SQL file is a development scratch file containing table definitions and example queries, not a versioned migration. Run it only against a fresh database: it does not safely recreate existing tables or insert sample records.

### 2. Configure the connection

Create `backend/.env` with your local connection details:

```dotenv
DATABASE_URL=postgres://gastrack_dev:replace-with-local-password@localhost:5432/gastrack
```

Use the same password as the database role. URL-encode special characters in credentials if necessary. `.env` files are ignored by Git; do not commit real credentials.

### 3. Start the API

From the repository root, in a separate terminal:

```sh
cd backend
cargo run
```

The server listens on port `8080`. A valid database connection is required at startup, including for the health route.

### Available routes

| Method | Route                     | Purpose                                                             |
| ------ | ------------------------- | ------------------------------------------------------------------- |
| GET    | `/health`                 | Basic server response                                               |
| GET    | `/db_check`               | Development check that counts latest station/fuel reports           |
| GET    | `/fuel_types`             | List fuel types                                                     |
| GET    | `/stations/{city}`        | List station details and coordinates for an exact city name         |
| GET    | `/history/{city}?days=90` | Daily city-average prices by fuel; `days` must be between 1 and 365 |

For example:

```sh
curl http://localhost:8080/fuel_types
curl 'http://localhost:8080/history/Caloocan?days=90'
```

## Limitations and later work

This is not a live-price service and should not be used to make purchasing decisions. Database setup is currently manual, and the API is intended for local development rather than public deployment.

After the integrated prototype, the planned roadmap continues with a Python DOE importer, a MapLibre map and station-specific history, and community reporting with moderation. These features are not implemented yet. Any future DOE data will need clear attribution, publication dates, and labels distinguishing regional reference values from individual station prices.
