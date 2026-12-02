const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
});

const connectDB = async () => {
    try {
        await pool.query("SELECT NOW()");
        console.log("PostgreSQL connected");
        await createTables();
    }
    catch (error) {
        console.error("PostgreSQL connectino failed: ", error.message);
        process.exit(1);
    }
};

const createTables = async () => {
    await pool.query(`
            CREATE TABLE IF NOT EXIST riders (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                phone VARCHAR(15) UNIQUE NOT NULL,
                vehicle_type VARCHAR(50) NOT NULL,
                vehicle_number VARCHAR(20) UNIQUE NOT NULL,
                is_available BOOLEAN DEFAULT TRUE,
                current_order_id INTEGER,
                latitude DOUBLE PRECISION,
                longitude DOUBLE PRECISION,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
    `);
    
    await pool.query(`
    CREATE TABLE IF NOT EXISTS deliveries (
      id SERIAL PRIMARY KEY,

      order_id INTEGER UNIQUE NOT NULL,

      rider_id INTEGER
        REFERENCES riders(id),

      delivery_status VARCHAR(30)
        DEFAULT 'ASSIGNED',

      pickup_address TEXT NOT NULL,

      delivery_address TEXT NOT NULL,

      assigned_at TIMESTAMP
        DEFAULT CURRENT_TIMESTAMP,

      delivered_at TIMESTAMP
    );
  `);

    console.log("PostgreSQL tables ready");
};

module.exports = {
  pool,
  connectDB
};