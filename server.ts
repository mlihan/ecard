import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("ecards.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id TEXT NOT NULL,
    student_name TEXT NOT NULL,
    message TEXT NOT NULL,
    image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Routes
  app.get("/api/messages/:teacherId", (req, res) => {
    try {
      const { teacherId } = req.params;
      const messages = db.prepare("SELECT * FROM messages WHERE teacher_id = ? ORDER BY created_at DESC").all(teacherId);
      res.json(messages);
    } catch (err) {
      console.error("Database error (GET):", err);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/messages", (req, res) => {
    try {
      const { teacher_id, student_name, message, image_url } = req.body;
      if (!teacher_id || !student_name || !message) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      const info = db.prepare("INSERT INTO messages (teacher_id, student_name, message, image_url) VALUES (?, ?, ?, ?)").run(teacher_id, student_name, message, image_url);
      res.json({ id: info.lastInsertRowid });
    } catch (err) {
      console.error("Database error (POST):", err);
      res.status(500).json({ error: "Failed to save message" });
    }
  });

  app.delete("/api/messages/:id", (req, res) => {
    try {
      const { id } = req.params;
      const info = db.prepare("DELETE FROM messages WHERE id = ?").run(id);
      if (info.changes > 0) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Message not found" });
      }
    } catch (err) {
      console.error("Database error (DELETE):", err);
      res.status(500).json({ error: "Failed to delete message" });
    }
  });

  // Catch-all for unknown API routes
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.url}` });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
