import { Client } from "pg";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
dotenv.config();

const configDB = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
};

const DBName = process.env.DB_NAME;

const now = new Date();
const end = new Date(
  Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
);

const start = new Date(
  Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 1, 1),
);

const slots = ["morning", "after_breakfast", "after_lunch", "after_dinner"];

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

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

    const createUsers = `
      CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    const createReadings = `
      CREATE TABLE IF NOT EXISTS readings(
        id SERIAL PRIMARY KEY,
        user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        reading_date DATE NOT NULL,
        slot VARCHAR(20) NOT NULL CHECK (slot IN ('morning', 'after_breakfast', 'after_lunch', 'after_dinner')),
        value INT NOT NULL CHECK (value BETWEEN 40 AND 600),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (user_id, reading_date, slot)
      )
    `;

    await MyDb.query(createUsers);
    await MyDb.query(createReadings);
    console.log("Tables created successfully");

    const hashedPassword = await bcrypt.hash("temp123", 10);

    await MyDb.query(
      `INSERT INTO users (name, email, password)
       VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password`,
      ["Temp User", "temp@example.com", hashedPassword],
    );

    const userRes = await MyDb.query("SELECT id FROM users WHERE email = $1", [
      "temp@example.com",
    ]);
    const userId = userRes.rows[0].id;

    await MyDb.query("DELETE FROM readings WHERE user_id = $1", [userId]);

    let count = 0;
    for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
      const dateStr = d.toISOString().slice(0, 10);

      for (const slot of slots) {
        if (Math.random() < 0.2) continue;

        const value =
          slot === "morning" ? randomBetween(80, 125) : randomBetween(110, 190);

        await MyDb.query(
          `INSERT INTO readings (user_id, reading_date, slot, value)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT DO NOTHING`,
          [userId, dateStr, slot, value],
        );
        count++;
      }
    }

    console.log(`Temp user created (temp@example.com / temp123, id ${userId})`);
    console.log(`${count} readings added`);
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await MyDb.end();
    await pool.end();
    console.log("Database connection closed");
  }
}

seed();
