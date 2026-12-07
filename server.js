import express from 'express';
import cors from 'cors';
import pool from './src/config/db.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post('/api/auth/login', async function (req, res) {
    const {email, password} = req.body;
    try {
        const user = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (user.rows.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        // const validPassword = await bcrypt.compare(password, user.rows[0].password);
        const validPassword = password == user.rows[0].password;

        if (!validPassword) {
            return res.status(401).json({ message: "Invalid credentials" });
        }
        res.status(200).json(user.rows[0]);
    } catch (error) {
        console.error("Error logging in:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

app.post('/api/auth/register', async function (req, res) {
    const {name, email, password} = req.body;
    try {
        const UserAlreadyExists = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
        if (UserAlreadyExists.rows.length > 0) {
            return res.status(409).json({ message: "Email Already Exists" });
        }

        const result = await pool.query("INSERT INTO users (name, email, password) VALUES ($1, $2, $3)", [name, email, password]);
        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error("Error logging in:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});