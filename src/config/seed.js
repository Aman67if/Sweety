import { Client } from "pg";
import dotenv from "dotenv";
dotenv.config();

const configDB = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
};

const DBName = process.env.DB_NAME;

async function seed() {
  const pool = new Client({ ...configDB, database: "postgres" });

  try {
    await pool.connect();
    console.log("Connected to database");

    const CheckDBExists = await pool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [DBName],
    );

    if (CheckDBExists.rows.length === 0) {
      await pool.query(`CREATE DATABASE ${DBName}`);
      console.log(`Database ${DBName} created successfully`);
    } else {
      console.log(`Database ${DBName} already exists`);
    }
  } catch (error) {
    console.error("Error connecting to database:", error);
    return;
  }

  const MyDb = new Client({ ...configDB, database: DBName });

  try {
    await MyDb.connect();
    console.log(`Connected to ${DBName}`);
    const createTable = `
      CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await MyDb.query(createTable);
    console.log(`Tables created successfully`);
  } catch (error) {
    console.error("Error connecting to database:", error);
  } finally {
    await MyDb.end();
    await pool.end();
    console.log("Database connection closed");
  }
}

seed();
