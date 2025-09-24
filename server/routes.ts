import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { insertOrderSchema } from "@shared/schema";
import { ObjectStorageService } from "./objectStorage";

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;

// WEBHOOK IDEMPOTENCY - store processed webhook IDs
// In production, use Redis or database instead of in-memory Set
const processedWebhooks = new Set<string>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Validate required environment variables at startup
  if (!process.env.STRIPE_SECRET_KEY) {
    console.error("FATAL: Missing STRIPE_SECRET_KEY environment variable");
    process.exit(1);
  }
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    console.error("FATAL: Missing STRIPE_WEBHOOK_SECRET environment variable");
    process.exit(1);
  }

  // CRITICAL: Stripe webhook MUST be registered BEFORE express.json() middleware
  // This requires raw body for signature verification
  app.post("/api/stripe/webhook", 
    express.raw({ type: "application/json" }),
    async (req, res) => {
      try {
        if (!stripe) {
          console.error("Stripe not configured - missing STRIPE_SECRET_KEY");
          return res.status(500).json({ message: "Payment processing not configured" });
        }

        const sig = req.headers['stripe-signature'];
        if (!sig) {
          console.error("Missing Stripe signature header");
          return res.status(400).json({ message: "Missing stripe signature" });
        }

        const event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET || ''
        );

        console.log(`Processing Stripe webhook: ${event.type} (ID: ${event.id})`);

        // Check webhook idempotency
        if (processedWebhooks.has(event.id)) {
          console.log(`Webhook ${event.id} already processed, skipping`);
          return res.status(200).json({ received: true, status: 'already_processed' });
        }

        if (event.type === 'checkout.session.completed') {
          const session = event.data.object as Stripe.Checkout.Session;
          const { customerName, customerEmail, theme, message, genre, language, photoUrls } = session.metadata || {};
          
          if (customerName && customerEmail && photoUrls) {
            try {
              // Check if order already exists for this session (idempotency)
              const existingOrder = await storage.getOrderByStripeSession(session.id);
              if (existingOrder) {
                console.log(`Order already exists for session ${session.id}, skipping creation`);
                return res.status(200).json({ received: true, status: 'order_already_exists' });
              }
              
              // Create order from checkout session
              const order = await storage.createOrder({
                customerName,
                customerEmail,
                theme: theme || '',
                message: message || '',
                genre: genre || '',
                language: language || '',
                photoUrls: photoUrls.split(','),
                amount: session.amount_total || 9999,
                status: 'payment_confirmed',
                stripeSessionId: session.id // Store for idempotency
              });
              
              console.log(`Order created from checkout session: ${order.id}`);
              
              // 🚀 TRIGGER AUTOMATED PROCESSING
              // Import and start the order processing pipeline
              const { orderProcessor } = await import('./orderProcessor');
              
              // Process the order asynchronously (don't block webhook response)
              setImmediate(async () => {
                try {
                  await orderProcessor.processOrder(order.id);
                } catch (processingError) {
                  console.error(`Failed to process order ${order.id}:`, processingError);
                  // Could implement retry logic or notification system here
                }
              });
              
            } catch (orderError) {
              console.error("Error creating order:", orderError);
              // Don't mark as processed on order creation failure
              return res.status(500).json({ 
                message: "Failed to create order", 
                error: orderError instanceof Error ? orderError.message : "Unknown error" 
              });
            }
          } else {
            console.warn('Incomplete session metadata:', session.metadata);
          }
        }

        // Mark webhook as successfully processed
        processedWebhooks.add(event.id);
        res.status(200).json({ received: true, processed: true });
        
      } catch (error: any) {
        if (error.type === 'StripeSignatureVerificationError') {
          console.error("Webhook signature verification failed:", error.message);
          return res.status(400).json({ message: "Invalid signature" });
        }
        
        console.error("Webhook processing error:", error.message);
        // Return 500 to indicate webhook should be retried by Stripe
        res.status(500).json({ 
          message: "Webhook processing failed", 
          error: error.message 
        });
      }
    }
  );

  // Create Express Router for all other API routes with body parsing
  const apiRouter = express.Router();
  apiRouter.use(express.json());
  apiRouter.use(express.urlencoded({ extended: false }));

  // Get upload URL for file uploads
  apiRouter.post("/upload-url", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error: any) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Error getting upload URL: " + error.message });
    }
  });

  // Create a new order
  apiRouter.post("/orders", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedData);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ message: "Invalid order data: " + error.message });
    }
  });

  // Get order by ID
  apiRouter.get("/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching order: " + error.message });
    }
  });

  // Get orders by email
  apiRouter.get("/orders/by-email/:email", async (req, res) => {
    try {
      const orders = await storage.getOrderByEmail(req.params.email);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching orders: " + error.message });
    }
  });

  // Admin endpoint to get all orders (SECURED)
  apiRouter.get("/admin/orders", async (req, res) => {
    // Basic admin authentication check
    const adminKey = req.headers['x-admin-key'];
    if (!adminKey || adminKey !== process.env.ADMIN_SECRET_KEY) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching all orders: " + error.message });
    }
  });

  // Serve uploaded images from cloud storage
  apiRouter.get("/images/*", async (req, res) => {
    try {
      const imagePath = (req.params as any)[0]; // Get the path after /api/images/
      const objectStorageService = new ObjectStorageService();
      
      // Parse the path to get bucket and object name
      const fullPath = `/${imagePath}`;
      const pathParts = fullPath.split("/");
      if (pathParts.length < 3) {
        return res.status(400).json({ message: "Invalid image path" });
      }

      const bucketName = pathParts[1];
      const objectName = pathParts.slice(2).join("/");
      
      // Get the file from cloud storage
      const { objectStorageClient } = await import("./objectStorage");
      const bucket = objectStorageClient.bucket(bucketName);
      const file = bucket.file(objectName);

      // Check if file exists
      const [exists] = await file.exists() as [boolean];
      if (!exists) {
        return res.status(404).json({ message: "Image not found" });
      }

      // Stream the file directly
      await objectStorageService.downloadObject(file, res);
    } catch (error: any) {
      console.error("Error serving image:", error);
      res.status(500).json({ message: "Error serving image: " + error.message });
    }
  });

  // Create Stripe checkout session
  apiRouter.post("/checkout/session", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ message: "Payment processing not configured. Please provide Stripe API keys." });
      }

      const { customerName, customerEmail, theme, message, genre, language, photoUrls } = req.body;
      
      if (!customerName || !customerEmail || !photoUrls) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // SERVER-CONTROLLED PRICING - prevents price tampering
      const COLLAGETUNE_PRICE = 9999; // $99.99 in cents
      const amount = COLLAGETUNE_PRICE;

      // Use trusted BASE_URL to prevent open redirect vulnerabilities  
      let baseUrl: string;
      if (process.env.BASE_URL) {
        baseUrl = process.env.BASE_URL;
      } else if (process.env.NODE_ENV === 'development') {
        // Allow fallback in development only
        baseUrl = `https://${req.get('host')}`;
        console.warn("DEVELOPMENT: Using Host header for BASE_URL. Set BASE_URL env var for production.");
      } else {
        console.error("PRODUCTION ERROR: BASE_URL required to prevent open redirect attacks");
        return res.status(500).json({ message: "Server configuration error: BASE_URL required" });
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Personalized Song Creation',
                description: 'Custom song with video montage from your photos',
              },
              unit_amount: amount, // Amount in cents
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/cancel`,
        customer_email: customerEmail,
        metadata: {
          customerName,
          customerEmail,
          theme: theme || '',
          message: message || '',
          genre: genre || '',
          language: language || '',
          photoUrls: photoUrls.join(','),
        },
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error('Stripe checkout session error:', error);
      res.status(500).json({ message: "Error creating checkout session: " + error.message });
    }
  });

  // Payment Intent endpoint removed - using Stripe Checkout Sessions only

  // Old webhook endpoint removed - now handled at top of function

  // Update order status (SECURED - admin only)
  apiRouter.patch("/orders/:id/status", async (req, res) => {
    // Basic admin authentication check
    const adminKey = req.headers['x-admin-key'];
    if (!adminKey || adminKey !== process.env.ADMIN_SECRET_KEY) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);
      
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json(order);
    } catch (error: any) {
      res.status(500).json({ message: "Error updating order status: " + error.message });
    }
  });

  // Mount the API router under /api prefix
  app.use('/api', apiRouter);

  const httpServer = createServer(app);
  return httpServer;
}
