import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import {
  createDefaultSiteData,
  createDefaultSliders,
  createDefaultSocial,
  createDefaultFaq,
  createDefaultLegal,
  createDefaultTeam,
  createDefaultAnnouncement,
  createDefaultNewArrivals,
  createDefaultNavigation,
} from './server/defaultData.ts';
import {
  getEmailConfigStatus,
  sendInquiryEmail,
  sendTestEmail,
} from './server/email.ts';
import type {
  SiteData,
  InquiryItem,
  CategoryItem,
  ProductItem,
  ServiceItem,
  ProductAvailability,
  CategoryIconKey,
  InquiryStatus,
  SocialPlatformKey,
  LegalDocument,
  NavLinkItem,
} from './src/types.ts';

dotenv.config();

interface AdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

interface StoreFile {
  site: SiteData;
  inquiries: InquiryItem[];
  adminCredential: AdminCredential | null;
}

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Store persistence
// ---------------------------------------------------------------------------
function readStore(): StoreFile {
  if (!fs.existsSync(STORE_PATH)) {
    const initial: StoreFile = {
      site: createDefaultSiteData(),
      inquiries: [],
      adminCredential: null,
    };
    writeStore(initial);
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  const parsed = JSON.parse(raw) as Partial<StoreFile>;
  const site = parsed.site ?? createDefaultSiteData();
  const defaultSliders = createDefaultSliders();
  if (!site.home.sliders) {
    site.home.sliders = defaultSliders;
  } else {
    site.home.sliders = {
      ...defaultSliders,
      ...site.home.sliders,
      videoSlides: Array.isArray(site.home.sliders.videoSlides)
        ? site.home.sliders.videoSlides
        : defaultSliders.videoSlides,
    };
  }
  if (!site.social) {
    site.social = createDefaultSocial();
  }
  if (!site.faq) {
    site.faq = createDefaultFaq();
  }
  const defaultLegal = createDefaultLegal();
  if (!site.legal) {
    site.legal = defaultLegal;
  } else {
    site.legal = {
      privacyPolicy: site.legal.privacyPolicy ?? defaultLegal.privacyPolicy,
      termsAndConditions: site.legal.termsAndConditions ?? defaultLegal.termsAndConditions,
      cookiePolicy: site.legal.cookiePolicy ?? defaultLegal.cookiePolicy,
    };
  }
  if (!site.team) {
    site.team = createDefaultTeam();
  }
  if (!site.announcement) {
    site.announcement = createDefaultAnnouncement();
  }
  if (!site.newArrivals) {
    site.newArrivals = createDefaultNewArrivals();
  }
  if (!site.navigation) {
    site.navigation = createDefaultNavigation();
  }
  return {
    site,
    inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
    adminCredential: parsed.adminCredential ?? null,
  };
}

function writeStore(store: StoreFile): void {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, STORE_PATH);
  try {
    fs.chmodSync(STORE_PATH, 0o600);
  } catch {
    // ignore chmod restrictions on virtual filesystems
  }
}

let store: StoreFile = readStore();

// ---------------------------------------------------------------------------
// Security & validation helpers
// ---------------------------------------------------------------------------
function getEnvPasscode(): string {
  const val = process.env.ADMIN_PASSCODE ?? '';
  return val.trim();
}

function isUsingEnvPasscode(): boolean {
  return getEnvPasscode().length > 0;
}

function isAdminConfigured(): boolean {
  return isUsingEnvPasscode() || store.adminCredential !== null;
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPassword(input: string): boolean {
  if (typeof input !== 'string' || input.length === 0 || input.length > 128) return false;
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    return safeEqualString(input, envPass);
  }
  if (!store.adminCredential) return false;
  const derived = hashPassword(input, store.adminCredential.salt).hash;
  return safeEqualString(derived, store.adminCredential.hash);
}

// In-memory Bearer token sessions (8-hour TTL, bounded count)
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const MAX_SESSIONS = 10;
const MAX_INQUIRIES = 500;
const MAX_UPLOAD_FILES = 300;
const sessions = new Map<string, number>();

function createSession(): string {
  const now = Date.now();
  for (const [k, exp] of sessions) {
    if (now > exp) sessions.delete(k);
  }
  while (sessions.size >= MAX_SESSIONS) {
    const oldest = sessions.keys().next().value;
    if (!oldest) break;
    sessions.delete(oldest);
  }
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, now + SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token.length > 0 && token.length <= 128 ? token : null;
}

function isAuthenticated(req: Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;
  const exp = sessions.get(token);
  if (!exp) return false;
  if (Date.now() > exp) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isAuthenticated(req)) {
    res.status(401).json({ error: 'Admin sign-in required.' });
    return;
  }
  next();
}

function verifySameOrigin(req: Request, res: Response, next: NextFunction): void {
  const originHeader = req.headers.origin;
  if (!originHeader || typeof originHeader !== 'string') {
    next();
    return;
  }
  try {
    const originHost = new URL(originHeader).host.toLowerCase();
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const envUrl = (process.env.APP_URL || '').trim();
    const envHost = /^https?:\/\//i.test(envUrl) ? new URL(envUrl).host.toLowerCase() : '';
    if (originHost && (originHost === expectedHost || (envHost && originHost === envHost))) {
      next();
      return;
    }
  } catch {
    // fall through to reject malformed origin
  }
  res.status(403).json({ error: 'Cross-origin request blocked.' });
}

// Simple in-memory rate limiter with periodic cleanup
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [k, exp] of sessions) {
    if (now > exp) sessions.delete(k);
  }
  for (const [k, bucket] of rateBuckets) {
    if (now > bucket.resetAt) rateBuckets.delete(k);
  }
}, 10 * 60 * 1000);
cleanupTimer.unref();

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, maxLen);
}

function sanitizeSingleLine(val: unknown, maxLen: number): string {
  return sanitizeText(val, maxLen).replace(/[\r\n]+/g, ' ').trim();
}

function sanitizeSafeUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim().slice(0, 500);
  if (!trimmed) return '';
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) return '';
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return '';
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function ensureUploadCapacity(): boolean {
  try {
    const files = fs.readdirSync(UPLOAD_DIR);
    return files.length < MAX_UPLOAD_FILES;
  } catch {
    return true;
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || `item-${Date.now()}`;
}

const VALID_ICONS = new Set<CategoryIconKey>([
  'leaf',
  'flame',
  'wind',
  'scroll',
  'sparkles',
  'coffee',
  'package',
  'shield',
  'store',
  'droplet',
]);

const VALID_AVAILABILITY = new Set<ProductAvailability>(['in_stock', 'low_stock', 'call_ahead']);
const VALID_INQUIRY_STATUS = new Set<InquiryStatus>(['new', 'contacted', 'archived']);
const VALID_SOCIAL_PLATFORMS = new Set<SocialPlatformKey>([
  'facebook',
  'instagram',
  'youtube',
  'tiktok',
  'x',
  'linkedin',
  'whatsapp',
]);

function sanitizeLegalDocument(input: unknown, fallback: LegalDocument): LegalDocument {
  const obj = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const sections = Array.isArray(obj.sections)
    ? obj.sections.slice(0, 25).map((s: Record<string, unknown>, idx: number) => ({
        id: sanitizeText(s?.id, 60) || `sec-${Date.now()}-${idx}`,
        heading: sanitizeText(s?.heading, 160),
        body: sanitizeText(s?.body, 4000),
      }))
    : fallback.sections;
  return {
    title: sanitizeText(obj.title, 120) || fallback.title,
    subtitle: sanitizeText(obj.subtitle, 360),
    lastUpdated: sanitizeText(obj.lastUpdated, 60) || fallback.lastUpdated,
    sections,
  };
}

// ---------------------------------------------------------------------------
// App setup
// ---------------------------------------------------------------------------
async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (iframe-friendly for preview environment)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    res.setHeader('X-DNS-Prefetch-Control', 'off');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Content-Security-Policy', "object-src 'none'; base-uri 'self'; form-action 'self';");
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    if (req.path === '/ktownadmin' || req.path.startsWith('/ktownadmin/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('Pragma', 'no-cache');
    }
    next();
  });

  // Admin API hardening: disable caching, indexing, and cross-origin mutations
  app.use('/api/admin', (req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      verifySameOrigin(req, res, next);
      return;
    }
    next();
  });

  // Upload endpoints need larger limits only on those routes; all others stay compact
  app.use('/api/admin/upload', express.json({ limit: '4mb' }));
  app.use(
    '/api/admin/upload-video',
    express.raw({
      type: ['video/mp4', 'video/webm', 'video/quicktime', 'application/octet-stream'],
      limit: '25mb',
    }),
  );
  app.use(express.json({ limit: '512kb' }));

  const UPLOAD_MIME_MAP: Record<string, string> = {
    png: 'image/png',
    jpg: 'image/jpeg',
    webp: 'image/webp',
    mp4: 'video/mp4',
    webm: 'video/webm',
    mov: 'video/quicktime',
  };

  // Serve validated uploaded images and videos safely
  app.get('/uploads/:filename', (req, res) => {
    const rawName = String(req.params.filename || '');
    const extMatch = /^[a-f0-9-]+\.(png|jpg|webp|mp4|webm|mov)$/i.exec(rawName);
    if (!extMatch) {
      res.status(400).end();
      return;
    }
    const resolved = path.resolve(UPLOAD_DIR, rawName);
    if (!resolved.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).end();
      return;
    }
    const mime = UPLOAD_MIME_MAP[extMatch[1].toLowerCase()];
    if (mime) res.setHeader('Content-Type', mime);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    res.sendFile(resolved);
  });

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------
  app.get('/api/site', (_req, res) => {
    res.json(store.site);
  });

  app.post('/api/inquiries', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`inquiry:${ip}`, 10, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many inquiries submitted. Please try again in a few minutes.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
    const name = sanitizeSingleLine(body.name, 120);
    const businessName = sanitizeSingleLine(body.businessName, 140);
    const email = sanitizeSingleLine(body.email, 160);
    const phone = sanitizeSingleLine(body.phone, 40);
    const inquiryType = sanitizeSingleLine(body.inquiryType, 80) || 'General Wholesale Inquiry';
    const productRef = sanitizeSingleLine(body.productRef, 160);
    const message = sanitizeText(body.message, 2000);
    const ageConfirmed = body.ageConfirmed === true;

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!ageConfirmed) {
      res.status(400).json({ error: 'Please confirm that you are 21+ and inquiring for wholesale purposes.' });
      return;
    }

    const inquiry: InquiryItem = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      name,
      businessName,
      email,
      phone,
      inquiryType,
      productRef,
      message,
      ageConfirmed,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    // Always persist to the Admin Inquiries list immediately
    store.inquiries.unshift(inquiry);
    if (store.inquiries.length > MAX_INQUIRIES) {
      store.inquiries = store.inquiries.slice(0, MAX_INQUIRIES);
    }
    writeStore(store);

    // Send formatted email notification to Ktownwhole1025@gmail.com (or configured site email)
    const adminUrl = `${getPublicOrigin(req)}/ktownadmin`;
    const mailResult = await sendInquiryEmail(inquiry, {
      businessName: store.site.general.businessName,
      siteContactEmail: store.site.contact.email,
      adminUrl,
    });

    const target = store.inquiries.find((i) => i.id === inquiry.id);
    if (target) {
      target.emailStatus = mailResult.status;
      if (mailResult.sentAt) target.emailSentAt = mailResult.sentAt;
      if (mailResult.error) target.emailError = mailResult.error;
      writeStore(store);
    }

    res.status(201).json({ ok: true, id: inquiry.id, emailStatus: mailResult.status });
  });

  // -------------------------------------------------------------------------
  // Admin Auth API
  // -------------------------------------------------------------------------
  app.get('/api/admin/status', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`status:${ip}`, 60, 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please slow down.' });
      return;
    }
    res.json({
      configured: isAdminConfigured(),
      usingEnvPasscode: isUsingEnvPasscode(),
      authenticated: isAuthenticated(req),
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`setup:${ip}`, 6, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many setup attempts. Please wait and retry.' });
      return;
    }
    if (isAdminConfigured()) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 10 || password.length > 128) {
      res.status(400).json({ error: 'Choose an admin password between 10 and 128 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    store.adminCredential = { salt, hash, createdAt: new Date().toISOString() };
    writeStore(store);

    sessions.clear();
    const token = createSession();
    res.status(201).json({ token, configured: true, usingEnvPasscode: false });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`login:${ip}`, 8, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait 15 minutes before trying again.' });
      return;
    }
    if (!isAdminConfigured()) {
      res.status(409).json({ error: 'Admin password has not been set up yet.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || password.length > 128 || !verifyPassword(password)) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const token = createSession();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`changepw:${ip}`, 6, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many password change attempts. Please wait and retry.' });
      return;
    }
    if (isUsingEnvPasscode()) {
      res.status(400).json({
        error: 'Password is managed via the ADMIN_PASSCODE environment secret. Update it in Secrets settings.',
      });
      return;
    }
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!verifyPassword(currentPassword)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 10 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 10 and 128 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(newPassword);
    store.adminCredential = { salt, hash, createdAt: new Date().toISOString() };
    writeStore(store);
    // Invalidate all existing sessions after password change
    sessions.clear();
    res.json({ ok: true });
  });

  // -------------------------------------------------------------------------
  // Protected Admin Content API
  // -------------------------------------------------------------------------
  app.put('/api/admin/content/:section', requireAdmin, (req, res) => {
    const section = req.params.section;
    const body = req.body ?? {};

    if (section === 'general') {
      store.site.general = {
        businessName: sanitizeText(body.businessName, 120) || store.site.general.businessName,
        tagline: sanitizeText(body.tagline, 120),
        logoUrl: sanitizeSafeUrl(body.logoUrl) || '/assets/aistudio/logo_with_bgc_a8d20d7d.png',
        ageNoticeText: sanitizeText(body.ageNoticeText, 240),
        inStoreOnlyLabel: sanitizeText(body.inStoreOnlyLabel, 140),
        copyrightText: sanitizeText(body.copyrightText, 140),
      };
    } else if (section === 'home') {
      const highlights = Array.isArray(body.highlights)
        ? body.highlights.slice(0, 6).map((h: Record<string, unknown>) => ({
            value: sanitizeText(h?.value, 40),
            label: sanitizeText(h?.label, 60),
            detail: sanitizeText(h?.detail, 140),
          }))
        : store.site.home.highlights;
      const whyChoosePoints = Array.isArray(body.whyChoosePoints)
        ? body.whyChoosePoints.slice(0, 8).map((p: Record<string, unknown>, idx: number) => ({
            number: sanitizeText(p?.number, 10) || String(idx + 1).padStart(2, '0'),
            title: sanitizeText(p?.title, 100),
            description: sanitizeText(p?.description, 400),
          }))
        : store.site.home.whyChoosePoints;
      store.site.home = {
        heroKicker: sanitizeText(body.heroKicker, 120),
        heroTitle: sanitizeText(body.heroTitle, 140),
        heroSubtitle: sanitizeText(body.heroSubtitle, 400),
        primaryCtaText: sanitizeText(body.primaryCtaText, 40) || 'Browse Categories',
        secondaryCtaText: sanitizeText(body.secondaryCtaText, 40) || 'Plan Store Visit',
        highlights,
        sliders: store.site.home.sliders ?? createDefaultSliders(),
        featuredCategoriesHeading: sanitizeText(body.featuredCategoriesHeading, 100),
        featuredCategoriesSubheading: sanitizeText(body.featuredCategoriesSubheading, 260),
        whyChooseHeading: sanitizeText(body.whyChooseHeading, 100),
        whyChooseSubheading: sanitizeText(body.whyChooseSubheading, 260),
        whyChoosePoints,
        ctaHeading: sanitizeText(body.ctaHeading, 100),
        ctaSubheading: sanitizeText(body.ctaSubheading, 260),
        ctaButtonText: sanitizeText(body.ctaButtonText, 40) || 'Contact Us',
      };
    } else if (section === 'sliders') {
      const current = store.site.home.sliders ?? createDefaultSliders();
      const intervalRaw = Number(body.heroIntervalSec);
      const heroIntervalSec = Number.isFinite(intervalRaw)
        ? Math.min(15, Math.max(3, Math.round(intervalRaw)))
        : current.heroIntervalSec;

      const heroSlides = Array.isArray(body.heroSlides)
        ? body.heroSlides.slice(0, 12).map((s: Record<string, unknown>, idx: number) => ({
            id: sanitizeText(s?.id, 60) || `hslide-${Date.now()}-${idx}`,
            kicker: sanitizeText(s?.kicker, 120),
            title: sanitizeText(s?.title, 140),
            subtitle: sanitizeText(s?.subtitle, 360),
            ctaText: sanitizeText(s?.ctaText, 40),
            ctaLink: sanitizeSafeUrl(s?.ctaLink) || '/categories',
            imageUrl: sanitizeSafeUrl(s?.imageUrl),
            enabled: typeof s?.enabled === 'boolean' ? s.enabled : true,
          }))
        : current.heroSlides;

      const topProductsSlides = Array.isArray(body.topProductsSlides)
        ? body.topProductsSlides.slice(0, 20).map((s: Record<string, unknown>, idx: number) => ({
            id: sanitizeText(s?.id, 60) || `tps-${Date.now()}-${idx}`,
            title: sanitizeText(s?.title, 100),
            subtitle: sanitizeText(s?.subtitle, 80),
            meta: sanitizeText(s?.meta, 60),
            imageUrl: sanitizeSafeUrl(s?.imageUrl),
            link: sanitizeSafeUrl(s?.link) || '/categories',
            iconKey: VALID_ICONS.has(s?.iconKey as CategoryIconKey)
              ? (s.iconKey as CategoryIconKey)
              : 'package',
            enabled: typeof s?.enabled === 'boolean' ? s.enabled : true,
          }))
        : current.topProductsSlides;

      const videoIntervalRaw = Number(body.videoSliderIntervalSec);
      const videoSliderIntervalSec = Number.isFinite(videoIntervalRaw)
        ? Math.min(20, Math.max(3, Math.round(videoIntervalRaw)))
        : current.videoSliderIntervalSec;

      const videoSlides = Array.isArray(body.videoSlides)
        ? body.videoSlides.slice(0, 15).map((v: Record<string, unknown>, idx: number) => ({
            id: sanitizeText(v?.id, 60) || `vslide-${Date.now()}-${idx}`,
            title: sanitizeText(v?.title, 120),
            subtitle: sanitizeText(v?.subtitle, 240),
            videoUrl: sanitizeSafeUrl(v?.videoUrl),
            thumbnailUrl: sanitizeSafeUrl(v?.thumbnailUrl),
            enabled: typeof v?.enabled === 'boolean' ? v.enabled : true,
          }))
        : current.videoSlides;

      store.site.home.sliders = {
        showHeroSlider: typeof body.showHeroSlider === 'boolean' ? body.showHeroSlider : current.showHeroSlider,
        heroAutoplay: typeof body.heroAutoplay === 'boolean' ? body.heroAutoplay : current.heroAutoplay,
        heroIntervalSec,
        heroSlides,
        showTopProductsSlider:
          typeof body.showTopProductsSlider === 'boolean'
            ? body.showTopProductsSlider
            : current.showTopProductsSlider,
        topProductsHeading: sanitizeText(body.topProductsHeading, 100) || 'Top Selling Products',
        topProductsSubheading: sanitizeText(body.topProductsSubheading, 240),
        topProductsAutoplay:
          typeof body.topProductsAutoplay === 'boolean'
            ? body.topProductsAutoplay
            : current.topProductsAutoplay,
        topProductsSlides,
        showCategoriesSlider:
          typeof body.showCategoriesSlider === 'boolean'
            ? body.showCategoriesSlider
            : current.showCategoriesSlider,
        categoriesSliderHeading: sanitizeText(body.categoriesSliderHeading, 100) || 'Shop by Category',
        categoriesSliderSubheading: sanitizeText(body.categoriesSliderSubheading, 240),
        categoriesSliderAutoplay:
          typeof body.categoriesSliderAutoplay === 'boolean'
            ? body.categoriesSliderAutoplay
            : current.categoriesSliderAutoplay,
        showVideoSlider:
          typeof body.showVideoSlider === 'boolean'
            ? body.showVideoSlider
            : current.showVideoSlider,
        videoSliderHeading: sanitizeText(body.videoSliderHeading, 100) || 'Warehouse & Product Videos',
        videoSliderSubheading: sanitizeText(body.videoSliderSubheading, 240),
        videoSliderAutoplay:
          typeof body.videoSliderAutoplay === 'boolean'
            ? body.videoSliderAutoplay
            : current.videoSliderAutoplay,
        videoSliderIntervalSec,
        videoSlides,
      };
    } else if (section === 'about') {
      const storyParagraphs = Array.isArray(body.storyParagraphs)
        ? body.storyParagraphs.slice(0, 10).map((p: unknown) => sanitizeText(p, 1200)).filter(Boolean)
        : store.site.about.storyParagraphs;
      const values = Array.isArray(body.values)
        ? body.values.slice(0, 8).map((v: Record<string, unknown>) => ({
            title: sanitizeText(v?.title, 80),
            description: sanitizeText(v?.description, 320),
          }))
        : store.site.about.values;
      const coverageAreas = Array.isArray(body.coverageAreas)
        ? body.coverageAreas.slice(0, 20).map((a: unknown) => sanitizeText(a, 80)).filter(Boolean)
        : store.site.about.coverageAreas;
      store.site.about = {
        heroHeading: sanitizeText(body.heroHeading, 140),
        heroSubheading: sanitizeText(body.heroSubheading, 340),
        storyTitle: sanitizeText(body.storyTitle, 120),
        storyParagraphs,
        missionTitle: sanitizeText(body.missionTitle, 60),
        missionText: sanitizeText(body.missionText, 500),
        visionTitle: sanitizeText(body.visionTitle, 60),
        visionText: sanitizeText(body.visionText, 500),
        valuesHeading: sanitizeText(body.valuesHeading, 80),
        values,
        complianceTitle: sanitizeText(body.complianceTitle, 100),
        complianceText: sanitizeText(body.complianceText, 900),
        coverageHeading: sanitizeText(body.coverageHeading, 80),
        coverageAreas,
      };
    } else if (section === 'services') {
      const processSteps = Array.isArray(body.processSteps)
        ? body.processSteps.slice(0, 8).map((s: Record<string, unknown>, idx: number) => ({
            number: sanitizeText(s?.number, 10) || String(idx + 1).padStart(2, '0'),
            title: sanitizeText(s?.title, 100),
            description: sanitizeText(s?.description, 300),
          }))
        : store.site.services.processSteps;
      store.site.services = {
        ...store.site.services,
        heroHeading: sanitizeText(body.heroHeading, 140),
        heroSubheading: sanitizeText(body.heroSubheading, 340),
        processHeading: sanitizeText(body.processHeading, 100),
        processSubheading: sanitizeText(body.processSubheading, 260),
        processSteps,
        bottomNote: sanitizeText(body.bottomNote, 300),
      };
    } else if (section === 'contact') {
      const latNum = Number(body.latitude);
      const lngNum = Number(body.longitude);
      const safeLat = Number.isFinite(latNum) && latNum >= -90 && latNum <= 90 ? latNum : store.site.contact.latitude;
      const safeLng = Number.isFinite(lngNum) && lngNum >= -180 && lngNum <= 180 ? lngNum : store.site.contact.longitude;
      const hours = Array.isArray(body.hours)
        ? body.hours.slice(0, 10).map((h: Record<string, unknown>) => ({
            days: sanitizeText(h?.days, 60),
            hours: sanitizeText(h?.hours, 60),
          }))
        : store.site.contact.hours;
      store.site.contact = {
        heroHeading: sanitizeText(body.heroHeading, 140),
        heroSubheading: sanitizeText(body.heroSubheading, 340),
        streetAddress: sanitizeText(body.streetAddress, 180),
        city: sanitizeText(body.city, 80),
        state: sanitizeText(body.state, 40),
        zipCode: sanitizeText(body.zipCode, 20),
        country: sanitizeText(body.country, 60) || 'USA',
        addressNote: sanitizeText(body.addressNote, 240),
        latitude: safeLat,
        longitude: safeLng,
        phone: sanitizeText(body.phone, 40),
        secondaryPhone: sanitizeText(body.secondaryPhone, 40),
        email: sanitizeText(body.email, 120),
        salesEmail: sanitizeText(body.salesEmail, 120),
        hours,
        pickupNote: sanitizeText(body.pickupNote, 320),
        directionsNote: sanitizeText(body.directionsNote, 320),
        googleMapsUrl:
          sanitizeSafeUrl(body.googleMapsUrl) ||
          `https://www.google.com/maps/search/?api=1&query=${safeLat},${safeLng}`,
      };
    } else if (section === 'seo') {
      store.site.seo = {
        metaTitle: sanitizeText(body.metaTitle, 100),
        metaDescription: sanitizeText(body.metaDescription, 220),
        keywords: sanitizeText(body.keywords, 320),
        serviceArea: sanitizeText(body.serviceArea, 120),
        priceRange: sanitizeText(body.priceRange, 10) || '$$',
        openingHoursSchema: sanitizeText(body.openingHoursSchema, 160),
        ogImageUrl: sanitizeSafeUrl(body.ogImageUrl) || '/assets/aistudio/logo_with_bgc_a8d20d7d.png',
      };
    } else if (section === 'social') {
      const current = store.site.social ?? createDefaultSocial();
      const links = Array.isArray(body.links)
        ? body.links.slice(0, 15).map((l: Record<string, unknown>, idx: number) => {
            const platform = VALID_SOCIAL_PLATFORMS.has(l?.platform as SocialPlatformKey)
              ? (l.platform as SocialPlatformKey)
              : 'facebook';
            return {
              id: sanitizeText(l?.id, 60) || `soc-${Date.now()}-${idx}`,
              platform,
              label: sanitizeSingleLine(l?.label, 60) || platform,
              url: (() => {
                const raw = typeof l?.url === 'string' ? l.url.trim() : '';
                if (!raw) return '';
                if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/.*)?$/.test(raw)) {
                  return sanitizeSafeUrl(`https://${raw}`);
                }
                return sanitizeSafeUrl(raw);
              })(),
              enabled: typeof l?.enabled === 'boolean' ? l.enabled : true,
            };
          })
        : current.links;
      store.site.social = {
        showIcons: typeof body.showIcons === 'boolean' ? body.showIcons : current.showIcons,
        showInFooter: typeof body.showInFooter === 'boolean' ? body.showInFooter : current.showInFooter,
        showInContact: typeof body.showInContact === 'boolean' ? body.showInContact : current.showInContact,
        links,
      };
    } else if (section === 'faq') {
      const current = store.site.faq ?? createDefaultFaq();
      const items = Array.isArray(body.items)
        ? body.items.slice(0, 30).map((f: Record<string, unknown>, idx: number) => ({
            id: sanitizeText(f?.id, 60) || `faq-${Date.now()}-${idx}`,
            question: sanitizeText(f?.question, 240),
            answer: sanitizeText(f?.answer, 1600),
            enabled: typeof f?.enabled === 'boolean' ? f.enabled : true,
          }))
        : current.items;
      store.site.faq = {
        showSection: typeof body.showSection === 'boolean' ? body.showSection : current.showSection,
        heading: sanitizeText(body.heading, 120) || 'Frequently Asked Questions',
        subheading: sanitizeText(body.subheading, 300),
        items,
      };
    } else if (section === 'legal') {
      const current = store.site.legal ?? createDefaultLegal();
      store.site.legal = {
        privacyPolicy: sanitizeLegalDocument(body.privacyPolicy, current.privacyPolicy),
        termsAndConditions: sanitizeLegalDocument(body.termsAndConditions, current.termsAndConditions),
        cookiePolicy: sanitizeLegalDocument(body.cookiePolicy, current.cookiePolicy),
      };
    } else if (section === 'team') {
      const current = store.site.team ?? createDefaultTeam();
      const founderRaw = (body.founder && typeof body.founder === 'object'
        ? body.founder
        : {}) as Record<string, unknown>;
      const members = Array.isArray(body.members)
        ? body.members.slice(0, 40).map((m: Record<string, unknown>, idx: number) => ({
            id: sanitizeText(m?.id, 60) || `tm-${Date.now()}-${idx}`,
            name: sanitizeText(m?.name, 100),
            role: sanitizeText(m?.role, 100),
            bio: sanitizeText(m?.bio, 400),
            photoUrl: sanitizeSafeUrl(m?.photoUrl),
            enabled: typeof m?.enabled === 'boolean' ? m.enabled : true,
          }))
        : current.members;
      store.site.team = {
        heroHeading: sanitizeText(body.heroHeading, 140) || current.heroHeading,
        heroSubheading: sanitizeText(body.heroSubheading, 360),
        founder: {
          showFounder:
            typeof founderRaw.showFounder === 'boolean'
              ? founderRaw.showFounder
              : current.founder.showFounder,
          name: sanitizeText(founderRaw.name, 100),
          role: sanitizeText(founderRaw.role, 100),
          photoUrl: sanitizeSafeUrl(founderRaw.photoUrl),
          quote: sanitizeText(founderRaw.quote, 500),
          bio: sanitizeText(founderRaw.bio, 1200),
        },
        showTeamSection:
          typeof body.showTeamSection === 'boolean'
            ? body.showTeamSection
            : current.showTeamSection,
        teamHeading: sanitizeText(body.teamHeading, 120) || 'Our Team',
        teamSubheading: sanitizeText(body.teamSubheading, 300),
        members,
      };
    } else if (section === 'announcement') {
      const current = store.site.announcement ?? createDefaultAnnouncement();
      store.site.announcement = {
        enabled: typeof body.enabled === 'boolean' ? body.enabled : current.enabled,
        text: sanitizeText(body.text, 220),
        linkText: sanitizeText(body.linkText, 40),
        linkUrl: sanitizeSafeUrl(body.linkUrl) || '/categories',
      };
    } else if (section === 'newArrivals') {
      const current = store.site.newArrivals ?? createDefaultNewArrivals();
      store.site.newArrivals = {
        showSection:
          typeof body.showSection === 'boolean'
            ? body.showSection
            : current.showSection,
        heading: sanitizeText(body.heading, 120) || 'New Arrivals & Featured Restocks',
        subheading: sanitizeText(body.subheading, 300),
      };
    } else if (section === 'navigation') {
      const current = store.site.navigation ?? createDefaultNavigation();
      const sanitizeNavList = (input: unknown, fallback: NavLinkItem[], max: number, prefix: string): NavLinkItem[] => {
        if (!Array.isArray(input)) return fallback;
        const result: NavLinkItem[] = [];
        for (let idx = 0; idx < Math.min(input.length, max); idx += 1) {
          const item = input[idx] as Record<string, unknown> | undefined;
          const label = sanitizeSingleLine(item?.label, 50);
          const rawUrl = typeof item?.url === 'string' ? item.url.trim() : '';
          const normalizedUrl =
            rawUrl && /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/.*)?$/.test(rawUrl)
              ? `https://${rawUrl}`
              : rawUrl;
          const url = sanitizeSafeUrl(normalizedUrl);
          if (!label || !url) continue;
          result.push({
            id: sanitizeSingleLine(item?.id, 60) || `${prefix}-${Date.now()}-${idx}`,
            label,
            url,
            enabled: typeof item?.enabled === 'boolean' ? item.enabled : true,
            openInNewTab: typeof item?.openInNewTab === 'boolean' ? item.openInNewTab : false,
          });
        }
        return result;
      };
      store.site.navigation = {
        headerLinks: sanitizeNavList(body.headerLinks, current.headerLinks, 12, 'nav'),
        footerLinks: sanitizeNavList(body.footerLinks, current.footerLinks, 15, 'ftr'),
        legalLinks: sanitizeNavList(body.legalLinks, current.legalLinks, 8, 'lgl'),
      };
    } else {
      res.status(400).json({ error: 'Unknown content section.' });
      return;
    }

    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json(store.site);
  });

  // Categories CRUD
  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(body.name, 80);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const iconKey = VALID_ICONS.has(body.iconKey) ? (body.iconKey as CategoryIconKey) : 'package';
    const item: CategoryItem = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      slug: sanitizeText(body.slug, 60) ? slugify(body.slug) : slugify(name),
      name,
      shortDescription: sanitizeText(body.shortDescription, 220),
      imageUrl: sanitizeSafeUrl(body.imageUrl),
      iconKey,
      sortOrder: Number.isFinite(Number(body.sortOrder))
        ? Number(body.sortOrder)
        : store.site.categories.length + 1,
      featured: Boolean(body.featured ?? true),
    };
    store.site.categories.push(item);
    store.site.categories.sort((a, b) => a.sortOrder - b.sortOrder);
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.status(201).json(item);
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const idx = store.site.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const existing = store.site.categories[idx];
    const body = req.body ?? {};
    const name = sanitizeText(body.name, 80) || existing.name;
    const iconKey = VALID_ICONS.has(body.iconKey) ? (body.iconKey as CategoryIconKey) : existing.iconKey;
    const updated: CategoryItem = {
      ...existing,
      name,
      slug: sanitizeText(body.slug, 60) ? slugify(body.slug) : slugify(name),
      shortDescription: sanitizeText(body.shortDescription, 220),
      imageUrl: body.imageUrl === '' ? '' : sanitizeSafeUrl(body.imageUrl) || existing.imageUrl,
      iconKey,
      sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : existing.sortOrder,
      featured: typeof body.featured === 'boolean' ? body.featured : existing.featured,
    };
    store.site.categories[idx] = updated;
    store.site.categories.sort((a, b) => a.sortOrder - b.sortOrder);
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json(updated);
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const exists = store.site.categories.some((c) => c.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    store.site.categories = store.site.categories.filter((c) => c.id !== id);
    store.site.products = store.site.products.filter((p) => p.categoryId !== id);
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json({ ok: true });
  });

  // Products CRUD
  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(body.name, 120);
    const categoryId = sanitizeText(body.categoryId, 60);
    if (!name || !categoryId) {
      res.status(400).json({ error: 'Product name and category are required.' });
      return;
    }
    if (!store.site.categories.some((c) => c.id === categoryId)) {
      res.status(400).json({ error: 'Selected category does not exist.' });
      return;
    }
    const availability = VALID_AVAILABILITY.has(body.availability)
      ? (body.availability as ProductAvailability)
      : 'in_stock';
    const item: ProductItem = {
      id: `prd-${crypto.randomUUID().slice(0, 8)}`,
      categoryId,
      sku: sanitizeText(body.sku, 40) || `KT-${Math.floor(1000 + Math.random() * 9000)}`,
      name,
      brand: sanitizeText(body.brand, 80),
      packSize: sanitizeText(body.packSize, 100),
      description: sanitizeText(body.description, 400),
      imageUrl: sanitizeSafeUrl(body.imageUrl),
      availability,
      featured: Boolean(body.featured),
      isNew: Boolean(body.isNew),
    };
    store.site.products.unshift(item);
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.status(201).json(item);
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = store.site.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = store.site.products[idx];
    const body = req.body ?? {};
    const categoryId = sanitizeText(body.categoryId, 60) || existing.categoryId;
    if (!store.site.categories.some((c) => c.id === categoryId)) {
      res.status(400).json({ error: 'Selected category does not exist.' });
      return;
    }
    const availability = VALID_AVAILABILITY.has(body.availability)
      ? (body.availability as ProductAvailability)
      : existing.availability;
    const updated: ProductItem = {
      ...existing,
      categoryId,
      sku: sanitizeText(body.sku, 40) || existing.sku,
      name: sanitizeText(body.name, 120) || existing.name,
      brand: sanitizeText(body.brand, 80),
      packSize: sanitizeText(body.packSize, 100),
      description: sanitizeText(body.description, 400),
      imageUrl: body.imageUrl === '' ? '' : sanitizeSafeUrl(body.imageUrl) || existing.imageUrl,
      availability,
      featured: typeof body.featured === 'boolean' ? body.featured : existing.featured,
      isNew: typeof body.isNew === 'boolean' ? body.isNew : existing.isNew,
    };
    store.site.products[idx] = updated;
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json(updated);
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const exists = store.site.products.some((p) => p.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    store.site.products = store.site.products.filter((p) => p.id !== id);
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json({ ok: true });
  });

  // Services CRUD
  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const title = sanitizeText(body.title, 120);
    if (!title) {
      res.status(400).json({ error: 'Service title is required.' });
      return;
    }
    const details = Array.isArray(body.details)
      ? body.details.slice(0, 8).map((d: unknown) => sanitizeText(d, 180)).filter(Boolean)
      : [];
    const item: ServiceItem = {
      id: `srv-${crypto.randomUUID().slice(0, 8)}`,
      number: sanitizeText(body.number, 10) || String(store.site.services.items.length + 1).padStart(2, '0'),
      title,
      description: sanitizeText(body.description, 450),
      details,
      highlight: sanitizeText(body.highlight, 40) || undefined,
    };
    store.site.services.items.push(item);
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.status(201).json(item);
  });

  app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
    const idx = store.site.services.items.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    const existing = store.site.services.items[idx];
    const body = req.body ?? {};
    const details = Array.isArray(body.details)
      ? body.details.slice(0, 8).map((d: unknown) => sanitizeText(d, 180)).filter(Boolean)
      : existing.details;
    const updated: ServiceItem = {
      ...existing,
      number: sanitizeText(body.number, 10) || existing.number,
      title: sanitizeText(body.title, 120) || existing.title,
      description: sanitizeText(body.description, 450),
      details,
      highlight: sanitizeText(body.highlight, 40) || undefined,
    };
    store.site.services.items[idx] = updated;
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json(updated);
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const exists = store.site.services.items.some((s) => s.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    store.site.services.items = store.site.services.items.filter((s) => s.id !== id);
    store.site.updatedAt = new Date().toISOString();
    writeStore(store);
    res.json({ ok: true });
  });

  // Inquiries Inbox
  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    res.json(store.inquiries);
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const idx = store.inquiries.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    const status = req.body?.status;
    if (!VALID_INQUIRY_STATUS.has(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    store.inquiries[idx].status = status;
    writeStore(store);
    res.json(store.inquiries[idx]);
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    store.inquiries = store.inquiries.filter((i) => i.id !== req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/email/status', requireAdmin, (_req, res) => {
    res.json(getEmailConfigStatus(store.site.contact.email));
  });

  app.post('/api/admin/email/test', requireAdmin, async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`emailtest:${ip}`, 5, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many test emails sent. Please wait a few minutes.' });
      return;
    }
    const result = await sendTestEmail({
      businessName: store.site.general.businessName,
      siteContactEmail: store.site.contact.email,
      adminUrl: `${getPublicOrigin(req)}/ktownadmin`,
    });
    if (!result.ok) {
      res.status(400).json({ error: result.error || 'Could not send test email.', recipient: result.recipient });
      return;
    }
    res.json({ ok: true, recipient: result.recipient });
  });

  app.post('/api/admin/inquiries/:id/resend-email', requireAdmin, async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`resend:${ip}`, 15, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many resend attempts. Please wait a few minutes.' });
      return;
    }
    const idx = store.inquiries.findIndex((i) => i.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    const inquiry = store.inquiries[idx];
    const mailResult = await sendInquiryEmail(inquiry, {
      businessName: store.site.general.businessName,
      siteContactEmail: store.site.contact.email,
      adminUrl: `${getPublicOrigin(req)}/ktownadmin`,
    });
    inquiry.emailStatus = mailResult.status;
    if (mailResult.sentAt) inquiry.emailSentAt = mailResult.sentAt;
    inquiry.emailError = mailResult.error;
    writeStore(store);

    if (mailResult.status !== 'sent') {
      res.status(400).json({
        error: mailResult.error || 'Could not send inquiry email.',
        inquiry,
      });
      return;
    }
    res.json({ ok: true, inquiry, recipient: mailResult.recipient });
  });

  // Image Upload (strict magic-byte check + size limit + path confinement + rate limit)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`upload:${ip}`, 30, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Upload limit reached. Please wait a few minutes.' });
      return;
    }
    if (!ensureUploadCapacity()) {
      res.status(507).json({ error: 'Upload storage capacity reached.' });
      return;
    }
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, or WebP images are supported.' });
      return;
    }
    const declaredType = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 2.5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 2.5 MB.' });
      return;
    }

    // Verify magic bytes match declared format
    let ext: 'png' | 'jpg' | 'webp' | null = null;
    if (
      declaredType === 'png' &&
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      ext = 'png';
    } else if (
      declaredType === 'jpeg' &&
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    ) {
      ext = 'jpg';
    } else if (
      declaredType === 'webp' &&
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
      ext = 'webp';
    }

    if (!ext) {
      res.status(400).json({ error: 'Uploaded file header does not match a valid image format.' });
      return;
    }

    const fileName = `${crypto.randomUUID()}.${ext}`;
    const destPath = path.resolve(UPLOAD_DIR, fileName);
    if (!destPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(destPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // Video Upload (strict container magic-byte check + 25 MB limit + path confinement + rate limit)
  app.post('/api/admin/upload-video', requireAdmin, (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`upload:${ip}`, 30, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Upload limit reached. Please wait a few minutes.' });
      return;
    }
    if (!ensureUploadCapacity()) {
      res.status(507).json({ error: 'Upload storage capacity reached.' });
      return;
    }
    const buffer = req.body;
    if (!Buffer.isBuffer(buffer) || buffer.length < 16 || buffer.length > 25 * 1024 * 1024) {
      res.status(400).json({ error: 'Upload a valid MP4, WebM, or MOV video under 25 MB.' });
      return;
    }

    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    let ext: 'mp4' | 'webm' | 'mov' | null = null;

    // WebM / Matroska EBML header: 1A 45 DF A3
    if (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    ) {
      ext = 'webm';
    } else if (buffer.toString('ascii', 4, 8) === 'ftyp') {
      // ISO Base Media (MP4 / QuickTime MOV)
      const brand = buffer.toString('ascii', 8, 12);
      if (brand === 'qt  ' || contentType.includes('quicktime')) {
        ext = 'mov';
      } else {
        ext = 'mp4';
      }
    }

    if (!ext) {
      res.status(400).json({ error: 'Unsupported video format. Please upload MP4, WebM, or MOV.' });
      return;
    }

    const fileName = `${crypto.randomUUID()}.${ext}`;
    const destPath = path.resolve(UPLOAD_DIR, fileName);
    if (!destPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(destPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // -------------------------------------------------------------------------
  // Dynamic Local SEO: robots.txt & sitemap.xml
  // -------------------------------------------------------------------------
  const escapeXml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const getPublicOrigin = (req: Request): string => {
    const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    if (/^https?:\/\//i.test(envUrl)) return envUrl;
    const proto = req.protocol === 'https' ? 'https' : 'http';
    const rawHost = String(req.headers.host || `localhost:${PORT}`).split(',')[0].trim();
    const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)
      ? rawHost
      : `localhost:${PORT}`;
    return `${proto}://${safeHost}`;
  };

  app.get('/robots.txt', (req, res) => {
    const origin = getPublicOrigin(req);
    // Intentionally omit private admin path from robots.txt so it is never advertised
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`,
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = getPublicOrigin(req);
    const lastmod = (store.site.updatedAt || new Date().toISOString()).slice(0, 10);
    const staticPaths = [
      '/',
      '/categories',
      '/services',
      '/about',
      '/team',
      '/contact',
      '/privacy-policy',
      '/terms',
      '/cookie-policy',
    ];
    const catPaths = store.site.categories.map((c) => `/categories?cat=${encodeURIComponent(c.slug)}`);
    const urls = [...staticPaths, ...catPaths]
      .map(
        (p) =>
          `  <url>\n    <loc>${escapeXml(origin + p)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>${p === '/' || p.startsWith('/categories') ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${p === '/' ? '1.0' : p === '/categories' ? '0.9' : '0.7'}</priority>\n  </url>`,
      )
      .join('\n');
    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      );
  });

  // Explicit JSON 404 for unknown API paths (avoid returning HTML SPA shell)
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  // -------------------------------------------------------------------------
  // Vite middleware (dev) / static dist (prod)
  // -------------------------------------------------------------------------
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    // Vite 8 still calls transport.connect() inside /@vite/client even when hmr is false,
    // which causes WebSocket errors behind HTTPS proxies. Neutralize only that call while
    // keeping updateStyle/removeStyle/createHotContext exports intact.
    app.get('/@vite/client', (req, res, next) => {
      delete req.headers['if-none-match'];
      delete req.headers['if-modified-since'];
      delete req.headers['accept-encoding'];
      const chunks: Buffer[] = [];
      const origWrite = res.write.bind(res);
      const origEnd = res.end.bind(res);
      res.write = ((
        chunk: Buffer | string,
        encoding?: BufferEncoding | ((err?: Error | null) => void),
        cb?: (err?: Error | null) => void,
      ) => {
        if (chunk) {
          chunks.push(
            Buffer.isBuffer(chunk)
              ? chunk
              : Buffer.from(chunk, typeof encoding === 'string' ? encoding : 'utf8'),
          );
        }
        if (typeof encoding === 'function') encoding();
        else if (typeof cb === 'function') cb();
        return true;
      }) as typeof res.write;
      res.end = ((
        chunk?: Buffer | string,
        encoding?: BufferEncoding | (() => void),
        cb?: () => void,
      ) => {
        if (chunk && typeof chunk !== 'function') {
          chunks.push(
            Buffer.isBuffer(chunk)
              ? chunk
              : Buffer.from(chunk, typeof encoding === 'string' ? encoding : 'utf8'),
          );
        }
        const raw = Buffer.concat(chunks).toString('utf8');
        const patched = raw.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled */',
        );
        res.write = origWrite;
        res.end = origEnd;
        const buf = Buffer.from(patched, 'utf8');
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.setHeader('Content-Length', String(buf.length));
        res.setHeader('ETag', `W/"no-hmr-${buf.length}"`);
        res.setHeader('Cache-Control', 'no-store');
        return origEnd(buf, typeof encoding === 'function' ? encoding : cb);
      }) as typeof res.end;
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`K-Town Wholesale server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
