CREATE TABLE IF NOT EXISTS view_relationship (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_view_name VARCHAR(255),
    child_view_name VARCHAR(255)
);