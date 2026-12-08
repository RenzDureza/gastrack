SELECT CURRENT_TIMESTAMP;

CREATE TABLE stations (
    station_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    brand VARCHAR(50) NOT NULL,
    address VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    coordinates geography(Point, 4326) NOT NULL
);

CREATE TABLE fuel_types (
    fuel_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE price_reports (
    report_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    station_reference BIGINT NOT NULL REFERENCES stations(station_id),
    fuel_reference BIGINT NOT NULL REFERENCES fuel_types(fuel_id),
    price DECIMAL(19, 4) NOT NULL CHECK (price > 0),
    report_time TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
    source VARCHAR(50) NOT NULL
);

CREATE TABLE official_price_updates (
    update_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    fuel_reference BIGINT NOT NULL REFERENCES fuel_types(fuel_id),
    area TEXT NOT NULL,
    DOE_price DECIMAL(19, 4) CHECK (DOE_price > 0),
    publication_date DATE NOT NULL
);
