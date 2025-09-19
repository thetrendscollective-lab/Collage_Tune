# CollageTune Stripe Integration Analysis & Fix Plan

## Executive Summary

**Status: CRITICAL ISSUES FOUND** 🚨

Your Stripe integration has several critical architectural problems that will prevent payments from working correctly and create security vulnerabilities. The analysis found **duplicate webhooks, database schema mismatches, conflicting payment flows, and security issues** that must be addressed immediately.

## Environment Status ✅

- `STRIPE_SECRET_KEY`: ✅ Present
- `STRIPE_WEBHOOK_SECRET`: ✅ Present  
- `VITE_STRIPE_PUBLIC_KEY`: ✅ Present

## Critical Issues Discovered

### 1. **CRITICAL: Duplicate Webhook Endpoints** 🚨

**Problem**: You have TWO webhook endpoints processing the same events:
- `server/index.ts` line 15: `/api/stripe/webhook` (uses raw SQL)
- `server/routes.ts` line 193: `/api/stripe-webhook` (uses storage interface)

**Impact**: 
- Both endpoints will try to process the same Stripe events
- This will create duplicate orders or conflicting database updates
- Race conditions and data corruption

### 2. **CRITICAL: Database Schema Mismatch** 🚨

**Problem**: The webhook in `server/index.ts` tries to insert into columns that don't exist:

```sql
-- server/index.ts tries to insert:
stripe_session_id, email, buyer_name, total_cents, currency, status

-- But shared/schema.ts defines:
customerName, customerEmail, amount, stripePaymentIntentId, etc.
```

**Impact**: Runtime database errors, failed webhook processing

### 3. **CRITICAL: Webhook Security Vulnerability** 🚨

**Problem**: The webhook in `server/routes.ts` is broken:
- Registered after `app.use(express.json())` 
- Doesn't use `express.raw({ type: "application/json" })`
- Stripe signature verification will fail on parsed JSON body

**Impact**: 
- Webhooks will return 400 errors
- No webhook events will be processed
- Potential security vulnerability

### 4. **HIGH: Conflicting Payment Flows** ⚠️

**Problem**: Two incompatible payment systems:
- **Flow A**: `order-form.tsx` → `/api/checkout/session` → Stripe Checkout redirect
- **Flow B**: `checkout.tsx` → `/api/create-payment-intent` → Payment Elements inline

**Impact**: Confused user experience, incomplete payment processing

### 5. **HIGH: Price Tampering Vulnerability** ⚠️

**Problem**: `/api/checkout/session` accepts `amount` from client request:

```javascript
// order-form.tsx line 56
amount: 9999, // Client controls price!
```

**Impact**: Users can modify the price client-side and underpay

### 6. **MEDIUM: TypeScript Compilation Errors** ⚠️

**Problem**: LSP diagnostics show errors in `server/storage.ts`:
- Type mismatches in database insert operations
- Schema inconsistencies

### 7. **LOW: Invalid Stripe API Version** ⚠️

**Problem**: Using questionable API version `"2025-07-30.basil"`
**Recommendation**: Use stable version like `"2023-10-16"` or omit for account default

## Recommended Architecture

### **Single Flow Approach: Stripe Checkout Sessions Only**

**Why This Approach:**
- Simpler to implement and maintain
- Better security (Stripe handles payment form)
- Faster checkout experience
- Less PCI compliance burden

**Remove:**
- Payment Elements flow (`checkout.tsx`)
- `/api/create-payment-intent` endpoint
- Payment intent webhook handling

**Keep:**
- Checkout Sessions flow (`order-form.tsx`)
- Single webhook endpoint
- Server-side price calculation

## Detailed Fix Plan

### Phase 1: Immediate Security Fixes 🚨

#### Step 1.1: Remove Duplicate Webhook in server/index.ts
```javascript
// DELETE lines 14-62 in server/index.ts
// Remove the entire webhook handler
```

#### Step 1.2: Fix Webhook Security in server/routes.ts
```javascript
// Move webhook registration BEFORE app.use(express.json())
// Add express.raw middleware:
app.post("/api/stripe/webhook", 
  express.raw({ type: "application/json" }),
  async (req, res) => {
    // webhook logic
  }
);
```

#### Step 1.3: Fix Database Schema Mismatch
**Option A: Update schema to match existing database**
**Option B: Migrate database to match schema**

Run database inspection:
```bash
npm run db:push --force
```

### Phase 2: Consolidate Payment Flow 

#### Step 2.1: Remove Payment Elements Flow
- Delete or rename `client/src/pages/checkout.tsx`
- Remove `/api/create-payment-intent` endpoint from `server/routes.ts`
- Remove payment intent webhook handling

#### Step 2.2: Secure Checkout Session Endpoint
```javascript
// server/routes.ts - Fix price tampering
app.post("/api/checkout/session", async (req, res) => {
  // REMOVE: const { amount } = req.body;
  // ADD: Server-side price calculation
  const amount = 9999; // $99.99 in cents - SERVER CONTROLLED
  
  // Rest of implementation...
});
```

#### Step 2.3: Update Frontend Order Form
```javascript
// client/src/components/order-form.tsx
// REMOVE: amount: 9999 from payload
// Server will set the correct amount
```

### Phase 3: Database Consistency

#### Step 3.1: Add Missing Schema Fields
```typescript
// shared/schema.ts - Add if missing:
export const orders = pgTable("orders", {
  // ... existing fields
  stripeSessionId: text("stripe_session_id").unique(),
  // Ensures webhook idempotency
});
```

#### Step 3.2: Fix Storage Implementation
```typescript
// server/storage.ts - Fix TypeScript errors
// Ensure all database operations match schema exactly
```

### Phase 4: Enhanced Security & Reliability

#### Step 4.1: Add Webhook Idempotency
```javascript
// In webhook handler:
if (event.type === 'checkout.session.completed') {
  const session = event.data.object;
  
  // Check if already processed
  const existingOrder = await storage.getOrderBySessionId(session.id);
  if (existingOrder) {
    return res.json({ received: true, message: "Already processed" });
  }
  
  // Create order...
}
```

#### Step 4.2: Add Error Monitoring
```javascript
// Enhanced webhook error handling
try {
  // webhook logic
} catch (error) {
  console.error("Webhook processing failed:", {
    eventType: event.type,
    eventId: event.id,
    error: error.message,
    timestamp: new Date().toISOString()
  });
  // Still return 200 to prevent Stripe retries
  res.json({ received: false, error: error.message });
}
```

## Testing Plan

### 1. **Webhook Testing**
```bash
# Use Stripe CLI to test webhooks locally:
stripe listen --forward-to localhost:5000/api/stripe/webhook
stripe trigger checkout.session.completed
```

### 2. **Payment Flow Testing**
- Test complete checkout flow end-to-end
- Verify order creation in database
- Test webhook idempotency (duplicate events)
- Test failed payment scenarios

### 3. **Security Testing**
- Attempt price manipulation in browser dev tools
- Verify webhook signature validation
- Test with invalid webhook signatures

## Files Requiring Changes

### **Critical Priority:**
1. `server/index.ts` - Remove duplicate webhook
2. `server/routes.ts` - Fix webhook registration order
3. `shared/schema.ts` - Add missing fields
4. `server/storage.ts` - Fix TypeScript errors

### **High Priority:**
5. `client/src/components/order-form.tsx` - Remove client-side amount
6. `server/routes.ts` - Add server-side price calculation
7. Remove/refactor `client/src/pages/checkout.tsx`

### **Medium Priority:**
8. Add comprehensive error handling
9. Add webhook idempotency
10. Update Stripe API version

## Risk Assessment

### **Before Fixes:**
- 🚨 **Critical**: Payments will fail due to webhook errors
- 🚨 **Critical**: Database corruption from duplicate webhooks  
- 🚨 **High**: Price tampering allows underpayment
- ⚠️ **Medium**: Inconsistent user experience

### **After Fixes:**
- ✅ **Secure**: Single, properly validated webhook
- ✅ **Reliable**: Consistent database operations
- ✅ **Protected**: Server-controlled pricing
- ✅ **Simple**: Single payment flow

## Implementation Timeline

### **Day 1 (Immediate)**
- Remove duplicate webhook (30 min)
- Fix webhook security (1 hour)
- Fix database schema (1 hour)

### **Day 2**
- Consolidate payment flow (2-3 hours)
- Fix TypeScript errors (1 hour)
- Add security measures (1-2 hours)

### **Day 3**
- Comprehensive testing (2-3 hours)
- Documentation update (1 hour)
- Production deployment verification

## Success Criteria

✅ **Single webhook endpoint** processing all events  
✅ **Zero TypeScript/compilation errors**  
✅ **Server-controlled pricing** (no client tampering)  
✅ **Successful end-to-end payment flow**  
✅ **Webhook idempotency** (no duplicate orders)  
✅ **Proper error handling** and monitoring  

---

## Next Steps

1. **Start with Phase 1** (security fixes) immediately
2. **Test each phase** thoroughly before proceeding  
3. **Use Stripe test mode** for all development
4. **Monitor webhook events** in Stripe dashboard
5. **Keep backups** before making database changes

Your CollageTune app has excellent potential - these fixes will make the Stripe integration rock-solid and secure! 🎵

---

*Analysis completed on: September 19, 2025*  
*Codebase analyzed: server/index.ts, server/routes.ts, shared/schema.ts, server/storage.ts, client/src/components/order-form.tsx, client/src/pages/checkout.tsx*