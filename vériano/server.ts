import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  hashPassword,
  requireAdminPermission,
  requireAuth,
  resolveOptionalUser,
  signAuthToken,
  timingSafeEqualStrings,
  verifyPassword,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  createRazorpayOrder,
  getRazorpayConfig,
  verifyRazorpaySignature,
} from './server/razorpay.ts';
import { loadDatabase, sanitizeUser, saveDatabase } from './server/store.ts';
import type {
  AdminPermission,
  Brand,
  Category,
  Distributor,
  FollowUpTask,
  Lead,
  Order,
  OrderItem,
  Product,
  UserRole,
} from './src/types.ts';

const PORT = Number(process.env.PORT || 3000);

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // ==========================================
  // PUBLIC STOREFRONT & CONTENT ENDPOINTS
  // ==========================================

  app.get('/api/bootstrap', (_req, res) => {
    const db = loadDatabase();
    res.json({
      siteContent: db.siteContent,
      categories: db.categories,
      brands: db.brands.filter((b) => b.partnershipStatus !== 'archived'),
      products: db.products,
      razorpay: getRazorpayConfig(),
    });
  });

  app.get('/api/products', (req, res) => {
    const db = loadDatabase();
    const { division, category, brandId, search } = req.query;
    let list = [...db.products];
    if (division && typeof division === 'string' && division !== 'all') {
      list = list.filter((p) => p.division === division);
    }
    if (category && typeof category === 'string' && category !== 'all') {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (brandId && typeof brandId === 'string' && brandId !== 'all') {
      list = list.filter((p) => p.brandId === brandId);
    }
    if (search && typeof search === 'string' && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    res.json(list);
  });

  // ==========================================
  // PUBLIC LEAD & DISTRIBUTOR ENQUIRY ROUTES
  // ==========================================

  app.post('/api/leads', async (req, res) => {
    const { name, email, phone, company, enquiryType, divisionInterest, budgetRange, message, source } = req.body || {};
    if (!name || !email || !phone || !message) {
      res.status(400).json({ error: 'Name, email, phone, and enquiry details are required.' });
      return;
    }
    if (!isValidEmail(String(email))) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const db = loadDatabase();
    const now = new Date().toISOString();
    const newLead: Lead = {
      id: `lead-${crypto.randomBytes(4).toString('hex')}`,
      name: String(name).trim().slice(0, 120),
      email: String(email).trim().slice(0, 140),
      phone: String(phone).trim().slice(0, 30),
      company: String(company || 'Private Client').trim().slice(0, 140),
      enquiryType: ['general', 'business', 'distributor', 'whatsapp'].includes(enquiryType)
        ? enquiryType
        : 'general',
      divisionInterest: String(divisionInterest || 'All Divisions').trim().slice(0, 100),
      budgetRange: String(budgetRange || 'To be discussed').trim().slice(0, 80),
      message: String(message).trim().slice(0, 2000),
      status: 'new',
      assignedTo: 'Unassigned',
      source: String(source || 'Website Contact Form').slice(0, 80),
      createdAt: now,
      updatedAt: now,
    };

    db.leads.unshift(newLead);

    if (newLead.enquiryType === 'distributor') {
      const newDist: Distributor = {
        id: `dist-${crypto.randomBytes(4).toString('hex')}`,
        companyName: newLead.company || newLead.name,
        contactPerson: newLead.name,
        email: newLead.email,
        phone: newLead.phone,
        city: String(req.body?.city || 'Pending Review').slice(0, 80),
        state: String(req.body?.state || 'India').slice(0, 80),
        region: String(req.body?.region || 'National').slice(0, 60),
        tier: 'Authorized',
        annualCommitmentInr: 10000000,
        activeShowrooms: Number(req.body?.activeShowrooms || 1),
        status: 'pending',
        brandPartnerships: ['Vérano Atelier'],
        createdAt: now,
      };
      db.distributors.unshift(newDist);
    }

    await saveDatabase(db);
    res.status(201).json({ lead: newLead });
  });

  // ==========================================
  // CUSTOMER AUTH & PROFILE ROUTES
  // ==========================================

  app.post('/api/auth/register', async (req, res) => {
    const { name, email, phone, password, companyName, gstin } = req.body || {};
    if (!name || !email || !phone || !password) {
      res.status(400).json({ error: 'Name, email, phone, and password are required.' });
      return;
    }
    const cleanEmail = String(email).trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      res.status(400).json({ error: 'Invalid email address.' });
      return;
    }
    if (String(password).length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    const db = loadDatabase();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const { hash, salt } = hashPassword(String(password));
    const user = {
      id: `usr-${crypto.randomBytes(5).toString('hex')}`,
      name: String(name).trim().slice(0, 120),
      email: cleanEmail,
      phone: String(phone).trim().slice(0, 30),
      passwordHash: hash,
      salt,
      role: 'customer' as UserRole,
      permissions: [] as AdminPermission[],
      companyName: companyName ? String(companyName).trim().slice(0, 140) : undefined,
      gstin: gstin ? String(gstin).trim().toUpperCase().slice(0, 20) : undefined,
      active: true,
      createdAt: new Date().toISOString(),
    };

    db.users.push(user);
    await saveDatabase(db);

    const token = signAuthToken({ sub: user.id, role: user.role, email: user.email });
    res.status(201).json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const db = loadDatabase();
    const found = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!found || !found.active || !verifyPassword(String(password), found.passwordHash, found.salt)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signAuthToken({ sub: found.id, role: found.role, email: found.email });
    res.json({ token, user: sanitizeUser(found) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.authUser });
  });

  app.put('/api/auth/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!req.authUser || req.authUser.id === 'super_admin') {
      res.status(400).json({ error: 'Profile updates apply to registered customer/staff accounts.' });
      return;
    }
    const db = loadDatabase();
    const idx = db.users.findIndex((u) => u.id === req.authUser!.id);
    if (idx === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    const { name, phone, companyName, gstin, address, city, state, pincode } = req.body || {};
    const current = db.users[idx];
    db.users[idx] = {
      ...current,
      name: name ? String(name).trim().slice(0, 120) : current.name,
      phone: phone ? String(phone).trim().slice(0, 30) : current.phone,
      companyName: companyName !== undefined ? String(companyName).trim().slice(0, 140) : current.companyName,
      gstin: gstin !== undefined ? String(gstin).trim().toUpperCase().slice(0, 20) : current.gstin,
      address: address !== undefined ? String(address).trim().slice(0, 300) : current.address,
      city: city !== undefined ? String(city).trim().slice(0, 80) : current.city,
      state: state !== undefined ? String(state).trim().slice(0, 80) : current.state,
      pincode: pincode !== undefined ? String(pincode).trim().slice(0, 15) : current.pincode,
    };
    await saveDatabase(db);
    res.json({ user: sanitizeUser(db.users[idx]) });
  });

  app.get('/api/customer/orders', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDatabase();
    const user = req.authUser!;
    const orders = db.orders.filter(
      (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    res.json(orders);
  });

  // ==========================================
  // ADMIN / STAFF AUTHENTICATION & FIRST-RUN CLAIM
  // ==========================================

  app.get('/api/auth/admin-status', (_req, res) => {
    const db = loadDatabase();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    res.json({
      usesEnvPasscode: Boolean(envPasscode),
      claimed: Boolean(envPasscode) || db.adminConfig.claimed,
      adminEmail: db.adminConfig.email,
    });
  });

  app.post('/api/auth/admin-claim', async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
    if (envPasscode) {
      res.status(403).json({ error: 'Admin passcode is managed via server environment.' });
      return;
    }
    const db = loadDatabase();
    if (db.adminConfig.claimed) {
      res.status(409).json({ error: 'Super Admin credentials have already been claimed.' });
      return;
    }
    const { email, password } = req.body || {};
    if (!password || String(password).length < 6) {
      res.status(400).json({ error: 'Please choose an admin password of at least 6 characters.' });
      return;
    }
    const cleanEmail = email && isValidEmail(String(email))
      ? String(email).trim().toLowerCase()
      : 'admin@veriano-living.com';

    const { hash, salt } = hashPassword(String(password));
    db.adminConfig = {
      claimed: true,
      email: cleanEmail,
      passwordHash: hash,
      salt,
    };
    await saveDatabase(db);

    const token = signAuthToken({ sub: 'super_admin', role: 'super_admin', email: cleanEmail });
    res.json({
      token,
      user: {
        id: 'super_admin',
        name: 'Vérano Super Admin',
        email: cleanEmail,
        phone: db.siteContent.contactPhone,
        role: 'super_admin',
        permissions: ['analytics', 'crm', 'orders', 'catalog', 'distributors', 'tasks', 'employees', 'cms'],
        active: true,
        createdAt: new Date().toISOString(),
      },
    });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const { email, password } = req.body || {};
    if (!password) {
      res.status(400).json({ error: 'Passcode or password is required.' });
      return;
    }
    const db = loadDatabase();
    const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';

    // 1. Check Super Admin via env passcode (overrides claimed hash) or claimed hash
    const isSuperAdminEmail =
      !email || String(email).trim().toLowerCase() === db.adminConfig.email.toLowerCase();

    if (isSuperAdminEmail) {
      if (envPasscode) {
        if (timingSafeEqualStrings(String(password), envPasscode)) {
          const token = signAuthToken({
            sub: 'super_admin',
            role: 'super_admin',
            email: db.adminConfig.email,
          });
          res.json({
            token,
            user: {
              id: 'super_admin',
              name: 'Vérano Super Admin',
              email: db.adminConfig.email,
              phone: db.siteContent.contactPhone,
              role: 'super_admin',
              permissions: ['analytics', 'crm', 'orders', 'catalog', 'distributors', 'tasks', 'employees', 'cms'],
              active: true,
              createdAt: new Date().toISOString(),
            },
          });
          return;
        }
      } else if (
        db.adminConfig.claimed &&
        verifyPassword(String(password), db.adminConfig.passwordHash, db.adminConfig.salt)
      ) {
        const token = signAuthToken({
          sub: 'super_admin',
          role: 'super_admin',
          email: db.adminConfig.email,
        });
        res.json({
          token,
          user: {
            id: 'super_admin',
            name: 'Vérano Super Admin',
            email: db.adminConfig.email,
            phone: db.siteContent.contactPhone,
            role: 'super_admin',
            permissions: ['analytics', 'crm', 'orders', 'catalog', 'distributors', 'tasks', 'employees', 'cms'],
            active: true,
            createdAt: new Date().toISOString(),
          },
        });
        return;
      }
    }

    // 2. Check Staff / Employee accounts created in Admin Dashboard
    if (email) {
      const cleanEmail = String(email).trim().toLowerCase();
      const staff = db.users.find(
        (u) => u.email.toLowerCase() === cleanEmail && u.role !== 'customer' && u.active
      );
      if (staff && verifyPassword(String(password), staff.passwordHash, staff.salt)) {
        const token = signAuthToken({ sub: staff.id, role: staff.role, email: staff.email });
        res.json({ token, user: sanitizeUser(staff) });
        return;
      }
    }

    res.status(401).json({ error: 'Invalid administrator or staff credentials.' });
  });

  // ==========================================
  // E-COMMERCE CHECKOUT & RAZORPAY INDIA APIs
  // ==========================================

  app.post('/api/payments/razorpay/create-order', async (req, res) => {
    const { items, customerName, customerEmail, customerPhone, shippingAddress, city, state, pincode, gstin, paymentMethod } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your shopping bag is empty.' });
      return;
    }
    if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !city || !state || !pincode) {
      res.status(400).json({ error: 'Complete shipping and contact details are required.' });
      return;
    }
    if (!isValidEmail(String(customerEmail))) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const db = loadDatabase();
    const orderItems: OrderItem[] = [];
    let subtotalInr = 0;

    // Server-side authoritative pricing & stock check
    for (const reqItem of items) {
      const prod = db.products.find((p) => p.id === reqItem.productId);
      const qty = Math.max(1, Math.min(99, Math.floor(Number(reqItem.quantity) || 0)));
      if (!prod) {
        res.status(400).json({ error: `Product not found: ${reqItem.productId}` });
        return;
      }
      if (prod.stock < qty) {
        res.status(400).json({ error: `Insufficient stock for ${prod.name}. Available: ${prod.stock}` });
        return;
      }
      const lineTotal = prod.priceInr * qty;
      subtotalInr += lineTotal;
      orderItems.push({
        productId: prod.id,
        sku: prod.sku,
        name: prod.name,
        finish: prod.finish,
        quantity: qty,
        unitPriceInr: prod.priceInr,
        totalInr: lineTotal,
        imageUrl: prod.imageUrl,
      });
    }

    const gstInr = Math.round(subtotalInr * 0.18);
    const shippingInr = subtotalInr >= db.siteContent.freeShippingThresholdInr ? 0 : 1800;
    const totalInr = subtotalInr + gstInr + shippingInr;
    const method = paymentMethod === 'cod' ? 'cod' : 'razorpay';
    const orderNumber = `VR-2026-${1045 + db.orders.length}`;
    const optionalUser = resolveOptionalUser(req);

    let rzpPayload: {
      mode: 'live' | 'sandbox';
      keyId: string;
      razorpayOrderId: string;
      amountPaise: number;
      currency: string;
    } | null = null;

    if (method === 'razorpay') {
      try {
        rzpPayload = await createRazorpayOrder(totalInr * 100, orderNumber);
      } catch (err: any) {
        res.status(502).json({ error: err?.message || 'Unable to initialize Razorpay order.' });
        return;
      }
    } else {
      // COD order immediately placed and stock decremented
      for (const item of orderItems) {
        const p = db.products.find((prod) => prod.id === item.productId);
        if (p) p.stock = Math.max(0, p.stock - item.quantity);
      }
    }

    const newOrder: Order = {
      id: `ord-${crypto.randomBytes(5).toString('hex')}`,
      orderNumber,
      userId: optionalUser?.id,
      customerName: String(customerName).trim().slice(0, 120),
      customerEmail: String(customerEmail).trim().slice(0, 140),
      customerPhone: String(customerPhone).trim().slice(0, 30),
      shippingAddress: String(shippingAddress).trim().slice(0, 300),
      city: String(city).trim().slice(0, 80),
      state: String(state).trim().slice(0, 80),
      pincode: String(pincode).trim().slice(0, 15),
      gstin: gstin ? String(gstin).trim().toUpperCase().slice(0, 20) : undefined,
      items: orderItems,
      subtotalInr,
      gstInr,
      shippingInr,
      totalInr,
      paymentMethod: method,
      paymentStatus: method === 'cod' ? 'pending' : 'pending',
      razorpayOrderId: rzpPayload?.razorpayOrderId,
      orderStatus: method === 'cod' ? 'confirmed' : 'placed',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    await saveDatabase(db);

    res.status(201).json({
      order: newOrder,
      razorpay: rzpPayload,
    });
  });

  app.post('/api/payments/razorpay/verify', async (req, res) => {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, mode } = req.body || {};
    if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      res.status(400).json({ error: 'Missing Razorpay payment verification parameters.' });
      return;
    }

    const db = loadDatabase();
    const idx = db.orders.findIndex((o) => o.id === orderId && o.razorpayOrderId === razorpayOrderId);
    if (idx === -1) {
      res.status(404).json({ error: 'Order matching Razorpay transaction not found.' });
      return;
    }

    const activeMode = getRazorpayConfig().liveConfigured && mode === 'live' ? 'live' : 'sandbox';
    const isValid = verifyRazorpaySignature(
      String(razorpayOrderId),
      String(razorpayPaymentId),
      String(razorpaySignature),
      activeMode
    );

    if (!isValid) {
      db.orders[idx].paymentStatus = 'failed';
      await saveDatabase(db);
      res.status(400).json({ error: 'Razorpay signature verification failed.' });
      return;
    }

    if (db.orders[idx].paymentStatus !== 'paid') {
      for (const item of db.orders[idx].items) {
        const prod = db.products.find((p) => p.id === item.productId);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
        }
      }
    }

    db.orders[idx].paymentStatus = 'paid';
    db.orders[idx].orderStatus = 'confirmed';
    db.orders[idx].razorpayPaymentId = String(razorpayPaymentId);
    db.orders[idx].razorpaySignatureVerified = true;

    await saveDatabase(db);
    res.json({ verified: true, order: db.orders[idx] });
  });

  // ==========================================
  // ADMIN & CRM PROTECTED API ROUTES
  // ==========================================

  app.get('/api/admin/overview', requireAdminPermission('analytics'), (_req, res) => {
    const db = loadDatabase();
    const paidOrders = db.orders.filter((o) => o.paymentStatus === 'paid' || o.paymentMethod === 'cod');
    const totalRevenueInr = paidOrders.reduce((acc, o) => acc + o.totalInr, 0);
    const activeLeads = db.leads.filter((l) => !['won', 'lost'].includes(l.status)).length;
    const wonLeads = db.leads.filter((l) => l.status === 'won').length;
    const conversionRate = db.leads.length ? Math.round((wonLeads / db.leads.length) * 100) : 0;
    const activeDistributors = db.distributors.filter((d) => d.status === 'active').length;

    const divisionSales: Record<string, number> = {
      Sanitaryware: 0,
      'Kitchen & Home': 0,
      'Building Solutions': 0,
    };
    for (const order of paidOrders) {
      for (const item of order.items) {
        const prod = db.products.find((p) => p.id === item.productId);
        if (prod?.division === 'kitchen_home') {
          divisionSales['Kitchen & Home'] += item.totalInr;
        } else if (prod?.division === 'building_solutions') {
          divisionSales['Building Solutions'] += item.totalInr;
        } else {
          divisionSales.Sanitaryware += item.totalInr;
        }
      }
    }

    const monthlyTrend = [
      { month: 'Jul', revenueInr: 410000, orders: 3 },
      { month: 'Aug', revenueInr: 585000, orders: 4 },
      { month: 'Sep', revenueInr: 520000, orders: 3 },
      { month: 'Oct', revenueInr: 790000, orders: 5 },
      { month: 'Nov', revenueInr: 912000, orders: 6 },
      { month: 'Dec', revenueInr: Math.max(totalRevenueInr, 645000), orders: db.orders.length },
    ];

    res.json({
      kpis: {
        totalRevenueInr,
        totalOrders: db.orders.length,
        activeLeads,
        conversionRate,
        activeDistributors,
        lowStockCount: db.products.filter((p) => p.stock <= 10).length,
      },
      divisionSales,
      monthlyTrend,
      leadFunnel: {
        new: db.leads.filter((l) => l.status === 'new').length,
        contacted: db.leads.filter((l) => l.status === 'contacted').length,
        qualified: db.leads.filter((l) => l.status === 'qualified').length,
        proposal: db.leads.filter((l) => l.status === 'proposal').length,
        won: wonLeads,
      },
    });
  });

  // Products CRUD
  app.post('/api/admin/products', requireAdminPermission('catalog'), async (req, res) => {
    const body = req.body || {};
    if (!body.name || !body.sku || !body.priceInr) {
      res.status(400).json({ error: 'Product name, SKU, and INR price are required.' });
      return;
    }
    const db = loadDatabase();
    const brand = db.brands.find((b) => b.id === body.brandId) || db.brands[0];
    const newProd: Product = {
      id: `prod-${crypto.randomBytes(4).toString('hex')}`,
      sku: String(body.sku).trim(),
      name: String(body.name).trim(),
      slug: String(body.name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      division: body.division || 'sanitaryware',
      category: body.category || 'Sanitaryware',
      brandId: brand.id,
      brandName: brand.name,
      priceInr: Number(body.priceInr),
      mrpInr: Number(body.mrpInr || body.priceInr),
      stock: Number(body.stock ?? 15),
      finish: String(body.finish || 'Brushed Champagne Gold'),
      dimensions: String(body.dimensions || 'Standard Architectural Fit'),
      material: String(body.material || 'DZR Brass & Architectural Ceramic'),
      warrantyYears: Number(body.warrantyYears ?? 10),
      featured: Boolean(body.featured),
      imageUrl: String(body.imageUrl || db.siteContent.heroImageUrl),
      specs: body.specs && typeof body.specs === 'object' ? body.specs : { Standard: 'ISO 9001 Certified' },
      description: String(body.description || ''),
      createdAt: new Date().toISOString(),
    };
    db.products.unshift(newProd);
    await saveDatabase(db);
    res.status(201).json(newProd);
  });

  app.put('/api/admin/products/:id', requireAdminPermission('catalog'), async (req, res) => {
    const db = loadDatabase();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = db.products[idx];
    const body = req.body || {};
    const brand = body.brandId ? db.brands.find((b) => b.id === body.brandId) : undefined;
    db.products[idx] = {
      ...existing,
      ...body,
      id: existing.id,
      brandName: brand ? brand.name : existing.brandName,
      priceInr: body.priceInr !== undefined ? Number(body.priceInr) : existing.priceInr,
      mrpInr: body.mrpInr !== undefined ? Number(body.mrpInr) : existing.mrpInr,
      stock: body.stock !== undefined ? Number(body.stock) : existing.stock,
      warrantyYears: body.warrantyYears !== undefined ? Number(body.warrantyYears) : existing.warrantyYears,
    };
    await saveDatabase(db);
    res.json(db.products[idx]);
  });

  app.delete('/api/admin/products/:id', requireAdminPermission('catalog'), async (req, res) => {
    const db = loadDatabase();
    db.products = db.products.filter((p) => p.id !== req.params.id);
    await saveDatabase(db);
    res.json({ deleted: true });
  });

  // Categories CRUD
  app.post('/api/admin/categories', requireAdminPermission('catalog'), async (req, res) => {
    const { name, division, description } = req.body || {};
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const db = loadDatabase();
    const cat: Category = {
      id: `cat-${crypto.randomBytes(4).toString('hex')}`,
      name: String(name).trim(),
      slug: String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      division: division || 'sanitaryware',
      description: String(description || ''),
    };
    db.categories.push(cat);
    await saveDatabase(db);
    res.status(201).json(cat);
  });

  app.delete('/api/admin/categories/:id', requireAdminPermission('catalog'), async (req, res) => {
    const db = loadDatabase();
    db.categories = db.categories.filter((c) => c.id !== req.params.id);
    await saveDatabase(db);
    res.json({ deleted: true });
  });

  // Brands CRUD
  app.post('/api/admin/brands', requireAdminPermission('distributors'), async (req, res) => {
    const body = req.body || {};
    if (!body.name) {
      res.status(400).json({ error: 'Brand name is required.' });
      return;
    }
    const db = loadDatabase();
    const brand: Brand = {
      id: `brand-${crypto.randomBytes(4).toString('hex')}`,
      name: String(body.name).trim(),
      origin: String(body.origin || 'Europe / India'),
      tier: body.tier || 'Strategic Partner',
      specialty: String(body.specialty || 'Architectural Surfaces & Hardware'),
      foundedYear: Number(body.foundedYear || 2000),
      partnershipStatus: body.partnershipStatus || 'active',
      website: String(body.website || ''),
      description: String(body.description || ''),
      featured: Boolean(body.featured ?? true),
      logoInitials: String(body.logoInitials || body.name.slice(0, 2).toUpperCase()),
    };
    db.brands.unshift(brand);
    await saveDatabase(db);
    res.status(201).json(brand);
  });

  app.put('/api/admin/brands/:id', requireAdminPermission('distributors'), async (req, res) => {
    const db = loadDatabase();
    const idx = db.brands.findIndex((b) => b.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Brand not found.' });
      return;
    }
    db.brands[idx] = { ...db.brands[idx], ...req.body, id: db.brands[idx].id };
    await saveDatabase(db);
    res.json(db.brands[idx]);
  });

  // Orders Management
  app.get('/api/admin/orders', requireAdminPermission('orders'), (_req, res) => {
    const db = loadDatabase();
    res.json(db.orders);
  });

  app.put('/api/admin/orders/:id', requireAdminPermission('orders'), async (req, res) => {
    const db = loadDatabase();
    const idx = db.orders.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const { orderStatus, paymentStatus } = req.body || {};
    if (orderStatus) db.orders[idx].orderStatus = orderStatus;
    if (paymentStatus) db.orders[idx].paymentStatus = paymentStatus;
    await saveDatabase(db);
    res.json(db.orders[idx]);
  });

  // CRM Leads Management
  app.get('/api/admin/leads', requireAdminPermission('crm'), (_req, res) => {
    const db = loadDatabase();
    res.json(db.leads);
  });

  app.put('/api/admin/leads/:id', requireAdminPermission('crm'), async (req, res) => {
    const db = loadDatabase();
    const idx = db.leads.findIndex((l) => l.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    db.leads[idx] = {
      ...db.leads[idx],
      ...req.body,
      id: db.leads[idx].id,
      updatedAt: new Date().toISOString(),
    };
    await saveDatabase(db);
    res.json(db.leads[idx]);
  });

  app.delete('/api/admin/leads/:id', requireAdminPermission('crm'), async (req, res) => {
    const db = loadDatabase();
    db.leads = db.leads.filter((l) => l.id !== req.params.id);
    await saveDatabase(db);
    res.json({ deleted: true });
  });

  // Customers Directory
  app.get('/api/admin/customers', requireAdminPermission('crm'), (_req, res) => {
    const db = loadDatabase();
    const registered = db.users.filter((u) => u.role === 'customer').map(sanitizeUser);
    // Also synthesize unique order customers who checked out as guests
    const map = new Map<string, {
      id: string;
      name: string;
      email: string;
      phone: string;
      city: string;
      gstin?: string;
      orderCount: number;
      totalSpendInr: number;
      registered: boolean;
    }>();

    for (const u of registered) {
      map.set(u.email.toLowerCase(), {
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        city: u.city || 'India',
        gstin: u.gstin,
        orderCount: 0,
        totalSpendInr: 0,
        registered: true,
      });
    }

    for (const o of db.orders) {
      const key = o.customerEmail.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpendInr += o.totalInr;
        if (!existing.city && o.city) existing.city = o.city;
      } else {
        map.set(key, {
          id: `guest-${o.id}`,
          name: o.customerName,
          email: o.customerEmail,
          phone: o.customerPhone,
          city: o.city,
          gstin: o.gstin,
          orderCount: 1,
          totalSpendInr: o.totalInr,
          registered: false,
        });
      }
    }

    res.json(Array.from(map.values()));
  });

  // Distributors Management
  app.get('/api/admin/distributors', requireAdminPermission('distributors'), (_req, res) => {
    const db = loadDatabase();
    res.json(db.distributors);
  });

  app.post('/api/admin/distributors', requireAdminPermission('distributors'), async (req, res) => {
    const body = req.body || {};
    if (!body.companyName || !body.contactPerson || !body.email) {
      res.status(400).json({ error: 'Company name, contact person, and email are required.' });
      return;
    }
    const db = loadDatabase();
    const dist: Distributor = {
      id: `dist-${crypto.randomBytes(4).toString('hex')}`,
      companyName: String(body.companyName).trim(),
      contactPerson: String(body.contactPerson).trim(),
      email: String(body.email).trim(),
      phone: String(body.phone || ''),
      city: String(body.city || 'Mumbai'),
      state: String(body.state || 'Maharashtra'),
      region: String(body.region || 'West India'),
      tier: body.tier || 'Authorized',
      annualCommitmentInr: Number(body.annualCommitmentInr || 15000000),
      activeShowrooms: Number(body.activeShowrooms || 1),
      status: body.status || 'active',
      brandPartnerships: Array.isArray(body.brandPartnerships) ? body.brandPartnerships : ['Vérano Atelier'],
      createdAt: new Date().toISOString(),
    };
    db.distributors.unshift(dist);
    await saveDatabase(db);
    res.status(201).json(dist);
  });

  app.put('/api/admin/distributors/:id', requireAdminPermission('distributors'), async (req, res) => {
    const db = loadDatabase();
    const idx = db.distributors.findIndex((d) => d.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Distributor not found.' });
      return;
    }
    db.distributors[idx] = { ...db.distributors[idx], ...req.body, id: db.distributors[idx].id };
    await saveDatabase(db);
    res.json(db.distributors[idx]);
  });

  // Follow-up Tasks Management
  app.get('/api/admin/tasks', requireAdminPermission('tasks'), (_req, res) => {
    const db = loadDatabase();
    res.json(db.tasks);
  });

  app.post('/api/admin/tasks', requireAdminPermission('tasks'), async (req, res) => {
    const body = req.body || {};
    if (!body.title) {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }
    const db = loadDatabase();
    const task: FollowUpTask = {
      id: `task-${crypto.randomBytes(4).toString('hex')}`,
      title: String(body.title).trim(),
      description: String(body.description || ''),
      relatedLeadId: body.relatedLeadId,
      relatedDistributorId: body.relatedDistributorId,
      assignedTo: String(body.assignedTo || 'Karan Mehta'),
      dueDate: String(body.dueDate || new Date().toISOString().slice(0, 10)),
      priority: body.priority || 'medium',
      status: body.status || 'pending',
      createdAt: new Date().toISOString(),
    };
    db.tasks.unshift(task);
    await saveDatabase(db);
    res.status(201).json(task);
  });

  app.put('/api/admin/tasks/:id', requireAdminPermission('tasks'), async (req, res) => {
    const db = loadDatabase();
    const idx = db.tasks.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Task not found.' });
      return;
    }
    db.tasks[idx] = { ...db.tasks[idx], ...req.body, id: db.tasks[idx].id };
    await saveDatabase(db);
    res.json(db.tasks[idx]);
  });

  app.delete('/api/admin/tasks/:id', requireAdminPermission('tasks'), async (req, res) => {
    const db = loadDatabase();
    db.tasks = db.tasks.filter((t) => t.id !== req.params.id);
    await saveDatabase(db);
    res.json({ deleted: true });
  });

  // Employees & Roles Management
  app.get('/api/admin/employees', requireAdminPermission('employees'), (_req, res) => {
    const db = loadDatabase();
    const staff = db.users.filter((u) => u.role !== 'customer').map(sanitizeUser);
    res.json(staff);
  });

  app.post('/api/admin/employees', requireAdminPermission('employees'), async (req, res) => {
    const { name, email, phone, password, role, permissions } = req.body || {};
    if (!name || !email || !password) {
      res.status(400).json({ error: 'Employee name, email, and initial password are required.' });
      return;
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const db = loadDatabase();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const { hash, salt } = hashPassword(String(password));
    const employee = {
      id: `emp-${crypto.randomBytes(4).toString('hex')}`,
      name: String(name).trim(),
      email: cleanEmail,
      phone: String(phone || ''),
      passwordHash: hash,
      salt,
      role: (['sales_manager', 'operations', 'support'].includes(role) ? role : 'sales_manager') as UserRole,
      permissions: (Array.isArray(permissions) ? permissions : ['crm', 'tasks']) as AdminPermission[],
      active: true,
      createdAt: new Date().toISOString(),
    };
    db.users.push(employee);
    await saveDatabase(db);
    res.status(201).json(sanitizeUser(employee));
  });

  app.put('/api/admin/employees/:id', requireAdminPermission('employees'), async (req, res) => {
    const db = loadDatabase();
    const idx = db.users.findIndex((u) => u.id === req.params.id && u.role !== 'customer');
    if (idx === -1) {
      res.status(404).json({ error: 'Employee not found.' });
      return;
    }
    const { role, permissions, active } = req.body || {};
    if (role) db.users[idx].role = role;
    if (Array.isArray(permissions)) db.users[idx].permissions = permissions;
    if (typeof active === 'boolean') db.users[idx].active = active;
    await saveDatabase(db);
    res.json(sanitizeUser(db.users[idx]));
  });

  // Website CMS & Image Manager
  app.put('/api/admin/site-content', requireAdminPermission('cms'), async (req, res) => {
    const db = loadDatabase();
    db.siteContent = { ...db.siteContent, ...(req.body || {}) };
    await saveDatabase(db);
    res.json(db.siteContent);
  });

  // ==========================================
  // VITE / STATIC SPA SERVING
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VÉRIANO full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VÉRIANO server:', err);
  process.exit(1);
});
