import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { insertOrderSchema } from "@shared/schema";
import { ObjectStorageService } from "./objectStorage";

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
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

        console.log(`Processing Stripe webhook: ${event.type}`);

        if (event.type === 'payment_intent.succeeded') {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;
          const orderId = paymentIntent.metadata.orderId;
          
          if (orderId) {
            console.log(`Payment succeeded for order ${orderId}`);
            await storage.updateOrderStatus(orderId, 'payment_confirmed');
          }
        }

        if (event.type === 'checkout.session.completed') {
          const session = event.data.object as Stripe.Checkout.Session;
          const { customerName, customerEmail, theme, message, photoUrls } = session.metadata || {};
          
          if (customerName && customerEmail && photoUrls) {
            // Create order from checkout session
            const order = await storage.createOrder({
              customerName,
              customerEmail,
              theme: theme || '',
              message: message || '',
              photoUrls: photoUrls.split(','),
              amount: session.amount_total || 9999,
              status: 'payment_confirmed'
            });
            
            console.log(`Order created from checkout session: ${order.id}`);
          } else {
            console.warn('Incomplete session metadata:', session.metadata);
          }
        }

        res.json({ received: true });
      } catch (error: any) {
        console.error("Webhook processing error:", error.message);
        // Return 400 to indicate webhook should be retried
        res.status(400).json({ message: "Webhook error: " + error.message });
      }
    }
  );

  // Get upload URL for file uploads
  app.post("/api/upload-url", async (req, res) => {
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
  app.post("/api/orders", async (req, res) => {
    try {
      const validatedData = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedData);
      res.json(order);
    } catch (error: any) {
      res.status(400).json({ message: "Invalid order data: " + error.message });
    }
  });

  // Get order by ID
  app.get("/api/orders/:id", async (req, res) => {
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
  app.get("/api/orders/by-email/:email", async (req, res) => {
    try {
      const orders = await storage.getOrderByEmail(req.params.email);
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching orders: " + error.message });
    }
  });

  // Admin endpoint to get all orders
  app.get("/api/admin/orders", async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching all orders: " + error.message });
    }
  });

  // Serve uploaded images from cloud storage
  app.get("/api/images/*", async (req, res) => {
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
  app.post("/api/checkout/session", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ message: "Payment processing not configured. Please provide Stripe API keys." });
      }

      const { customerName, customerEmail, theme, message, photoUrls, amount } = req.body;
      
      if (!customerName || !customerEmail || !photoUrls || !amount) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // Get the Replit URL from the host header
      const host = req.get('host');
      const baseUrl = `https://${host}`;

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
          photoUrls: photoUrls.join(','),
        },
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error('Stripe checkout session error:', error);
      res.status(500).json({ message: "Error creating checkout session: " + error.message });
    }
  });

  // Create Stripe payment intent (for direct payments)
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ message: "Payment processing not configured. Please provide Stripe API keys." });
      }

      const { orderId } = req.body;
      
      if (!orderId) {
        return res.status(400).json({ message: "Order ID is required" });
      }

      const order = await storage.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: order.amount,
        currency: "usd",
        metadata: {
          orderId: order.id,
          customerEmail: order.customerEmail,
        },
      });

      // Update order with payment intent ID
      await storage.updateOrderPaymentIntent(order.id, paymentIntent.id);

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Old webhook endpoint removed - now handled at top of function

  // Update order status (for admin/internal use)
  app.patch("/api/orders/:id/status", async (req, res) => {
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

  const httpServer = createServer(app);
  return httpServer;
}
