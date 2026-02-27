import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("games.db");
db.exec(`
  CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.post("/api/games", (req, res) => {
    try {
      const id = Math.random().toString(36).substring(2, 10);
      const { data } = req.body;
      const stmt = db.prepare("INSERT INTO games (id, data) VALUES (?, ?)");
      stmt.run(id, JSON.stringify(data));
      res.json({ id });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to save game" });
    }
  });

  app.get("/api/games/:id", (req, res) => {
    try {
      const { id } = req.params;
      const stmt = db.prepare("SELECT data FROM games WHERE id = ?");
      const row = stmt.get(id) as { data: string } | undefined;
      
      if (row) {
        res.json(JSON.parse(row.data));
      } else {
        res.status(404).json({ error: "Game not found" });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to load game" });
    }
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
