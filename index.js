require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

// Database Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
  waitForConnections: true,
  connectionLimit: 10
});

// Test the connection immediately on start
pool.getConnection((err, conn) => {
  if (err) console.error("❌ DB Connection Failed:", err.message);
  else {
    console.log("✅ Database Connected Successfully!");
    conn.release();
  }
});

app.use(express.static('public'));

// GET LIKES
app.get('/get-likes', (req, res) => {
  pool.query('SELECT likes FROM counter WHERE id = 1', (err, results) => {
    if (err) {
      console.error("Error fetching likes:", err);
      return res.status(500).json({ likes: 0, error: err.message });
    }
    res.json({ likes: results[0]?.likes || 0 });
  });
});

// ADD LIKE
app.post('/add-like', (req, res) => {
  pool.query('UPDATE counter SET likes = likes + 1 WHERE id = 1', (err) => {
    if (err) {
      console.error("Error updating likes:", err);
      return res.status(500).send(err.message);
    }
    res.send("Success");
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`🚀 Server alive at http://localhost:${port}`);
});