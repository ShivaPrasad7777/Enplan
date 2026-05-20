CREATE TABLE IF NOT EXISTS package_tracking (
    id SERIAL PRIMARY KEY,
    package_id VARCHAR(64),
    package_name VARCHAR(128),
    view_id VARCHAR(128),
    table_id VARCHAR(128),
    input_data TEXT,
    deleted BOOLEAN DEFAULT FALSE
)