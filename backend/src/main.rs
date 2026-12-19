mod db;
use std::env;

use axum::{
    self, Router,
    extract::{Path, Query, State},
    http::StatusCode,
    routing::get,
};
use dotenvy::dotenv;
use serde::{Deserialize, Serialize};
use sqlx::PgPool;
use tokio::{self, net::TcpListener};

#[derive(Deserialize, Debug)]
struct HistoryParams {
    days: u32,
}

#[derive(Serialize, Debug, sqlx::FromRow)]
struct HistoryPoints {
    date: String,
    fuel_id: i64,
    average_price: f64,
}

#[derive(Serialize, Debug, sqlx::FromRow)]
struct FuelPoints {
    fuel_id: i64,
    name: String,
}

#[derive(Serialize, Debug, sqlx::FromRow)]
struct StationPoints {
    station_id: i64,
    name: String,
    brand: String,
    address: String,
    city: String,
    lat: f64,
    lng: f64,
    fuel_id: i64,
    fuel_name: String,
    price: f64,
    report_time: String,
    source: String,
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    dotenv().ok();
    let db_url = env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    let pool = db::connect_db(&db_url).await?;

    let listener = TcpListener::bind("0.0.0.0:8080").await?;
    let router = Router::new()
        .route("/health", get(check_health))
        .route("/db_check", get(db_check))
        .route("/fuel_types", get(fuel_types))
        .route("/stations/{city}", get(stations))
        .route("/history/{city}", get(price_history_city))
        .route("/cities", get(cities))
        .with_state(pool);
    println!("Listening on {}", "0.0.0.0:8080");

    axum::serve(listener, router).await?;

    Ok(())
}

async fn check_health() -> String {
    return String::from("Hellow");
}

async fn db_check(State(pool): State<PgPool>) -> Result<String, (StatusCode, String)> {
    let rows = sqlx::query(
        r#"
        SELECT DISTINCT ON (price_reports.station_reference, price_reports.fuel_reference) stations.name AS station_name, fuel_types.name AS fuel_name, price_reports.price, report_time, source
        FROM price_reports
        INNER JOIN stations ON price_reports.station_reference = stations.station_id
        INNER JOIN fuel_types ON price_reports.fuel_reference = fuel_types.fuel_id
        ORDER BY price_reports.station_reference, price_reports.fuel_reference, report_time DESC, report_id DESC;
        "#
    ).fetch_all(&pool).await.map_err(|error| {
                (StatusCode::INTERNAL_SERVER_ERROR, error.to_string())
            })?;

    Ok(format!("Postgres replied: {}", rows.len()))
}

async fn fuel_types(
    State(pool): State<PgPool>,
) -> Result<axum::Json<Vec<FuelPoints>>, (StatusCode, String)> {
    let rows =
        sqlx::query_as::<_, FuelPoints>("SELECT fuel_id, name FROM fuel_types ORDER BY fuel_id;")
            .fetch_all(&pool)
            .await
            .map_err(|error| (StatusCode::INTERNAL_SERVER_ERROR, error.to_string()))?;

    Ok(axum::Json(rows))
}

async fn stations(
    State(pool): State<PgPool>,
    Path(city): Path<String>,
) -> Result<axum::Json<Vec<StationPoints>>, (StatusCode, String)> {
    let row = sqlx::query_as::<_, StationPoints>(
        "
        SELECT DISTINCT ON (
            price_reports.station_reference,
            price_reports.fuel_reference
        )
            stations.station_id,
            stations.name,
            stations.brand,
            stations.address,
            stations.city,
            ST_Y(stations.coordinates::geometry) AS lat,
            ST_X(stations.coordinates::geometry) AS lng,
            fuel_types.fuel_id,
            fuel_types.name AS fuel_name,
            price_reports.price::double precision AS price,
            price_reports.report_time::text AS report_time,
            price_reports.source
        FROM stations
        INNER JOIN price_reports
            ON price_reports.station_reference = stations.station_id
        INNER JOIN fuel_types
            ON price_reports.fuel_reference = fuel_types.fuel_id
        WHERE stations.city = $1
        ORDER BY
            price_reports.station_reference,
            price_reports.fuel_reference,
            price_reports.report_time DESC,
            price_reports.report_id DESC;
        ",
    )
    .bind(&city)
    .fetch_all(&pool)
    .await
    .map_err(|error| (StatusCode::INTERNAL_SERVER_ERROR, error.to_string()))?;

    Ok(axum::Json(row))
}

async fn price_history_city(
    State(pool): State<PgPool>,
    Path(city): Path<String>,
    Query(days): Query<HistoryParams>,
) -> Result<axum::Json<Vec<HistoryPoints>>, (StatusCode, String)> {
    if days.days < 1 || days.days > 365 {
        return Err((
            StatusCode::BAD_REQUEST,
            "days must be between 1 to 365".to_string(),
        ));
    }

    let row = sqlx::query_as::<_, HistoryPoints>(
        r#"
            WITH daily_reports AS (
                SELECT DISTINCT ON (price_reports.station_reference, price_reports.fuel_reference, report_date)
                    stations.name,
                    price_reports.fuel_reference,
                    price_reports.price,
                    price_reports.report_time,
                    (price_reports.report_time AT TIME ZONE 'Asia/Manila')::date AS report_date
                FROM price_reports
                INNER JOIN stations
                    ON price_reports.station_reference = stations.station_id
                WHERE stations.city = $1
                    AND price_reports.report_time >= CURRENT_TIMESTAMP - ($2::bigint * INTERVAL '1 day')
                ORDER BY
                    price_reports.station_reference,
                    price_reports.fuel_reference,
                    report_date,
                    price_reports.report_time DESC,
                    price_reports.report_id DESC
            )
            SELECT report_date::text AS date, fuel_reference AS fuel_id, AVG(price)::double precision AS average_price
            FROM daily_reports
            GROUP BY report_date, fuel_reference
            ORDER BY report_date, fuel_reference;
        "#)
    .bind(&city)
    .bind(i64::from(days.days))
    .fetch_all(&pool)
    .await
    .map_err(|error| (StatusCode::INTERNAL_SERVER_ERROR, error.to_string()))?;

    Ok(axum::Json(row))
}

async fn cities(
    State(pool): State<PgPool>,
) -> Result<axum::Json<Vec<String>>, (StatusCode, String)> {
    let row = sqlx::query_scalar("SELECT DISTINCT city FROM stations ORDER BY city;")
        .fetch_all(&pool)
        .await
        .map_err(|error| (StatusCode::INTERNAL_SERVER_ERROR, error.to_string()))?;

    Ok(axum::Json(row))
}
