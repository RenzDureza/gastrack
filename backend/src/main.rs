use axum::{self, Router, routing::get};
use dotenvy::dotenv;
use tokio::{self, net::TcpListener};

#[tokio::main]
async fn main() -> Result<(), std::io::Error> {
    dotenv().ok();
    let listener = TcpListener::bind("0.0.0.0:8080").await?;
    let router = Router::new().route("/health", get(check_health));
    println!("Listening on {}", "0.0.0.0:8080");

    axum::serve(listener, router).await?;

    Ok(())
}

async fn check_health() -> String {
    return String::from("Hellow");
}
