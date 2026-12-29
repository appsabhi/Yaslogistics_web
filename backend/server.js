const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const { Resend } = require('resend');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
require('dotenv').config();

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Strict CORS allowlist (no wildcard '*')
const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'https://fue4hzjfk9.preview.c35.airoapp.ai',
  'https://yaslogisticsksa.com',
  'https://www.yaslogisticsksa.com',
];

const envAllowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([...DEFAULT_ALLOWED_ORIGINS, ...envAllowedOrigins]);

app.use((req, res, next) => {
  const requestHost = (req.get('x-forwarded-host') || req.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

  cors({
    origin(origin, callback) {
      // Allow requests with no Origin header (e.g., curl, server-to-server, same-origin GET)
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.trim().replace(/\/+$/, '');

      if (allowedOrigins.has(normalizedOrigin)) {
        return callback(null, true);
      }

      // Allow same-origin requests behind GoDaddy/cPanel reverse proxy
      try {
        const originHost = new URL(normalizedOrigin).host.toLowerCase();
        if (requestHost && originHost === requestHost) {
          return callback(null, true);
        }
      } catch {
        // Malformed Origin header falls through to rejection
      }

      const err = new Error(`Origin not allowed by CORS: ${normalizedOrigin}`);
      err.status = 403;
      return callback(err);
    },
    credentials: true,
  })(req, res, next);
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Optional explicit maintenance mode gate (only active when MAINTENANCE_MODE=true)
app.use('/api', (req, res, next) => {
  if (process.env.MAINTENANCE_MODE === 'true') {
    return res.status(503).json({
      status: 'error',
      code: 503,
      message: 'Service temporarily unavailable for scheduled maintenance.',
    });
  }
  return next();
});

// API health-check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'YAS Logistics KSA API',
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// Rate limiting & duplicate-submission protection for /api/contact
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const DUPLICATE_WINDOW_MS = 60 * 1000;
const contactRateStore = new Map();
const recentSubmissionHashes = new Map();

function pruneExpiredEntries(store, now, ttlMs) {
  for (const [key, entry] of store.entries()) {
    const ts = typeof entry === 'number' ? entry : entry.resetAt;
    if (now >= ts + ttlMs) {
      store.delete(key);
    }
  }
}

// Live Contact Form endpoint (Resend)
app.post('/api/contact', async (req, res) => {
  const now = Date.now();
  pruneExpiredEntries(contactRateStore, now, 0);
  pruneExpiredEntries(recentSubmissionHashes, now, DUPLICATE_WINDOW_MS);

  const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
  const rateEntry = contactRateStore.get(clientIp);
  if (rateEntry && now < rateEntry.resetAt) {
    if (rateEntry.count >= RATE_MAX_REQUESTS) {
      return res.status(429).json({
        status: 'error',
        message: 'Too many inquiries submitted. Please wait a few minutes before trying again.',
      });
    }
    rateEntry.count += 1;
  } else {
    contactRateStore.set(clientIp, { count: 1, resetAt: now + RATE_WINDOW_MS });
  }

  const body = req.body || {};
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid submission.',
    });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const inquiryType = body.inquiryType === 'quote' ? 'quote' : 'general';
  const serviceMap = {
    road: 'Road Freight',
    sea: 'Sea Freight',
    air: 'Air Freight',
    customs: 'Customs Clearance',
  };
  const serviceKey = typeof body.service === 'string' ? body.service.trim().toLowerCase() : '';
  const serviceLabel = serviceMap[serviceKey] || '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name || name.length < 2 || name.length > 120) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide a valid full name (2 to 120 characters).',
    });
  }

  if (!email || email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide a valid email address.',
    });
  }

  if (phone.length > 40) {
    return res.status(400).json({
      status: 'error',
      message: 'Phone number must be 40 characters or fewer.',
    });
  }

  if (inquiryType === 'quote' && !serviceLabel) {
    return res.status(400).json({
      status: 'error',
      message: 'Please select a valid freight service for a quote request.',
    });
  }

  if (message.length > 5000) {
    return res.status(400).json({
      status: 'error',
      message: 'Message must be 5000 characters or fewer.',
    });
  }

  const payloadHash = crypto
    .createHash('sha256')
    .update(`${email.toLowerCase()}|${inquiryType}|${serviceKey}|${message}`)
    .digest('hex');

  const lastSentAt = recentSubmissionHashes.get(payloadHash);
  if (lastSentAt && now - lastSentAt < DUPLICATE_WINDOW_MS) {
    return res.status(429).json({
      status: 'error',
      message: 'This inquiry was just submitted. Please wait before sending it again.',
    });
  }

  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const fromEmail = (
    process.env.CONTACT_FROM_EMAIL || 'YAS Logistics <website@yaslogisticsksa.com>'
  ).trim();
  const toEmail = (process.env.CONTACT_TO_EMAIL || 'info@yaslogisticsksa.com').trim();

  if (!apiKey || !fromEmail || !toEmail) {
    return res.status(503).json({
      status: 'error',
      message: 'Email service is not configured on the server yet. Please contact us directly by phone or email.',
    });
  }

  const resend = new Resend(apiKey);
  const safeName = name.replace(/[\r\n]+/g, ' ');
  const inquiryLabel = inquiryType === 'quote' ? 'Freight Quote' : 'General Inquiry';
  const formattedMessage = [
    `Inquiry Type: ${inquiryLabel}`,
    serviceLabel ? `Selected Service: ${serviceLabel}` : null,
    '',
    'Message:',
    message || 'No additional message provided.',
  ]
    .filter((line) => line !== null)
    .join('\n');

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email,
      template: {
        id: 'customer-inquiry-notification',
        variables: {
          CUSTOMER_NAME: safeName,
          CUSTOMER_EMAIL: email,
          CUSTOMER_PHONE: phone || 'Not provided',
          CUSTOMER_MESSAGE: formattedMessage,
          INQUIRY_TYPE: inquiryLabel,
          SELECTED_SERVICE: serviceLabel || 'General Inquiry',
        },
      },
    });

    if (error || !data?.id) {
      console.error('[Resend Error]', error || 'No message ID returned');
      return res.status(502).json({
        status: 'error',
        message: 'Unable to deliver your inquiry right now. Please try again or email info@yaslogisticsksa.com directly.',
      });
    }

    recentSubmissionHashes.set(payloadHash, now);

    return res.status(200).json({
      status: 'ok',
      message: 'Your inquiry has been delivered to YAS Logistics KSA.',
      id: data.id,
    });
  } catch (err) {
    console.error('[Resend Exception]', err.message);
    return res.status(502).json({
      status: 'error',
      message: 'Unable to deliver your inquiry right now. Please try again or email info@yaslogisticsksa.com directly.',
    });
  }
});

// Unknown API routes return JSON 404
app.use('/api', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
});

// Canonical domain redirect (www -> apex HTTPS) in production
app.use((req, res, next) => {
  const host = (req.get('x-forwarded-host') || req.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  if (host === 'www.yaslogisticsksa.com') {
    return res.redirect(301, `https://yaslogisticsksa.com${req.originalUrl}`);
  }
  return next();
});

// Serve built React frontend in production when frontend/dist is present
const frontendDistPath = path.resolve(__dirname, '../frontend/dist');
const CANONICAL_ORIGIN = 'https://yaslogisticsksa.com';
const SEO_ROUTE_META = {
  '/': {
    title: 'YAS Logistics | Freight & Logistics Services in Saudi Arabia',
    description:
      'YAS Logistics KSA provides road transport, sea freight, air freight, freight forwarding and customs clearance services, connecting Saudi Arabia with markets worldwide.',
    image: `${CANONICAL_ORIGIN}/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.webp`,
    status: 200,
    robots: 'index, follow',
  },
  '/about': {
    title: 'About Us | YAS Logistics KSA',
    description:
      'Learn how YAS Logistics KSA connects Saudi Arabia with international trade corridors through coordinated road, sea, air freight and customs clearance.',
    image: `${CANONICAL_ORIGIN}/images/cargo-ship-and-crane-at-port.webp`,
    status: 200,
    robots: 'index, follow',
  },
  '/services': {
    title: 'Freight & Customs Services | YAS Logistics KSA',
    description:
      'Explore Road Freight, Sea Freight, Air Freight and Customs Clearance services from YAS Logistics KSA for local and international cargo movement.',
    image: `${CANONICAL_ORIGIN}/images/services-cargo-hero.webp`,
    status: 200,
    robots: 'index, follow',
  },
  '/downloads': {
    title: 'Downloads & Resource Centre | YAS Logistics KSA',
    description:
      'Access YAS Logistics KSA company profiles, service brochures, certificates, vendor registration documents and shipment forms.',
    image: `${CANONICAL_ORIGIN}/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.webp`,
    status: 200,
    robots: 'index, follow',
  },
  '/contact': {
    title: 'Contact Us & Request a Freight Quote | YAS Logistics KSA',
    description:
      'Contact YAS Logistics KSA in Jeddah for freight quotes, shipment inquiries, road, sea and air cargo coordination, and customs clearance support.',
    image: `${CANONICAL_ORIGIN}/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.webp`,
    status: 200,
    robots: 'index, follow',
  },
};

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function renderRouteHtml(baseHtml, reqPath) {
  const normalized =
    reqPath !== '/' && reqPath.endsWith('/') ? reqPath.slice(0, -1) : reqPath;
  const meta = SEO_ROUTE_META[normalized] || {
    title: 'Page Not Found | YAS Logistics KSA',
    description: 'The requested page could not be found on YAS Logistics KSA.',
    image: `${CANONICAL_ORIGIN}/images/cargo-truck-driving-past-cargo-ship-airplane-sunset.webp`,
    status: normalized.startsWith('/error/') ? 200 : 404,
    robots: 'noindex, nofollow',
  };
  const canonicalUrl = `${CANONICAL_ORIGIN}${normalized === '/' ? '/' : normalized}`;
  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeImage = escapeHtmlAttr(meta.image);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);

  const html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"[^>]*>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="robots"[^>]*>/i,
      `<meta name="robots" content="${meta.robots}" />`
    )
    .replace(
      /<link\s+rel="canonical"[^>]*>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"[^>]*>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"[^>]*>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:url"[^>]*>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:image"[^>]*>/i,
      `<meta property="og:image" content="${safeImage}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[^>]*>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[^>]*>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"[^>]*>/i,
      `<meta name="twitter:image" content="${safeImage}" />`
    );

  return { status: meta.status, html };
}

if (fs.existsSync(frontendDistPath)) {
  app.use(
    '/assets',
    express.static(path.join(frontendDistPath, 'assets'), {
      maxAge: '1y',
      immutable: true,
    })
  );
  app.use(
    '/images',
    express.static(path.join(frontendDistPath, 'images'), {
      maxAge: '30d',
    })
  );
  app.use(
    '/fonts',
    express.static(path.join(frontendDistPath, 'fonts'), {
      maxAge: '30d',
    })
  );
  app.use(express.static(frontendDistPath, { index: false }));

  app.get('*', (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    const indexPath = path.join(frontendDistPath, 'index.html');
    try {
      const baseHtml = fs.readFileSync(indexPath, 'utf8');
      const { status, html } = renderRouteHtml(baseHtml, req.path);
      return res.status(status).type('html').send(html);
    } catch {
      return res.sendFile(indexPath);
    }
  });
} else {
  app.get('/', (req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'YAS Logistics KSA API',
      environment: NODE_ENV,
      message: 'Backend is running. Upload frontend/dist or serve the frontend separately.',
    });
  });
}

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({
    status: 'error',
    message: NODE_ENV === 'production' ? 'Internal server error' : err.message,
  });
});

app.listen(PORT, HOST, () => {
  console.log(`YAS Logistics KSA API running on http://${HOST}:${PORT} (${NODE_ENV})`);
});
