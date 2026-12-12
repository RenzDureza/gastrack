mod db;
use std::env;

use axum::{
    self, Router,
    extract::{Path, State},
    http::StatusCode,
    routing::get,
};
use dotenvy::dotenv;
use sqlx::PgPool;
use tokio::{self, net::TcpListener};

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
) -> Result<axum::Json<Vec<String>>, (StatusCode, String)> {
    let rows = sqlx::query_scalar::<_, String>("SELECT name FROM fuel_types;")
        .fetch_all(&pool)
        .await
        .map_err(|error| (StatusCode::INTERNAL_SERVER_ERROR, error.to_string()))?;

    Ok(axum::Json(rows))
}

async fn stations(
    State(pool): State<PgPool>,
    Path(city): Path<String>,
) -> Result<axum::Json<Vec<String>>, (StatusCode, String)> {
    let row =
        sqlx::query_scalar::<_, String>("SELECT name FROM stations WHERE city = $1 ORDER BY name")
            .bind(&city)
            .fetch_all(&pool)
            .await
            .map_err(|error| (StatusCode::INTERNAL_SERVER_ERROR, error.to_string()))?;

    Ok(axum::Json(row))
}
