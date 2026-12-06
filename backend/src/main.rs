use axum::{self, Router, routing::get};
use tokio::{self, net::TcpListener};

#[tokio::main]
async fn main() -> Result<(), std::io::Error> {
    let listener = TcpListener::bind("0.0.0.0:8080").await?;
    let router = Router::new().route("/health", get(check_health));
    axum::serve(listener, router).await?;
    println!("Listening on {}", "0.0.0.0:8080");

    Ok(())
}

async fn check_health() -> String {
    return String::from("Hellow");
}
