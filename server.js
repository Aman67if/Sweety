import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";
import pool from "./src/config/db.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const SLOT_LABELS = {
  morning: "Morning (fasting)",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner",
};

app.post("/api/auth/login", async function (req, res) {
  const { email, password } = req.body;
  try {
    const user = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);
    if (user.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const validPassword = await bcrypt.compare(password, user.rows[0].password);
    // const validPassword = password == user.rows[0].password;

    if (!validPassword) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const u = user.rows[0];
    res.status(200).json({ id: u.id, name: u.name, email: u.email });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/auth/register", async function (req, res) {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const UserAlreadyExists = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email],
    );
    if (UserAlreadyExists.rows.length > 0) {
      return res.status(409).json({ message: "Email Already Exists" });
    }

    const result = await pool.query(
      "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name, email, hashedPassword],
    );
    const user = result.rows[0];
    res.status(201).json({ id: user.id, name: user.name, email: user.email });
  } catch (error) {
    console.error("Error logging in:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.post("/api/readings", async function (req, res) {
  const { userId, value, slot, date } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  if (value === undefined || value === null || value === "") {
    return res.status(400).json({ message: "Please enter a glucose value." });
  }

  const num = Number(value);
  if (!Number.isInteger(num) || num < 40 || num > 600) {
    return res
      .status(400)
      .json({ message: "Value must be between 40 and 600 mg/dl." });
  }

  if (!SLOT_LABELS[slot]) {
    return res
      .status(400)
      .json({ message: "Please select a valid time slot." });
  }

  const today = new Date().toLocaleDateString("en-CA");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ message: "Please select a valid date." });
  }
  if (date > today) {
    return res.status(400).json({ message: "Date cannot be in the future." });
  }

  try {
    const countResult = await pool.query(
      "SELECT COUNT(*) FROM readings WHERE user_id = $1 AND reading_date = $2",
      [userId, date],
    );
    if (Number(countResult.rows[0].count) >= 4) {
      return res
        .status(400)
        .json({ message: "You can add only 4 readings per day." });
    }

    const slotResult = await pool.query(
      "SELECT id FROM readings WHERE user_id = $1 AND reading_date = $2 AND slot = $3",
      [userId, date, slot],
    );
    if (slotResult.rows.length > 0) {
      return res.status(409).json({
        message: `You already have an ${SLOT_LABELS[slot]} reading for this date.`,
      });
    }

    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, slot, value)
             VALUES ($1, $2, $3, $4)
             RETURNING id, slot, value, to_char(reading_date, 'YYYY-MM-DD') AS date`,
      [userId, date, slot, num],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error adding reading:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/api/readings", async function (req, res) {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  let page = parseInt(req.query.page) || 1;
  let limit = parseInt(req.query.limit) || 20;

  if (page < 1) page = 1;
  if (limit < 1) limit = 20;
  if (limit > 100) limit = 100;

  const offset = (page - 1) * limit;

  try {
    const countResult = await pool.query(
      "SELECT COUNT(*) FROM readings WHERE user_id = $1",
      [userId],
    );
    const total = Number(countResult.rows[0].count);
    const totalPages = Math.ceil(total / limit);

    const result = await pool.query(
      `SELECT id, slot, value, to_char(reading_date, 'YYYY-MM-DD') AS date
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC,
                CASE slot
                    WHEN 'morning' THEN 1
                    WHEN 'after_breakfast' THEN 2
                    WHEN 'after_lunch' THEN 3
                    WHEN 'after_dinner' THEN 4
                END
             LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    );

    res.status(200).json({
      readings: result.rows,
      page,
      limit,
      total,
      totalPages,
    });
  } catch (error) {
    console.error("Error getting readings:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// helper function turning a Date into "YYYY-MM-DD"
function formatDate(d) {
  return d.toISOString().slice(0, 10);
}


app.get("/api/reports", async function (req, res) {
  const { page, date, userId } = req.query;

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  if (!["daily", "month-to-date", "monthly"].includes(page)) {
    return res
      .status(400)
      .json({ message: "page must be daily, month-to-date or monthly" });
  }

  if (
    !date ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    isNaN(new Date(date).getTime())
  ) {
    return res
      .status(400)
      .json({ message: "date must be in YYYY-MM-DD format" });
  }

  const [year, month] = date.split("-").map(Number);

  let startDate;
  let endDate;

  if (page === "daily") {
    startDate = date;
    endDate = date;
  } else if (page === "month-to-date") {
    startDate = formatDate(new Date(Date.UTC(year, month - 1, 1)));
    endDate = date;
  } else {
    // whole previous month (day 0 of this month = last day of previous month)
    startDate = formatDate(new Date(Date.UTC(year, month - 2, 1)));
    endDate = formatDate(new Date(Date.UTC(year, month - 1, 0)));
  }

  try {
    const stats = await pool.query(
      `SELECT MAX(value) AS highest,
              MIN(value) AS lowest,
              ROUND(AVG(value), 1) AS average,
              COUNT(*) AS total
       FROM readings
       WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3`,
      [userId, startDate, endDate],
    );

    const row = stats.rows[0];
    const total = Number(row.total);

    // no readings, the frontend shows the empty state
    if (total === 0) {
      return res.status(200).json({
        page,
        startDate,
        endDate,
        total: 0,
        highest: null,
        lowest: null,
        average: null,
        readings: [],
      });
    }

    const report = {
      page,
      startDate,
      endDate,
      total,
      highest: Number(row.highest),
      lowest: Number(row.lowest),
      average: Number(row.average),
      readings: [],
    };

    // daily report also lists the readings with their slots
    if (page === "daily") {
      const list = await pool.query(
        `SELECT id, slot, value, to_char(reading_date, 'YYYY-MM-DD') AS date
         FROM readings
         WHERE user_id = $1 AND reading_date = $2
         ORDER BY CASE slot
            WHEN 'morning' THEN 1
            WHEN 'after_breakfast' THEN 2
            WHEN 'after_lunch' THEN 3
            WHEN 'after_dinner' THEN 4
         END`,
        [userId, date],
      );
      report.readings = list.rows;
    }

    res.status(200).json(report);
  } catch (error) {
    console.error("Error getting report:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
