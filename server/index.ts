import express, { type Request, Response, NextFunction } from "express";
import { sql } from "drizzle-orm";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();

// CRITICAL: Body parsing middleware must be AFTER webhook registration
// Webhooks need raw body for signature verification

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);
  
  // Test DB connection route  
  app.get("/test-db", async (req, res) => {
    try {
      // Use Drizzle ORM instead of direct pool access for consistency
      const { db } = await import("./db");
      const result = await db.execute(sql`SELECT NOW() as current_time`);
      res.json({ time: result.rows[0].current_time });
    } catch (err) {
      console.error("Database test failed:", err);
      res.status(500).json({ error: "Database connection failed" });
    }
  });
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    
    console.error("Express error handler:", {
      error: err.message,
      stack: err.stack,
      status,
    });
    
    // Send response if not already sent
    if (!res.headersSent) {
      res.status(status).json({ message });
    }
    
    // DO NOT throw err - this would crash the server process
    // Just log the error and continue serving other requests
  });

  // Dev server / static files
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Listen
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen(
    {
      port,
      host: "0.0.0.0",
      reusePort: true,
    },
    () => {
      log(`serving on port ${port}`);
    }
  );
  })();

