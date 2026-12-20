-- migrate:up
CREATE TABLE client (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE client_details (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    client_id BIGINT UNIQUE NOT NULL,
    address TEXT,
    date_of_birth DATE,
    company VARCHAR(100),

    FOREIGN KEY (client_id)
        REFERENCES client(id)
        ON DELETE CASCADE
);

-- migrate:down

DROP TABLE client_details;
DROP TABLE client;
