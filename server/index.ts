import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import Stripe from "stripe";
import { pool } from "./db";

const app = express();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2025-07-30.basil",
});
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET as string;

// --- Stripe webhook (must be before app.use(express.json())) ---
app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"] as string;

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err?.message);
      return res.status(400).send(`Webhook Error: ${err?.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;

      const sessionId = s.id;
      const email = s.customer_details?.email ?? null;
      const name = s.customer_details?.name ?? null;
      const amount = s.amount_total ?? null;  // integer cents
      const currency = s.currency ?? null;

      try {
        await pool.query(
          `
          insert into orders (stripe_session_id, email, buyer_name, total_cents, currency, status)
          values ($1, $2, $3, $4, $5, 'paid')
          on conflict (stripe_session_id) do update
            set status = 'paid',
                email = excluded.email,
                buyer_name = excluded.buyer_name,
                total_cents = excluded.total_cents,
                currency = excluded.currency,
                updated_at = now()
          `,
          [sessionId, email, name, amount, currency]
        );
        console.log("✅ Upserted order for session", sessionId);
      } catch (dbErr) {
        console.error("❌ DB upsert failed:", dbErr);
        // still ack so Stripe doesn't retry forever
      }
    }

    res.json({ received: true });
  }
);
// --- end Stripe webhook ---

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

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
      const result = await pool.query("SELECT NOW()");
      res.json({ time: result.rows[0].now });
    } catch (err) {
      console.error("Database test failed:", err);
      res.status(500).json({ error: "Database connection failed" });
    }
  });
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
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

