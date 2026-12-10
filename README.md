# Sweety – Blood Glucose Tracker

Sweety is a blood glucose tracking application that allows users to create an account, record their glucose readings, view their reading history, and generate daily and monthly reports.

## Tech Stack

**Frontend**
- React 19
- TypeScript
- Vite
- Tailwind CSS
- React Router

**Backend**
- Node.js
- Express 5
- PostgreSQL
- `pg` (node-postgres)
- bcrypt for password hashing

## Features

- User registration and login
- Record blood glucose readings
- Track readings across four daily time slots:
  - Morning (fasting)
  - After breakfast
  - After lunch
  - After dinner
- View each month's reading history
- Generate daily, month-to-date, and monthly reports
- Password hashing using bcrypt
- Input validation for glucose readings

## Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (with npm)
- [PostgreSQL](https://www.postgresql.org/)
- Git

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Aman67if/Sweety.git
cd Sweety
```

### 2. Install dependencies

```bash
npm install
```

## Database Setup

Sweety uses PostgreSQL as its database. The repository includes a seed script that automatically initializes the database structure and populates it with a temporary demo user and sample glucose readings.

### 1. Configure environment variables

Create a `.env` file in the project root directory.

Use `.env.example` as a reference.

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=sweety_db
DB_PASSWORD=your_postgresql_password
DB_PORT=5432
PORT=3000
```

Replace the values with your local PostgreSQL credentials.

### 2. Run the seed script

Execute the following command from the project root directory:

```bash
node src/config/seed.js
```

The seed script will initialize the database structure and insert the temporary user and sample readings.

No manual database or table creation is required.

## Running the Application

The application has two separate processes: the Express backend and the Vite frontend.

### 1. Start the Backend Server

Open a terminal in the project root:

```bash
node server.js
```

The server will start at:

```text
http://localhost:3000
```

Keep this terminal running.

### 2. Start the Frontend Client

Open another terminal in the project root:

```bash
npm run dev
```

Vite will provide a local development URL, normally:

```text
http://localhost:5173
```

Open the URL in your browser to access Sweety.

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `node src/config/seed.js` | Initialize the database and insert demo data |
| `node server.js` | Start the Express backend |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the frontend |

## Notes

- **Database:** The provided seed script handles database initialization and populates temporary demo data. PostgreSQL must be installed, running, and configured through the `.env` file.
- **Demo data:** A temporary user and sample glucose readings are included for exploring the application's functionality.
- **Responsive design:** The current UI is primarily designed for desktop screens and is not fully responsive.

### Improvements With More Time

- **Responsive UI:** Improve layouts for mobile phones, tablets, and different screen sizes.
- **Authentication:** Introduce proper session or token-based authentication and protected routes.
- **Validation:** Strengthen frontend and backend validation and error handling.
- **Database:** Introduce database migrations and improve query optimization.
- **Code structure:** Further separate backend routes, controllers, and business logic for maintainability.

---

**Repository:** [Aman67if/Sweety](https://github.com/Aman67if/Sweety)