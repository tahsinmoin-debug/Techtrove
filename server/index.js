import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./db.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", async (_req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS ok");
    res.json({ ok: rows[0].ok === 1 });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// Latest listings (matches the NEW minimal schema)
app.get("/api/listings", async (_req, res) => {
  try {
    const sql = `
      SELECT
        l.listing_id,
        l.title,
        l.price,
        l.item_condition,
        l.created_at,
        c.category_id,
        c.name AS category_name,
        b.brand_id,
        b.name AS brand_name,
        (SELECT li.image_url
           FROM listing_images li
          WHERE li.listing_id = l.listing_id
          ORDER BY li.sort_order ASC, li.image_id ASC
          LIMIT 1) AS image
      FROM listings l
      LEFT JOIN categories c ON c.category_id = l.category_id
      LEFT JOIN brands b ON b.brand_id = l.brand_id
      WHERE l.status = 'Live'
      ORDER BY l.created_at DESC
      LIMIT 20;
    `;
    const [rows] = await pool.query(sql);
    res.json({ data: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Simple search (optional)
app.get("/api/search", async (req, res) => {
  try {
    const { q = "" } = req.query;
    const [rows] = await pool.query(
      `
      SELECT
        l.listing_id, l.title, l.price, l.item_condition, l.created_at,
        c.name AS category_name, b.name AS brand_name,
        (SELECT li.image_url FROM listing_images li
          WHERE li.listing_id = l.listing_id
          ORDER BY li.sort_order ASC, li.image_id ASC LIMIT 1) AS image
      FROM listings l
      LEFT JOIN categories c ON c.category_id = l.category_id
      LEFT JOIN brands b ON b.brand_id = l.brand_id
      WHERE l.status='Live' AND (l.title LIKE ? OR l.description LIKE ?)
      ORDER BY l.created_at DESC
      LIMIT 50;
      `,
      [`%${q}%`, `%${q}%`]
    );
    res.json({ data: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const port = Number(process.env.PORT || 5174);
app.listen(port, () => console.log(`API running at http://localhost:${port}`));
