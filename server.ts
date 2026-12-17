import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { initializeApp as initializeAdminApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { getStorage as getAdminStorage } from 'firebase-admin/storage';
import { prepareTextForSpeech } from './src/utils/speechText';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--port' && argv[i + 1]) {
      const n = Number(argv[i + 1]);
      if (Number.isInteger(n) && n > 0 && n <= 65535) return n;
    } else if (arg.startsWith('--port=')) {
      const n = Number(arg.slice('--port='.length));
      if (Number.isInteger(n) && n > 0 && n <= 65535) return n;
    }
  }
  const envPort = Number(process.env.PORT);
  if (process.env.NODE_ENV === 'production' && Number.isInteger(envPort) && envPort > 0) {
    return envPort;
  }
  if (Number.isInteger(envPort) && envPort > 0 && envPort !== 8080) {
    return envPort;
  }
  return 3000;
}

const PORT = resolvePort();
const ALLOWED_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);

// ---------------------------------------------------------------------------
// Configuration (all overridable via environment variables / AI Studio Secrets)
// ---------------------------------------------------------------------------
function envInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw.trim() === '') return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

/** Max TTS requests (cache hits included) per learner per minute. */
const USER_PER_MINUTE = envInt('TTS_USER_PER_MINUTE', 60);
/** Max NEW audio generations per learner per day (0 = unlimited; Edge TTS is free). */
const USER_DAILY_GENERATIONS = envInt('TTS_USER_DAILY_GENERATIONS', 0);
/** Max TTS requests per IP per minute (checked before token verification). */
const IP_PER_MINUTE = envInt('TTS_IP_PER_MINUTE', 180);
/** Optional app-wide cap on new generations per day (0 = unlimited). */
const GLOBAL_DAILY_GENERATIONS = envInt('TTS_GLOBAL_DAILY_GENERATIONS', 0);
/** In-memory audio cache size. */
const MEMORY_CACHE_BYTES = envInt('TTS_MEMORY_CACHE_MB', 64) * 1024 * 1024;
/** Local disk cache size (survives restarts on a VM / persistent volume). */
const DISK_CACHE_BYTES = envInt('TTS_DISK_CACHE_MB', 512) * 1024 * 1024;
// On Cloud Run the filesystem is RAM-backed and wiped on restart, so the disk
// layer is off there unless TTS_DISK_CACHE_DIR is set explicitly.
const DISK_CACHE_DIR =
  process.env.TTS_DISK_CACHE_DIR ?? (process.env.K_SERVICE ? '' : path.join(__dirname, '.tts-cache'));
/** Directory for daily learner voice recordings (free, stored on server disk). */
const RECORDINGS_DIR = process.env.RECORDINGS_DIR || path.join(__dirname, '.recordings');
const ADMIN_EMAILS = new Set(['hello.escapeless@gmail.com', 'vothithuthao15677@gmail.com']);
const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/;
const SAFE_DAY_FILE_RE = /^\d{4}-\d{2}-\d{2}\.webm$/;

/** Bump when model / voice style prompts change so stale audio is not reused. */
const CACHE_VERSION = 'v5-en-neural';

function readFirebaseConfig(): { projectId: string; storageBucket?: string } {
  try {
    const raw = fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8');
    return JSON.parse(raw);
  } catch {
    return { projectId: process.env.GOOGLE_CLOUD_PROJECT || '' };
  }
}

const firebaseConfig = readFirebaseConfig();
// Shared, durable cache bucket (Firebase Storage / GCS). Set TTS_CACHE_BUCKET=off to disable.
const CACHE_BUCKET_NAME =
  process.env.TTS_CACHE_BUCKET === 'off'
    ? ''
    : process.env.TTS_CACHE_BUCKET || firebaseConfig.storageBucket || '';
const BUCKET_PREFIX = `tts-cache/${CACHE_VERSION}/`;

// Token verification only needs the project ID (public keys are fetched from
// Google), so it works even where no service-account credentials exist.
const adminApp = initializeAdminApp({
  projectId: firebaseConfig.projectId,
  ...(CACHE_BUCKET_NAME ? { storageBucket: CACHE_BUCKET_NAME } : {}),
});
const adminAuth = getAdminAuth(adminApp);

// Pure monolingual English Neural voices via Microsoft Edge TTS (zero multilingual
// auto-language switching glitches on short phrases or Vietnamese names like "Linh").
const EDGE_VOICE_MAP: Record<
  string,
  { primary: string; fallback: string; backup: string; accent: 'us' | 'gb' }
> = {
  Kore: {
    primary: 'en-US-AvaNeural',
    fallback: 'en-US-JennyNeural',
    backup: 'en-US-AriaNeural',
    accent: 'us',
  },
  Zephyr: {
    primary: 'en-GB-LibbyNeural',
    fallback: 'en-GB-SoniaNeural',
    backup: 'en-GB-MaisieNeural',
    accent: 'gb',
  },
  Puck: {
    primary: 'en-US-AndrewNeural',
    fallback: 'en-US-GuyNeural',
    backup: 'en-US-SteffanNeural',
    accent: 'us',
  },
  Charon: {
    primary: 'en-GB-RyanNeural',
    fallback: 'en-GB-ThomasNeural',
    backup: 'en-US-GuyNeural',
    accent: 'gb',
  },
  Fenrir: {
    primary: 'en-US-AndrewNeural',
    fallback: 'en-US-GuyNeural',
    backup: 'en-US-SteffanNeural',
    accent: 'us',
  },
};

function escapeXmlForSsml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function tryOxfordWordMp3(text: string, accent: 'us' | 'gb'): Promise<Buffer | null> {
  if (!/^[a-zA-Z]{1,32}$/.test(text)) return null;
  const word = text.toLowerCase();
  const suffix = accent === 'gb' ? '_gb_1.mp3' : '_us_1.mp3';
  const url = `https://ssl.gstatic.com/dictionary/static/sounds/oxford/${word}--${suffix}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    const buf = Buffer.from(arr);
    return buf.length > 0 ? buf : null;
  } catch {
    return null;
  }
}

async function synthEdgeVoice(
  text: string,
  edgeVoice: string,
  pace: 'slow' | 'natural',
  timeoutMs = 5000
): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    const work = (async () => {
      await tts.setMetadata(edgeVoice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(escapeXmlForSsml(text), {
        rate: pace === 'slow' ? '-15%' : '+0%',
      });
      const chunks: Buffer[] = [];
      for await (const chunk of audioStream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const buf = Buffer.concat(chunks);
      if (buf.length === 0) {
        throw httpError(502, 'NO_AUDIO', 'No audio data returned from Edge TTS.');
      }
      return buf;
    })();

    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        tts.close();
        reject(httpError(504, 'TTS_TIMEOUT', 'Edge TTS timed out.'));
      }, timeoutMs);
    });

    return await Promise.race([work, timeout]);
  } finally {
    if (timer) clearTimeout(timer);
    tts.close();
  }
}

async function synthesizeEdgeMp3(
  text: string,
  voiceName: string,
  pace: 'slow' | 'natural'
): Promise<Buffer> {
  const cfg = EDGE_VOICE_MAP[voiceName] || EDGE_VOICE_MAP.Kore;
  if (pace === 'natural') {
    const oxford = await tryOxfordWordMp3(text, cfg.accent);
    if (oxford) return oxford;
  }
  for (const candidate of [cfg.primary, cfg.fallback, cfg.backup]) {
    try {
      return await synthEdgeVoice(text, candidate, pace);
    } catch {
      // try next natural neural voice
    }
  }
  throw httpError(502, 'NO_AUDIO', 'All neural TTS voices temporarily unavailable.');
}

// ---------------------------------------------------------------------------
// Errors
// ---------------------------------------------------------------------------
interface HttpErrorShape extends Error {
  status: number;
  code: string;
  retryAfterSec?: number;
}

function httpError(status: number, code: string, message: string, retryAfterSec?: number): HttpErrorShape {
  const err = new Error(message) as HttpErrorShape;
  err.status = status;
  err.code = code;
  if (retryAfterSec) err.retryAfterSec = retryAfterSec;
  return err;
}

function isHttpError(err: unknown): err is HttpErrorShape {
  return err instanceof Error && typeof (err as HttpErrorShape).status === 'number';
}

function sendError(res: Response, err: HttpErrorShape) {
  if (err.retryAfterSec) res.setHeader('Retry-After', String(err.retryAfterSec));
  return res.status(err.status).json({ error: err.message, code: err.code });
}

function getApiErrorStatus(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unable to generate speech right now.';
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
    return {
      status: 403,
      message: 'API key error. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Hệ thống giọng đọc AI đang quá tải, bạn đợi một chút rồi thử lại nhé. / Voice generation is busy, please try again shortly.',
    };
  }
  return { status: 500, message: msg };
}

// ---------------------------------------------------------------------------
// Rate limiting (in-memory, per server instance)
// ---------------------------------------------------------------------------
interface MinuteWindow {
  windowStart: number;
  count: number;
}

const ipWindows = new Map<string, MinuteWindow>();
const userWindows = new Map<string, MinuteWindow>();
const userDailyGenerations = new Map<string, { day: string; count: number }>();
let globalDaily = { day: '', count: 0 };

/** Calendar day in Vietnam time (UTC+7), used for daily quotas. */
function vnDayKey(): string {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function allowInWindow(map: Map<string, MinuteWindow>, key: string, max: number): number {
  if (max <= 0) return 0;
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || now - entry.windowStart >= 60_000) {
    map.set(key, { windowStart: now, count: 1 });
    return 0;
  }
  if (entry.count >= max) {
    return Math.max(1, Math.ceil((entry.windowStart + 60_000 - now) / 1000));
  }
  entry.count += 1;
  return 0;
}

function consumeGeneration(uid: string): void {
  const day = vnDayKey();
  if (GLOBAL_DAILY_GENERATIONS > 0) {
    if (globalDaily.day !== day) globalDaily = { day, count: 0 };
    if (globalDaily.count >= GLOBAL_DAILY_GENERATIONS) {
      throw httpError(
        429,
        'GLOBAL_DAILY_LIMIT',
        'Hôm nay hệ thống đã dùng hết lượt tạo giọng AI mới. Các câu đã có sẵn vẫn nghe được bình thường. / Daily AI voice capacity reached; previously generated audio still plays.'
      );
    }
  }
  if (USER_DAILY_GENERATIONS > 0) {
    const entry = userDailyGenerations.get(uid);
    const current = entry && entry.day === day ? entry.count : 0;
    if (current >= USER_DAILY_GENERATIONS) {
      throw httpError(
        429,
        'DAILY_LIMIT',
        'Bạn đã dùng hết lượt tạo giọng AI mới hôm nay. Các câu đã nghe trước đó vẫn phát được — quay lại vào ngày mai nhé. / You have reached today\'s AI voice limit; audio you already played still works.'
      );
    }
    userDailyGenerations.set(uid, { day, count: current + 1 });
  }
  if (GLOBAL_DAILY_GENERATIONS > 0) globalDaily.count += 1;
}

function refundGeneration(uid: string): void {
  const entry = userDailyGenerations.get(uid);
  if (entry && entry.count > 0) entry.count -= 1;
  if (GLOBAL_DAILY_GENERATIONS > 0 && globalDaily.count > 0) globalDaily.count -= 1;
}

// Periodically drop stale limiter entries so memory stays bounded.
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of ipWindows) if (now - v.windowStart > 120_000) ipWindows.delete(k);
  for (const [k, v] of userWindows) if (now - v.windowStart > 120_000) userWindows.delete(k);
  const day = vnDayKey();
  for (const [k, v] of userDailyGenerations) if (v.day !== day) userDailyGenerations.delete(k);
}, 5 * 60_000).unref();

function allowTtsCaller(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const ipRetry = allowInWindow(ipWindows, ip, IP_PER_MINUTE);
  if (ipRetry) {
    return sendError(
      res,
      httpError(429, 'RATE_LIMITED', 'Quá nhiều yêu cầu, bạn đợi vài giây rồi thử lại nhé. / Too many requests, please wait a moment.', ipRetry)
    );
  }
  res.locals.uid = `ip:${ip}`;
  return next();
}

// ---------------------------------------------------------------------------
// Auth: protected endpoints (recordings, admin) require a verified Firebase token
// ---------------------------------------------------------------------------
async function requireLearner(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const ipRetry = allowInWindow(ipWindows, ip, IP_PER_MINUTE);
  if (ipRetry) {
    return sendError(
      res,
      httpError(429, 'RATE_LIMITED', 'Quá nhiều yêu cầu, bạn đợi vài giây rồi thử lại nhé. / Too many requests, please wait a moment.', ipRetry)
    );
  }

  const match = /^Bearer\s+(.+)$/i.exec(req.get('authorization') || '');
  if (!match) {
    return sendError(
      res,
      httpError(401, 'AUTH_REQUIRED', 'Vui lòng đăng nhập bằng Gmail để nghe giọng đọc AI. / Please sign in to use the AI voice.')
    );
  }

  try {
    const decoded = await adminAuth.verifyIdToken(match[1]);
    if (decoded.email_verified !== true) {
      return sendError(
        res,
        httpError(401, 'AUTH_REQUIRED', 'Tài khoản cần có email đã xác minh để dùng giọng đọc AI. / A verified email is required.')
      );
    }
    res.locals.uid = decoded.uid;
    res.locals.email = typeof decoded.email === 'string' ? decoded.email.toLowerCase() : '';
  } catch {
    return sendError(
      res,
      httpError(401, 'AUTH_REQUIRED', 'Phiên đăng nhập đã hết hạn, bạn đăng nhập lại nhé. / Your session expired, please sign in again.')
    );
  }

  const userRetry = allowInWindow(userWindows, res.locals.uid, USER_PER_MINUTE);
  if (userRetry) {
    return sendError(
      res,
      httpError(429, 'RATE_LIMITED', 'Bạn đang bấm nghe hơi nhanh, đợi vài giây rồi thử lại nhé. / Slow down a little and try again.', userRetry)
    );
  }
  return next();
}

// ---------------------------------------------------------------------------
// Audio cache: memory (LRU, byte-bounded) -> local disk -> shared bucket
// ---------------------------------------------------------------------------
const memoryCache = new Map<string, Buffer>();
let memoryBytes = 0;

function memoryGet(hash: string): Buffer | undefined {
  const hit = memoryCache.get(hash);
  if (!hit) return undefined;
  memoryCache.delete(hash);
  memoryCache.set(hash, hit);
  return hit;
}

function memorySet(hash: string, buf: Buffer): void {
  if (MEMORY_CACHE_BYTES <= 0 || buf.length > MEMORY_CACHE_BYTES) return;
  const prev = memoryCache.get(hash);
  if (prev) {
    memoryBytes -= prev.length;
    memoryCache.delete(hash);
  }
  memoryCache.set(hash, buf);
  memoryBytes += buf.length;
  while (memoryBytes > MEMORY_CACHE_BYTES) {
    const oldest = memoryCache.keys().next().value;
    if (oldest === undefined) break;
    memoryBytes -= memoryCache.get(oldest)?.length ?? 0;
    memoryCache.delete(oldest);
  }
}

// Disk layer: index of file sizes/last access for size-bounded eviction.
const diskIndex = new Map<string, { size: number; lastAccess: number }>();
let diskBytes = 0;
let diskEnabled = false;

async function initDiskCache(): Promise<void> {
  if (!DISK_CACHE_DIR || DISK_CACHE_BYTES <= 0) return;
  try {
    await fsp.mkdir(DISK_CACHE_DIR, { recursive: true });
    const names = await fsp.readdir(DISK_CACHE_DIR);
    for (const name of names) {
      if (!name.endsWith('.wav')) continue;
      const stat = await fsp.stat(path.join(DISK_CACHE_DIR, name));
      diskIndex.set(name.slice(0, -4), { size: stat.size, lastAccess: stat.mtimeMs });
      diskBytes += stat.size;
    }
    diskEnabled = true;
    console.log(`[tts-cache] disk cache at ${DISK_CACHE_DIR} (${diskIndex.size} clips)`);
  } catch (err) {
    console.warn('[tts-cache] disk cache disabled:', err instanceof Error ? err.message : err);
  }
}

async function diskGet(hash: string): Promise<Buffer | undefined> {
  if (!diskEnabled) return undefined;
  const entry = diskIndex.get(hash);
  if (!entry) return undefined;
  try {
    const buf = await fsp.readFile(path.join(DISK_CACHE_DIR, `${hash}.wav`));
    entry.lastAccess = Date.now();
    return buf;
  } catch {
    diskIndex.delete(hash);
    diskBytes -= entry.size;
    return undefined;
  }
}

async function diskSet(hash: string, buf: Buffer): Promise<void> {
  if (!diskEnabled || diskIndex.has(hash) || buf.length > DISK_CACHE_BYTES) return;
  const finalPath = path.join(DISK_CACHE_DIR, `${hash}.wav`);
  const tmpPath = `${finalPath}.${process.pid}.tmp`;
  try {
    await fsp.writeFile(tmpPath, buf);
    await fsp.rename(tmpPath, finalPath);
    diskIndex.set(hash, { size: buf.length, lastAccess: Date.now() });
    diskBytes += buf.length;
  } catch (err) {
    console.warn('[tts-cache] disk write failed:', err instanceof Error ? err.message : err);
    return;
  }
  if (diskBytes > DISK_CACHE_BYTES) {
    const byAge = Array.from(diskIndex.entries()).sort((a, b) => a[1].lastAccess - b[1].lastAccess);
    for (const [oldHash, info] of byAge) {
      if (diskBytes <= DISK_CACHE_BYTES * 0.9) break;
      diskIndex.delete(oldHash);
      diskBytes -= info.size;
      fsp.unlink(path.join(DISK_CACHE_DIR, `${oldHash}.wav`)).catch(() => {});
    }
  }
}

// Bucket layer: durable and shared by every server instance / restart.
type CacheBucket = ReturnType<ReturnType<typeof getAdminStorage>['bucket']>;
let cacheBucket: CacheBucket | null = null;

function errorStatus(err: unknown): number | undefined {
  const e = err as { code?: unknown; response?: { status?: unknown } };
  if (typeof e?.code === 'number') return e.code;
  if (typeof e?.response?.status === 'number') return e.response.status;
  return undefined;
}

function isBucketMissingError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    msg.includes('bucket does not exist') ||
    msg.includes('no such bucket') ||
    msg.includes('specified bucket')
  );
}

function disableBucket(reason: unknown, silent = false) {
  if (!cacheBucket) return;
  cacheBucket = null;
  if (!silent) {
    console.log(
      '[tts-cache] shared bucket cache disabled (using memory/disk cache):',
      reason instanceof Error ? reason.message : reason
    );
  }
}

async function initBucketCache(): Promise<void> {
  if (!CACHE_BUCKET_NAME) return;
  // Skip GCS bucket probe on local dev without explicit GCP credentials to avoid metadata timeouts.
  if (!process.env.K_SERVICE && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return;
  }
  try {
    const bucket = getAdminStorage(adminApp).bucket(CACHE_BUCKET_NAME);
    // Verify the bucket itself actually exists before enabling writes.
    const [bucketExists] = await bucket.exists();
    if (!bucketExists) {
      cacheBucket = null;
      return;
    }
    cacheBucket = bucket;
    console.log(`[tts-cache] shared bucket cache: gs://${CACHE_BUCKET_NAME}/${BUCKET_PREFIX}`);
  } catch {
    cacheBucket = null;
  }
}

async function bucketGet(hash: string): Promise<Buffer | undefined> {
  const bucket = cacheBucket;
  if (!bucket) return undefined;
  try {
    const [buf] = await bucket.file(`${BUCKET_PREFIX}${hash}.wav`).download();
    return buf;
  } catch (err) {
    const status = errorStatus(err);
    if (status === 401 || status === 403 || isBucketMissingError(err)) {
      disableBucket(err, true);
    }
    return undefined;
  }
}

async function bucketSet(hash: string, buf: Buffer): Promise<void> {
  const bucket = cacheBucket;
  if (!bucket) return;
  try {
    await bucket.file(`${BUCKET_PREFIX}${hash}.wav`).save(buf, {
      resumable: false,
      contentType: 'audio/wav',
      metadata: { cacheControl: 'private, max-age=31536000' },
    });
  } catch (err) {
    const status = errorStatus(err);
    if (status === 401 || status === 403 || status === 404 || isBucketMissingError(err)) {
      disableBucket(err, true);
    }
  }
}

const inFlight = new Map<string, Promise<Buffer>>();

/**
 * Returns cached audio from the fastest available layer, or generates it once
 * (deduplicated across concurrent requests) and stores it in every layer.
 * Only real generations count toward the learner's daily quota.
 */
async function getOrGenerateAudio(
  cacheKey: string,
  uid: string,
  generate: () => Promise<Buffer>
): Promise<Buffer> {
  const hash = crypto.createHash('sha256').update(`${CACHE_VERSION}|${cacheKey}`).digest('hex');

  const mem = memoryGet(hash);
  if (mem) return mem;

  const pending = inFlight.get(hash);
  if (pending) return pending;

  const promise = (async () => {
    const fromDisk = await diskGet(hash);
    if (fromDisk) {
      memorySet(hash, fromDisk);
      return fromDisk;
    }

    const fromBucket = await bucketGet(hash);
    if (fromBucket) {
      memorySet(hash, fromBucket);
      void diskSet(hash, fromBucket);
      return fromBucket;
    }

    consumeGeneration(uid);
    let buf: Buffer;
    try {
      buf = await generate();
    } catch (err) {
      refundGeneration(uid);
      throw err;
    }
    memorySet(hash, buf);
    void diskSet(hash, buf);
    void bucketSet(hash, buf);
    return buf;
  })();

  inFlight.set(hash, promise);
  try {
    return await promise;
  } finally {
    inFlight.delete(hash);
  }
}

function sendAudio(res: Response, buf: Buffer) {
  res.setHeader('Content-Type', 'audio/mpeg');
  // Response is per-user authenticated: only the browser may cache it.
  res.setHeader('Cache-Control', 'private, max-age=86400');
  return res.send(buf);
}

function handleTtsError(res: Response, err: unknown) {
  if (isHttpError(err)) return sendError(res, err);
  const { status, message } = getApiErrorStatus(err);
  return res.status(status).json({ error: message });
}

async function createApp() {
  const app = express();
  // Cloud Run / AI Studio sit behind one proxy hop: use the forwarded client IP.
  app.set('trust proxy', 1);

  // Multimodal AI Speaking Coach evaluation (accepts recorded audio base64 up to ~4.5 MB)
  const ALLOWED_SPEAKING_MIMES = new Set([
    'audio/webm',
    'audio/mp4',
    'audio/mpeg',
    'audio/ogg',
    'audio/wav',
    'audio/aac',
    'audio/m4a',
    'audio/x-m4a',
  ]);
  const speakingEvalIpWindow = new Map<string, number[]>();

  app.post(
    '/api/speaking/evaluate',
    express.json({ limit: '6mb' }),
    async (req, res) => {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const now = Date.now();
      const recent = (speakingEvalIpWindow.get(ip) || []).filter((t) => now - t < 60_000);
      if (recent.length >= 20) {
        return res.status(429).json({
          error: 'Bạn đang gửi chấm điểm quá nhanh. Chờ 1 phút rồi thử lại nhé.',
        });
      }
      recent.push(now);
      speakingEvalIpWindow.set(ip, recent);

      const apiKey =
        process.env.GEMINI_API_KEY ||
        process.env.API_KEY ||
        process.env.GOOGLE_API_KEY ||
        '';
      if (!apiKey) {
        return res.status(503).json({
          error:
            'Tính năng AI chấm & sửa bài chưa nhận được khóa GEMINI_API_KEY trên máy chủ. Hãy kiểm tra mục Settings > Secrets (đặt tên biến là GEMINI_API_KEY) rồi tải lại ứng dụng nhé.',
        });
      }

      const audioBase64 =
        typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
      const rawMime =
        typeof req.body?.mimeType === 'string'
          ? req.body.mimeType.split(';')[0].trim().toLowerCase()
          : 'audio/webm';
      const mimeType =
        rawMime === 'audio/m4a' || rawMime === 'audio/x-m4a'
          ? 'audio/mp4'
          : ALLOWED_SPEAKING_MIMES.has(rawMime)
            ? rawMime
            : 'audio/webm';

      if (!audioBase64 || audioBase64.length < 100 || audioBase64.length > 5_800_000) {
        return res.status(400).json({
          error: 'Đoạn thu âm chưa hợp lệ hoặc quá dài (tối đa khoảng 90 giây).',
        });
      }

      const promptEn =
        typeof req.body?.promptEn === 'string' ? req.body.promptEn.trim().slice(0, 600) : '';
      const lessonTitle =
        typeof req.body?.lessonTitle === 'string' ? req.body.lessonTitle.trim().slice(0, 140) : '';
      const cefrLevel =
        typeof req.body?.cefrLevel === 'string' ? req.body.cefrLevel.trim().slice(0, 12) : 'A2';
      const activityType =
        typeof req.body?.activityType === 'string'
          ? req.body.activityType.trim().slice(0, 40)
          : 'speaking';
      const targetChunks = Array.isArray(req.body?.targetChunks)
        ? req.body.targetChunks
            .filter((x: unknown): x is string => typeof x === 'string')
            .map((s: string) => s.trim().slice(0, 60))
            .filter(Boolean)
            .slice(0, 6)
        : [];

      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const instruction = `You are a warm, sharp, practical English speaking & pronunciation coach for Vietnamese learners.
Listen carefully to the learner's real audio recording and evaluate it honestly and constructively.

Context:
- Target CEFR level: ${cefrLevel}
- Activity type: ${activityType}
- Lesson topic: ${lessonTitle || 'Everyday English speaking'}
- Speaking prompt: ${promptEn || 'Speak naturally on the topic'}
- Optional target phrases from lesson: ${targetChunks.length > 0 ? targetChunks.join(', ') : '(none)'}

Rules:
1. Transcribe accurately what the learner ACTUALLY spoke in English. If the clip is completely silent, noise-only, or unintelligible with zero words, set heardNothing=true and keep scores at 0.
2. Listen closely for common Vietnamese-speaker pronunciation issues (missing final consonants /s/, /t/, /d/, /k/, /ed/; /θ/ & /ð/; /r/ vs /z/; word stress; flat intonation) AND grammar/naturalness issues.
3. Give realistic, encouraging, level-appropriate scores (0–100) for pronunciation, fluency, and grammar/vocabulary.
4. Provide 0 to 4 concrete, high-impact corrections ONLY when there is a real grammar, vocabulary, phrasing, or specific pronunciation/stress point to improve. If the learner's sentence is already completely correct and natural, return an empty corrections array [] — NEVER echo the exact same sentence as both "heard" and "naturalEn" just to say it is already correct.
5. Write an "upgradedSampleEn": a natural, human-sounding improved or slightly richer version of what the learner was trying to express (matching their intended meaning and target CEFR level, concise enough to shadow aloud).
6. Keep all Vietnamese explanations natural, warm, and jargon-free.`;

        const responseSchema = {
          type: Type.OBJECT,
          properties: {
            heardNothing: { type: Type.BOOLEAN },
            transcript: { type: Type.STRING },
            overallScore: { type: Type.INTEGER },
            cefrEstimate: { type: Type.STRING },
            pronunciationScore: { type: Type.INTEGER },
            fluencyScore: { type: Type.INTEGER },
            grammarVocabScore: { type: Type.INTEGER },
            strengthsVi: { type: Type.STRING },
            strengthsEn: { type: Type.STRING },
            corrections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  heard: { type: Type.STRING },
                  naturalEn: { type: Type.STRING },
                  tipVi: { type: Type.STRING },
                  tipEn: { type: Type.STRING },
                  focus: {
                    type: Type.STRING,
                    enum: ['pronunciation', 'grammar', 'vocabulary', 'fluency'],
                  },
                },
                required: ['heard', 'naturalEn', 'tipVi', 'tipEn', 'focus'],
              },
            },
            upgradedSampleEn: { type: Type.STRING },
            nextTipVi: { type: Type.STRING },
            nextTipEn: { type: Type.STRING },
          },
          required: [
            'heardNothing',
            'transcript',
            'overallScore',
            'cefrEstimate',
            'pronunciationScore',
            'fluencyScore',
            'grammarVocabScore',
            'strengthsVi',
            'strengthsEn',
            'corrections',
            'upgradedSampleEn',
            'nextTipVi',
            'nextTipEn',
          ],
        };

        const attempts: Array<{ model: string; thinkingLevel?: ThinkingLevel; timeoutMs: number }> = [
          { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 14_000 },
          { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 15_000 },
          { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 16_000 },
          { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL, timeoutMs: 18_000 },
        ];

        let rawText = '';
        let lastErr: unknown = null;

        for (let i = 0; i < attempts.length; i += 1) {
          const { model, thinkingLevel, timeoutMs } = attempts[i];
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), timeoutMs);
          try {
            const response = await ai.models.generateContent({
              model,
              contents: [
                {
                  role: 'user',
                  parts: [
                    { inlineData: { mimeType, data: audioBase64 } },
                    { text: instruction },
                  ],
                },
              ],
              config: {
                abortSignal: controller.signal,
                ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
                responseMimeType: 'application/json',
                responseSchema,
              },
            });
            rawText = (response.text ?? '').trim();
            if (rawText) break;
            lastErr = new Error('Empty AI response');
          } catch (err) {
            lastErr = err;
            const errMsg = err instanceof Error ? err.message : String(err);
            const isPermanentAuth =
              errMsg.includes('API_KEY_INVALID') ||
              errMsg.includes('PERMISSION_DENIED') ||
              errMsg.includes('403');
            if (isPermanentAuth) break;
            if (i < attempts.length - 1) {
              await new Promise((r) => setTimeout(r, 550 * (i + 1)));
            }
          } finally {
            clearTimeout(timer);
          }
        }

        if (!rawText) {
          throw lastErr || new Error('Empty AI speaking evaluation.');
        }

        const cleanedJson = rawText
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();
        const parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
        return res.json(parsed);
      } catch (err) {
        console.error('[speaking-evaluate] Gemini error:', err);
        const raw = err instanceof Error ? err.message : '';
        if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
          return res.status(403).json({
            error: 'Khóa GEMINI_API_KEY chưa hợp lệ. Hãy kiểm tra lại trong Settings > Secrets nhé.',
          });
        }
        if (
          raw.includes('RESOURCE_EXHAUSTED') ||
          raw.includes('429') ||
          raw.includes('503') ||
          raw.includes('UNAVAILABLE') ||
          raw.includes('high demand')
        ) {
          return res.status(503).json({
            error: 'Hệ thống AI chấm bài đang cao tải trong giây lát. Bạn đợi 5–10 giây rồi bấm lại nhé.',
          });
        }
        return res.status(502).json({
          error: 'Không thể chấm bản thu âm lúc này. Bạn thử bấm lại nhé.',
        });
      }
    }
  );

  app.use(express.json({ limit: '128kb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    const aiCoachReady = Boolean(
      process.env.GEMINI_API_KEY || process.env.API_KEY || process.env.GOOGLE_API_KEY
    );
    res.json({
      ok: true,
      ttsReady: true,
      aiCoachReady,
      ttsProvider: 'edge-tts',
      ttsCache: {
        memoryClips: memoryCache.size,
        diskClips: diskEnabled ? diskIndex.size : null,
        sharedBucket: Boolean(cacheBucket),
      },
    });
  });

  // Lightweight word lookup proxy: IPA + English gloss + Vietnamese meaning (cached 24h)
  interface WordLookupResult {
    word: string;
    ipa: string;
    partOfSpeech: string;
    meaningEn: string;
    meaningVi: string;
  }
  const wordLookupCache = new Map<string, { data: WordLookupResult; expiresAt: number }>();
  const WORD_LOOKUP_TTL_MS = 24 * 60 * 60 * 1000;
  const WORD_LOOKUP_RE = /^[a-zA-Z][a-zA-Z0-9' -]{0,47}$/;

  const WIKTIONARY_UA = 'EscapelessEnglish/1.0 (https://escapelessenglish.netlify.app)';
  const SPECIALIZED_TERM_RE =
    /\{\{\s*(?:term|context|lb|label|qualifier)\s*\|[^}]*(?:Rađiô|Quân sự|Hàng hải|Kỹ thuật|Toán học|Y học|Hóa học|Vật lý|Sinh vật|Địa chất|Thiên văn|từ cổ|nghĩa cổ|Hàng không|Giải phẫu|Thực vật|Động vật|Tôn giáo|Sử học|Kiến trúc|Điện học|Cơ khí|Luật|Pháp lý|Âm nhạc|Hội họa|Triết học|Tin học|Tech|Thông tục)/i;
  const INFLECTION_STUB_RE =
    /^\{\{\s*(?:plural of|past of|third-person|present participle|inflection of|form of|en-third-person|en-past|en-simple|alternative form|alt form|misspelling|obsolete)/i;

  async function fetchJsonWithTimeout(
    url: string,
    timeoutMs = 2800,
    userAgent = WIKTIONARY_UA
  ): Promise<unknown> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': userAgent },
      });
      if (!resp.ok) return null;
      return await resp.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function extractDictionaryInfo(raw: unknown): {
    ipa: string;
    partOfSpeech: string;
    meaningEn: string;
  } {
    if (!Array.isArray(raw) || raw.length === 0) {
      return { ipa: '', partOfSpeech: '', meaningEn: '' };
    }
    const entry = raw[0] as {
      phonetic?: string;
      phonetics?: Array<{ text?: string; audio?: string }>;
      meanings?: Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string }>;
      }>;
    };

    let ipa = typeof entry.phonetic === 'string' ? entry.phonetic.trim() : '';
    if (!ipa && Array.isArray(entry.phonetics)) {
      const preferred =
        entry.phonetics.find((p) => p.text && p.audio && p.audio.includes('-us')) ||
        entry.phonetics.find((p) => p.text && p.text.trim().length > 0);
      ipa = preferred?.text?.trim() || '';
    }

    const firstMeaning = Array.isArray(entry.meanings) ? entry.meanings[0] : undefined;
    const partOfSpeech = typeof firstMeaning?.partOfSpeech === 'string' ? firstMeaning.partOfSpeech : '';
    const meaningEn =
      typeof firstMeaning?.definitions?.[0]?.definition === 'string'
        ? firstMeaning.definitions[0].definition.trim()
        : '';

    return { ipa, partOfSpeech, meaningEn };
  }

  function sanitizeTranslationText(raw: string): string {
    return raw
      .replace(/<\/?[a-zA-Z][^>]*>/g, '')
      .replace(/&quot;/gi, '"')
      .replace(/&#0*39;|&apos;/gi, "'")
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&nbsp;/gi, ' ')
      .replace(/^[….\s]+/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getLemmaCandidatesServer(word: string): string[] {
    const out: string[] = [];
    if (word.includes(' ') || word.length < 4) return out;
    if (word.endsWith("'s") && word.length > 3) out.push(word.slice(0, -2));
    if (word.endsWith('ies') && word.length > 4) out.push(`${word.slice(0, -3)}y`);
    if (word.endsWith('ied') && word.length > 4) out.push(`${word.slice(0, -3)}y`);
    if (word.endsWith('ing') && word.length > 5) {
      const stem = word.slice(0, -3);
      out.push(stem, `${stem}e`);
      if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
        out.push(stem.slice(0, -1));
      }
    }
    if (word.endsWith('ed') && word.length > 4) {
      const stem = word.slice(0, -2);
      out.push(stem, `${stem}e`);
      if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
        out.push(stem.slice(0, -1));
      }
    }
    if (word.endsWith('es') && word.length > 4) {
      out.push(word.slice(0, -2), word.slice(0, -1));
    }
    if (word.endsWith('s') && !word.endsWith('ss') && word.length > 3) {
      out.push(word.slice(0, -1));
    }
    return Array.from(new Set(out));
  }

  function cleanWiktionaryGloss(line: string): { text: string; specialized: boolean } | null {
    let s = line.replace(/^#+\s*/, '').trim();
    if (!s || INFLECTION_STUB_RE.test(s)) return null;
    const specialized = SPECIALIZED_TERM_RE.test(s);
    s = s
      .replace(/\{\{\s*(?:term|context|lb|label|qualifier)\s*\|([^}]+)\}\}/gi, (_m, inner: string) => {
        const parts = inner
          .split('|')
          .map((x) => x.trim())
          .filter((x) => x && x !== 'en' && !x.includes('='));
        return parts.length ? `(${parts.join(', ')}) ` : '';
      })
      .replace(/\{\{[^}]*\}\}/g, '')
      .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
      .replace(/\[\[([^\]]+)\]\]/g, '$1')
      .replace(/'{2,3}/g, '')
      .replace(/\(\s*\)/g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s+([.,;:])/g, '$1')
      .trim();
    s = sanitizeTranslationText(s);
    if (!s || s.length < 2) return null;
    if (/^(?:Động từ chia|Số nhiều của|Quá khứ của|Dạng )/i.test(s)) return null;
    return { text: s, specialized };
  }

  function extractViWiktionary(
    wikitext: string,
    targetPos: string
  ): { meaningVi: string; ipa: string } {
    if (!wikitext) return { meaningVi: '', ipa: '' };
    const engStart = wikitext.search(/\{\{-eng-\}\}|==\s*Tiếng Anh\s*==/i);
    if (engStart === -1) return { meaningVi: '', ipa: '' };
    let eng = wikitext.slice(engStart);
    const nextLang = eng
      .slice(10)
      .search(
        /\n\{\{-(?!eng-|pron-|noun|verb|adj|adv|prep|conj|interj|art|num|det|part|abbr|pref|suf|phrase|idiom|forms|ref|syn|ant|der|rel|see|etym|usage|note)[a-z]{2,4}-\}\}|\n==\s*[^=]+\s*==\s*\n/i
      );
    if (nextLang !== -1) eng = eng.slice(0, nextLang + 10);

    const ipaMatch = eng.match(/\/([^/\n]{2,36})\//);
    const ipa = ipaMatch ? `/${ipaMatch[1].trim()}/` : '';

    const lines = eng.split('\n');
    let currentPos = '';
    const senses: Array<{ pos: string; text: string; specialized: boolean }> = [];

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (/\{\{-noun-\}\}|===\s*Danh từ\s*===/i.test(line)) {
        currentPos = 'noun';
        continue;
      }
      if (/\{\{-verb(?:-[ti])?-\}\}|===\s*(?:Ngoại |Nội )?Động từ\s*===/i.test(line)) {
        currentPos = 'verb';
        continue;
      }
      if (/\{\{-adj-\}\}|===\s*Tính từ\s*===/i.test(line)) {
        currentPos = 'adjective';
        continue;
      }
      if (/\{\{-adv-\}\}|===\s*(?:Phó|Trạng) từ\s*===/i.test(line)) {
        currentPos = 'adverb';
        continue;
      }
      if (/\{\{-prep-\}\}|===\s*Giới từ\s*===/i.test(line)) {
        currentPos = 'preposition';
        continue;
      }
      if (/\{\{-conj-\}\}|===\s*Liên từ\s*===/i.test(line)) {
        currentPos = 'conjunction';
        continue;
      }
      if (/\{\{-interj-\}\}|===\s*Thán từ\s*===/i.test(line)) {
        currentPos = 'interjection';
        continue;
      }
      if (
        /\{\{-(?:ref|syn|ant|der|rel|see|etym|forms|pron)-\}\}|===\s*(?:Tham khảo|Từ dẫn xuất|Chia động từ|Cách phát âm|Đồng nghĩa|Trái nghĩa)\s*===/i.test(
          line
        )
      ) {
        currentPos = 'skip';
        continue;
      }
      if (currentPos === 'skip') continue;
      if (/^#\s+[^:*#]/.test(line)) {
        const cleaned = cleanWiktionaryGloss(line);
        if (cleaned) senses.push({ pos: currentPos, ...cleaned });
      }
    }

    const general = senses.filter((x) => !x.specialized);
    if (general.length === 0) return { meaningVi: '', ipa };

    const normPos = targetPos.toLowerCase();
    const posMatched = normPos ? general.filter((x) => x.pos === normPos) : [];
    const pool = posMatched.length > 0 ? posMatched : general;
    const picked: string[] = [];
    let totalLen = 0;
    for (const item of pool) {
      const clean = item.text.replace(/\.$/, '');
      if (picked.length > 0 && totalLen + clean.length > 105) break;
      picked.push(clean);
      totalLen += clean.length;
      if (picked.length >= 2) break;
    }
    return { meaningVi: picked.join(' · '), ipa };
  }

  function extractMyMemoryVi(raw: unknown, allowRawFallback = true): string {
    if (!raw || typeof raw !== 'object') return '';
    const data = raw as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
      matches?: Array<{
        translation?: string;
        subject?: string;
        quality?: string | number;
        source?: string;
        match?: number;
      }>;
    };
    if (data.responseStatus !== 200) return '';

    // Prefer non-IT, general-domain en-US matches over noisy software-localization strings
    if (Array.isArray(data.matches) && data.matches.length > 0) {
      const good = data.matches
        .filter((m) => {
          const text = sanitizeTranslationText(String(m.translation || ''));
          if (!text || /^MYMEMORY WARNING/i.test(text)) return false;
          if (/Computer_Science|Software|IT|Engineering/i.test(String(m.subject || ''))) return false;
          return true;
        })
        .sort((a, b) => Number(b.quality || 0) - Number(a.quality || 0));
      if (good.length > 0 && allowRawFallback) {
        const bestText = sanitizeTranslationText(String(good[0].translation || ''));
        if (bestText) return bestText;
      }
    }

    const text =
      typeof data.responseData?.translatedText === 'string'
        ? sanitizeTranslationText(data.responseData.translatedText)
        : '';
    if (!text || /^MYMEMORY WARNING/i.test(text)) return '';
    return text;
  }

  app.get('/api/word-lookup', async (req, res) => {
    const rawWord = typeof req.query.word === 'string' ? req.query.word : '';
    const normalized = rawWord
      .replace(/[\u2018\u2019]/g, "'")
      .trim()
      .replace(/\s+/g, ' ');

    if (!normalized || !WORD_LOOKUP_RE.test(normalized)) {
      return res.status(400).json({ error: 'Invalid word parameter.' });
    }

    const cacheKey = normalized.toLowerCase();
    const cached = wordLookupCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.json(cached.data);
    }

    const lemmas = getLemmaCandidatesServer(cacheKey);
    const wikiTitles = Array.from(new Set([cacheKey, ...lemmas])).slice(0, 4).join('|');
    const encoded = encodeURIComponent(cacheKey);

    const [dictRaw, wikiRaw] = await Promise.all([
      fetchJsonWithTimeout(`https://api.dictionaryapi.dev/api/v2/entries/en/${encoded}`, 2600),
      fetchJsonWithTimeout(
        `https://vi.wiktionary.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(wikiTitles)}&format=json&formatversion=2`,
        2600
      ),
    ]);

    let dictInfo = extractDictionaryInfo(dictRaw);
    if ((!dictInfo.ipa || !dictInfo.meaningEn) && lemmas.length > 0) {
      const lemmaRaw = await fetchJsonWithTimeout(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lemmas[0])}`,
        2200
      );
      const lemmaInfo = extractDictionaryInfo(lemmaRaw);
      dictInfo = {
        ipa: dictInfo.ipa || lemmaInfo.ipa,
        partOfSpeech: dictInfo.partOfSpeech || lemmaInfo.partOfSpeech,
        meaningEn: dictInfo.meaningEn || lemmaInfo.meaningEn,
      };
    }

    // 1. Primary VI meaning: human-curated Vietnamese Wiktionary (matched by POS)
    let meaningVi = '';
    let wikiIpa = '';
    const wikiPages = (
      wikiRaw as {
        query?: {
          pages?: Array<{
            title?: string;
            revisions?: Array<{ slots?: { main?: { content?: string } } }>;
          }>;
        };
      } | null
    )?.query?.pages;

    if (Array.isArray(wikiPages)) {
      const byTitle = new Map<string, string>();
      for (const page of wikiPages) {
        const title = String(page.title || '').toLowerCase();
        const content = page.revisions?.[0]?.slots?.main?.content || '';
        if (title && content) byTitle.set(title, content);
      }
      for (const candidate of [cacheKey, ...lemmas]) {
        const parsed = extractViWiktionary(byTitle.get(candidate) || '', dictInfo.partOfSpeech);
        if (!wikiIpa && parsed.ipa) wikiIpa = parsed.ipa;
        if (parsed.meaningVi) {
          meaningVi = parsed.meaningVi;
          break;
        }
      }
    }

    // 2. Fallback when Wiktionary has no general sense:
    //    Translate the English definition (so single words never get hijacked by UI jargon),
    //    or translate multi-word/hyphenated phrases directly when no definition exists.
    if (!meaningVi) {
      const translateSource =
        dictInfo.meaningEn && !cacheKey.includes(' ')
          ? dictInfo.meaningEn.slice(0, 180)
          : cacheKey;
      const mmRaw = await fetchJsonWithTimeout(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(translateSource)}&langpair=en|vi`,
        2600
      );
      meaningVi = extractMyMemoryVi(mmRaw, !dictInfo.meaningEn);
    }

    const result: WordLookupResult = {
      word: cacheKey,
      ipa: dictInfo.ipa || wikiIpa,
      partOfSpeech: dictInfo.partOfSpeech,
      meaningEn: dictInfo.meaningEn,
      meaningVi,
    };

    if (wordLookupCache.size >= 2000) {
      const oldestKey = wordLookupCache.keys().next().value;
      if (oldestKey) wordLookupCache.delete(oldestKey);
    }
    wordLookupCache.set(cacheKey, {
      data: result,
      expiresAt: Date.now() + WORD_LOOKUP_TTL_MS,
    });

    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.json(result);
  });

  // Single-speaker natural AI TTS via Microsoft Edge Neural Voices (free, unlimited)
  app.post('/api/tts', allowTtsCaller, async (req, res) => {
    try {
      const inputText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const rawText = prepareTextForSpeech(inputText);
      const voiceName =
        typeof req.body?.voiceName === 'string' && ALLOWED_VOICES.has(req.body.voiceName)
          ? req.body.voiceName
          : 'Kore';
      const pace = req.body?.pace === 'slow' ? 'slow' : 'natural';

      if (!rawText || rawText.length > 600) {
        return res.status(400).json({ error: 'Text must be between 1 and 600 characters.' });
      }

      const cacheKey = `single:edge:${voiceName}:${pace}:${rawText}`;
      const mp3Buffer = await getOrGenerateAudio(cacheKey, res.locals.uid, () =>
        synthesizeEdgeMp3(rawText, voiceName, pace)
      );

      return sendAudio(res, mp3Buffer);
    } catch (err) {
      return handleTtsError(res, err);
    }
  });

  // Dual-speaker natural dialogue TTS via Microsoft Edge Neural Voices (free, unlimited)
  app.post('/api/tts/dialogue', allowTtsCaller, async (req, res) => {
    try {
      const lines = Array.isArray(req.body?.lines) ? req.body.lines : [];
      const voiceA =
        typeof req.body?.voiceA === 'string' && ALLOWED_VOICES.has(req.body.voiceA)
          ? req.body.voiceA
          : 'Kore';
      const voiceB =
        typeof req.body?.voiceB === 'string' && ALLOWED_VOICES.has(req.body.voiceB)
          ? req.body.voiceB
          : 'Puck';

      if (lines.length === 0 || lines.length > 20) {
        return res.status(400).json({ error: 'Dialogue must have between 1 and 20 lines.' });
      }

      const sanitized = lines
        .map((line: { speaker?: string; text?: string }) => ({
          speaker: line?.speaker === 'B' ? 'B' : 'A',
          text:
            typeof line?.text === 'string'
              ? prepareTextForSpeech(line.text).slice(0, 260)
              : '',
        }))
        .filter((l: { text: string }) => l.text.length > 0);

      if (sanitized.length === 0) {
        return res.status(400).json({ error: 'Dialogue lines cannot be empty.' });
      }

      const cacheKey = `dialogue:edge:${voiceA}:${voiceB}:${JSON.stringify(sanitized)}`;
      const mp3Buffer = await getOrGenerateAudio(cacheKey, res.locals.uid, async () => {
        const lineBuffers = await Promise.all(
          sanitized.map((item: { speaker: string; text: string }) => {
            const voice = item.speaker === 'B' ? voiceB : voiceA;
            return getOrGenerateAudio(
              `single:edge:${voice}:natural:${item.text}`,
              res.locals.uid,
              () => synthesizeEdgeMp3(item.text, voice, 'natural')
            );
          })
        );
        return Buffer.concat(lineBuffers);
      });

      return sendAudio(res, mp3Buffer);
    } catch (err) {
      return handleTtsError(res, err);
    }
  });

  // Upload daily final voice recording: overwrites today's file for (uid, lessonId),
  // preserving previous days' recordings for comparison.
  app.post(
    '/api/recordings/:lessonId',
    requireLearner,
    express.raw({ type: ['audio/*', 'application/octet-stream'], limit: '2mb' }),
    async (req, res) => {
      try {
        const uid = String(res.locals.uid || '');
        const lessonId = String(req.params.lessonId || '').trim();
        if (!SAFE_ID_RE.test(uid) || uid.length > 128 || !SAFE_ID_RE.test(lessonId) || lessonId.length > 40) {
          return res.status(400).json({ error: 'Invalid lessonId or userId.' });
        }
        const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (buf.length === 0 || buf.length > 2 * 1024 * 1024) {
          return res.status(400).json({ error: 'Recording must be between 1 byte and 2 MB.' });
        }

        const day = vnDayKey();
        const dir = path.join(RECORDINGS_DIR, uid, lessonId);
        await fsp.mkdir(dir, { recursive: true });
        const finalPath = path.join(dir, `${day}.webm`);
        const tmpPath = `${finalPath}.${process.pid}.tmp`;
        await fsp.writeFile(tmpPath, buf);
        await fsp.rename(tmpPath, finalPath);

        return res.json({
          ok: true,
          day,
          path: `${uid}/${lessonId}/${day}.webm`,
          bytes: buf.length,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to save recording.';
        return res.status(500).json({ error: msg });
      }
    }
  );

  // Authenticated playback of a stored daily recording (owner or verified admin only)
  app.get('/api/recordings/:uid/:lessonId/:fileName', requireLearner, async (req, res) => {
    try {
      const targetUid = String(req.params.uid || '');
      const lessonId = String(req.params.lessonId || '');
      const fileName = String(req.params.fileName || '');

      if (
        !SAFE_ID_RE.test(targetUid) ||
        targetUid.length > 128 ||
        !SAFE_ID_RE.test(lessonId) ||
        lessonId.length > 40 ||
        !SAFE_DAY_FILE_RE.test(fileName)
      ) {
        return res.status(400).json({ error: 'Invalid recording path.' });
      }

      const callerUid = String(res.locals.uid || '');
      const callerEmail = String(res.locals.email || '');
      if (callerUid !== targetUid && !ADMIN_EMAILS.has(callerEmail)) {
        return res.status(403).json({ error: 'Forbidden.' });
      }

      const filePath = path.join(RECORDINGS_DIR, targetUid, lessonId, fileName);
      const buf = await fsp.readFile(filePath);
      res.setHeader('Content-Type', 'audio/webm');
      res.setHeader('Cache-Control', 'private, max-age=3600');
      return res.send(buf);
    } catch (err) {
      if ((err as { code?: string })?.code === 'ENOENT') {
        return res.status(404).json({ error: 'Recording not found.' });
      }
      return res.status(500).json({ error: 'Unable to load recording.' });
    }
  });

  // Admin-only AI feedback tuner (uses Gemini text model, free tier)
  app.post('/api/admin/tune-feedback', requireLearner, async (req, res) => {
    const callerEmail = String(res.locals.email || '');
    if (!ADMIN_EMAILS.has(callerEmail)) {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in .env.' });
    }

    const draftNote =
      typeof req.body?.draftNote === 'string' ? req.body.draftNote.trim().slice(0, 600) : '';
    const learnerMistake =
      typeof req.body?.learnerMistake === 'string'
        ? req.body.learnerMistake.trim().slice(0, 300)
        : '';
    const lessonTitle =
      typeof req.body?.lessonTitle === 'string' ? req.body.lessonTitle.trim().slice(0, 120) : '';
    const allowedCats = new Set(['pronunciation', 'grammar', 'vocabulary', 'fluency']);
    const category =
      typeof req.body?.category === 'string' && allowedCats.has(req.body.category)
        ? req.body.category
        : 'pronunciation';

    if (!draftNote && !learnerMistake) {
      return res.status(400).json({ error: 'Please enter a mistake or draft note first.' });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `You are a warm, practical bilingual Vietnamese-English speaking & grammar coach helping an English teacher write clear feedback for a beginner/elementary Vietnamese learner's Error Bank.

Lesson context: ${lessonTitle || 'Daily English speaking practice'}
Focus category: ${category}
Learner mistake / what they said: ${learnerMistake || '(not separated yet)'}
Teacher draft note: ${draftNote || '(none)'}

Return STRICT JSON with exactly these 5 string keys:
{
  "category": one of "pronunciation" | "grammar" | "vocabulary" | "fluency",
  "learnerMistake": concise quote or summary of the mistake (English or short Vietnamese note, <= 160 chars),
  "correctedEn": natural, grammatically accurate American English sentence/phrase the learner should say (<= 180 chars),
  "explanationVi": clear, encouraging Vietnamese explanation of WHY it was wrong and a concrete tip to fix it (<= 280 chars),
  "explanationEn": concise English explanation of the correction (<= 200 chars)
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });

      const rawText = response.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      return res.json({
        category:
          typeof parsed.category === 'string' && allowedCats.has(parsed.category)
            ? parsed.category
            : category,
        learnerMistake:
          typeof parsed.learnerMistake === 'string' && parsed.learnerMistake.trim()
            ? parsed.learnerMistake.trim().slice(0, 200)
            : learnerMistake || draftNote,
        correctedEn:
          typeof parsed.correctedEn === 'string' ? parsed.correctedEn.trim().slice(0, 220) : '',
        explanationVi:
          typeof parsed.explanationVi === 'string' ? parsed.explanationVi.trim().slice(0, 400) : '',
        explanationEn:
          typeof parsed.explanationEn === 'string' ? parsed.explanationEn.trim().slice(0, 300) : '',
      });
    } catch (err) {
      const { status, message } = getApiErrorStatus(err);
      return res.status(status).json({ error: message });
    }
  });

  // -------------------------------------------------------------------------
  // Direct 1-on-1 Coaching Inbox (allows frictionless guest + signed-in submit;
  // Admin reads & updates status via Firebase ID Token verification)
  // -------------------------------------------------------------------------
  interface StoredCoachingRequest {
    id: string;
    userId: string;
    learnerName: string;
    contact: string;
    schedule: string;
    trickySounds: string;
    completedCount: number;
    languageMode: 'bilingual' | 'vi' | 'en';
    status: 'pending' | 'contacted' | 'scheduled' | 'archived';
    adminNote: string;
    createdAtMs: number;
    updatedAtMs: number;
  }

  const COACHING_STORE_FILE = process.env.K_SERVICE
    ? '/tmp/escapeless-coaching-requests.json'
    : path.join(__dirname, '.coaching-requests.json');
  const VALID_COACHING_STATUSES = new Set(['pending', 'contacted', 'scheduled', 'archived']);
  const coachingHitsByIp = new Map<string, number[]>();
  const COACHING_WINDOW_MS = 10 * 60 * 1000;
  const COACHING_MAX_PER_WINDOW = 6;

  let coachingRequestsCache: StoredCoachingRequest[] = [];
  try {
    if (fs.existsSync(COACHING_STORE_FILE)) {
      const raw = fs.readFileSync(COACHING_STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        coachingRequestsCache = parsed.slice(0, 500);
      }
    }
  } catch {
    coachingRequestsCache = [];
  }

  const persistCoachingStore = async () => {
    try {
      await fsp.writeFile(
        COACHING_STORE_FILE,
        JSON.stringify(coachingRequestsCache.slice(0, 500), null, 2),
        'utf-8'
      );
    } catch {
      // In-memory store remains intact even on read-only environments
    }
  };

  app.post('/api/coaching-requests', async (req: Request, res: Response) => {
    const rawIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : undefined) ||
      req.socket.remoteAddress ||
      'unknown';
    const now = Date.now();
    const recent = (coachingHitsByIp.get(rawIp) || []).filter((t) => now - t < COACHING_WINDOW_MS);
    if (recent.length >= COACHING_MAX_PER_WINDOW) {
      return res.status(429).json({
        error: 'Bạn gửi hơi nhanh, vui lòng đợi vài phút rồi thử lại nhé.',
      });
    }
    recent.push(now);
    coachingHitsByIp.set(rawIp, recent);
    if (coachingHitsByIp.size > 2000) {
      for (const [k, v] of coachingHitsByIp) {
        if (v.every((t) => now - t >= COACHING_WINDOW_MS)) coachingHitsByIp.delete(k);
      }
    }

    const learnerName =
      typeof req.body?.learnerName === 'string' ? req.body.learnerName.trim().slice(0, 100) : '';
    const contact =
      typeof req.body?.contact === 'string' ? req.body.contact.trim().slice(0, 160) : '';
    const schedule =
      typeof req.body?.schedule === 'string' && req.body.schedule.trim()
        ? req.body.schedule.trim().slice(0, 100)
        : 'Linh hoạt (Admin gợi ý giờ)';
    const trickySounds =
      typeof req.body?.trickySounds === 'string' ? req.body.trickySounds.trim().slice(0, 500) : '';
    const completedCount =
      typeof req.body?.completedCount === 'number' && Number.isFinite(req.body.completedCount)
        ? Math.max(0, Math.min(4200, Math.round(req.body.completedCount)))
        : 0;
    const languageMode: 'bilingual' | 'vi' | 'en' =
      req.body?.languageMode === 'en' || req.body?.languageMode === 'vi'
        ? req.body.languageMode
        : 'bilingual';
    const uid =
      typeof req.body?.uid === 'string' && SAFE_ID_RE.test(req.body.uid)
        ? req.body.uid.slice(0, 128)
        : 'guest';

    if (learnerName.length < 1 || contact.length < 3) {
      return res.status(400).json({
        error: 'Vui lòng nhập tên và Zalo, SĐT hoặc Gmail để Admin liên hệ lại nhé.',
      });
    }

    const id = `srv_${now}_${crypto.randomBytes(4).toString('hex')}`;
    const record: StoredCoachingRequest = {
      id,
      userId: uid,
      learnerName,
      contact,
      schedule,
      trickySounds,
      completedCount,
      languageMode,
      status: 'pending',
      adminNote: '',
      createdAtMs: now,
      updatedAtMs: now,
    };

    coachingRequestsCache.unshift(record);
    if (coachingRequestsCache.length > 500) {
      coachingRequestsCache = coachingRequestsCache.slice(0, 500);
    }
    await persistCoachingStore();

    return res.status(201).json({ ok: true, id });
  });

  app.get('/api/admin/coaching-requests', requireLearner, (_req, res) => {
    const callerEmail = String(res.locals.email || '');
    if (!ADMIN_EMAILS.has(callerEmail)) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    return res.json({ items: coachingRequestsCache });
  });

  app.patch('/api/admin/coaching-requests/:id', requireLearner, async (req, res) => {
    const callerEmail = String(res.locals.email || '');
    if (!ADMIN_EMAILS.has(callerEmail)) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    const id = String(req.params.id || '');
    const target = coachingRequestsCache.find((r) => r.id === id);
    if (!target) {
      return res.status(404).json({ error: 'Coaching request not found.' });
    }
    const nextStatus =
      typeof req.body?.status === 'string' && VALID_COACHING_STATUSES.has(req.body.status)
        ? (req.body.status as StoredCoachingRequest['status'])
        : target.status;
    const nextNote =
      typeof req.body?.adminNote === 'string'
        ? req.body.adminNote.trim().slice(0, 500)
        : target.adminNote;

    target.status = nextStatus;
    target.adminNote = nextNote;
    target.updatedAtMs = Date.now();
    await persistCoachingStore();
    return res.json({ ok: true });
  });

  // -------------------------------------------------------------------------
  // Direct Post-Lesson Material Reviews Inbox (guest + fallback submit;
  // Admin reads & updates status via Firebase ID Token verification)
  // -------------------------------------------------------------------------
  interface StoredLessonReview {
    id: string;
    userId: string;
    learnerName: string;
    learnerEmail: string;
    lessonId: string;
    weekNumber: number;
    dayNumber: number;
    lessonTitle: string;
    rating: number;
    difficulty: 'too_easy' | 'just_right' | 'too_hard';
    tags: string[];
    comment: string;
    languageMode: 'bilingual' | 'vi' | 'en';
    status: 'new' | 'reviewed' | 'resolved';
    adminNote: string;
    createdAtMs: number;
    updatedAtMs: number;
  }

  const REVIEWS_STORE_FILE = process.env.K_SERVICE
    ? '/tmp/escapeless-lesson-reviews.json'
    : path.join(__dirname, '.lesson-reviews.json');
  const VALID_REVIEW_STATUSES = new Set(['new', 'reviewed', 'resolved']);
  const VALID_REVIEW_DIFFS = new Set(['too_easy', 'just_right', 'too_hard']);
  const VALID_REVIEW_TAGS = new Set([
    'audio',
    'vocab',
    'pronunciation',
    'exercises',
    'pace',
    'typo_bug',
  ]);
  const reviewHitsByIp = new Map<string, number[]>();
  const REVIEW_WINDOW_MS = 10 * 60 * 1000;
  const REVIEW_MAX_PER_WINDOW = 15;

  let lessonReviewsCache: StoredLessonReview[] = [];
  try {
    if (fs.existsSync(REVIEWS_STORE_FILE)) {
      const raw = fs.readFileSync(REVIEWS_STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        lessonReviewsCache = parsed.slice(0, 1000);
      }
    }
  } catch {
    lessonReviewsCache = [];
  }

  const persistReviewsStore = async () => {
    try {
      await fsp.writeFile(
        REVIEWS_STORE_FILE,
        JSON.stringify(lessonReviewsCache.slice(0, 1000), null, 2),
        'utf-8'
      );
    } catch {
      // In-memory store stays active on read-only environments
    }
  };

  app.post('/api/lesson-reviews', async (req: Request, res: Response) => {
    const rawIp =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
        : undefined) ||
      req.socket.remoteAddress ||
      'unknown';
    const now = Date.now();
    const recent = (reviewHitsByIp.get(rawIp) || []).filter((t) => now - t < REVIEW_WINDOW_MS);
    if (recent.length >= REVIEW_MAX_PER_WINDOW) {
      return res.status(429).json({
        error: 'Bạn gửi đánh giá hơi nhanh, vui lòng đợi vài phút rồi thử lại nhé.',
      });
    }
    recent.push(now);
    reviewHitsByIp.set(rawIp, recent);

    const lessonId =
      typeof req.body?.lessonId === 'string' && SAFE_ID_RE.test(req.body.lessonId.trim())
        ? req.body.lessonId.trim().slice(0, 40)
        : '';
    const rating =
      typeof req.body?.rating === 'number' && Number.isFinite(req.body.rating)
        ? Math.round(req.body.rating)
        : 0;

    if (!lessonId || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Vui lòng chọn số sao từ 1 đến 5.' });
    }

    const uid =
      typeof req.body?.uid === 'string' && SAFE_ID_RE.test(req.body.uid)
        ? req.body.uid.slice(0, 128)
        : 'guest';
    const learnerName =
      typeof req.body?.learnerName === 'string' && req.body.learnerName.trim()
        ? req.body.learnerName.trim().slice(0, 100)
        : 'Học viên';
    const learnerEmail =
      typeof req.body?.learnerEmail === 'string' ? req.body.learnerEmail.trim().slice(0, 254) : '';
    const weekNumber =
      typeof req.body?.weekNumber === 'number' && Number.isFinite(req.body.weekNumber)
        ? Math.max(1, Math.min(596, Math.round(req.body.weekNumber)))
        : 1;
    const dayNumber =
      typeof req.body?.dayNumber === 'number' && Number.isFinite(req.body.dayNumber)
        ? Math.max(1, Math.min(7, Math.round(req.body.dayNumber)))
        : 1;
    const lessonTitle =
      typeof req.body?.lessonTitle === 'string' && req.body.lessonTitle.trim()
        ? req.body.lessonTitle.trim().slice(0, 160)
        : lessonId;
    const difficulty =
      typeof req.body?.difficulty === 'string' && VALID_REVIEW_DIFFS.has(req.body.difficulty)
        ? (req.body.difficulty as StoredLessonReview['difficulty'])
        : 'just_right';
    const rawTags: unknown[] = Array.isArray(req.body?.tags) ? req.body.tags : [];
    const tags: string[] = Array.from(
      new Set(
        rawTags.filter((t): t is string => typeof t === 'string' && VALID_REVIEW_TAGS.has(t))
      )
    ).slice(0, 6);
    const comment =
      typeof req.body?.comment === 'string' ? req.body.comment.trim().slice(0, 800) : '';
    const languageMode: 'bilingual' | 'vi' | 'en' =
      req.body?.languageMode === 'en' || req.body?.languageMode === 'vi'
        ? req.body.languageMode
        : 'bilingual';

    const existing =
      uid !== 'guest'
        ? lessonReviewsCache.find((r) => r.userId === uid && r.lessonId === lessonId)
        : undefined;

    if (existing) {
      existing.learnerName = learnerName;
      existing.learnerEmail = learnerEmail || existing.learnerEmail;
      existing.rating = rating;
      existing.difficulty = difficulty;
      existing.tags = tags;
      existing.comment = comment;
      existing.languageMode = languageMode;
      existing.status = 'new';
      existing.updatedAtMs = now;
      await persistReviewsStore();
      return res.json({ ok: true, id: existing.id });
    }

    const id = `rev_${now}_${crypto.randomBytes(4).toString('hex')}`;
    const record: StoredLessonReview = {
      id,
      userId: uid,
      learnerName,
      learnerEmail,
      lessonId,
      weekNumber,
      dayNumber,
      lessonTitle,
      rating,
      difficulty,
      tags,
      comment,
      languageMode,
      status: 'new',
      adminNote: '',
      createdAtMs: now,
      updatedAtMs: now,
    };

    lessonReviewsCache.unshift(record);
    lessonReviewsCache = lessonReviewsCache.slice(0, 1000);
    await persistReviewsStore();
    return res.json({ ok: true, id });
  });

  app.get('/api/admin/lesson-reviews', requireLearner, (req: Request, res: Response) => {
    const callerEmail = String(res.locals.email || '');
    if (!ADMIN_EMAILS.has(callerEmail)) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    return res.json({ items: lessonReviewsCache });
  });

  app.patch('/api/admin/lesson-reviews/:id', requireLearner, async (req: Request, res: Response) => {
    const callerEmail = String(res.locals.email || '');
    if (!ADMIN_EMAILS.has(callerEmail)) {
      return res.status(403).json({ error: 'Admin access required.' });
    }
    const targetId = String(req.params.id || '').trim();
    const target = lessonReviewsCache.find((r) => r.id === targetId);
    if (!target) {
      return res.status(404).json({ error: 'Review not found.' });
    }
    const nextStatus =
      typeof req.body?.status === 'string' && VALID_REVIEW_STATUSES.has(req.body.status)
        ? (req.body.status as StoredLessonReview['status'])
        : target.status;
    const nextNote =
      typeof req.body?.adminNote === 'string'
        ? req.body.adminNote.trim().slice(0, 500)
        : target.adminNote;

    target.status = nextStatus;
    target.adminNote = nextNote;
    target.updatedAtMs = Date.now();
    await persistReviewsStore();
    return res.json({ ok: true });
  });

  // Mount Vite middleware in development (initialized asynchronously so port 3000
  // opens immediately for health checks) or serve built dist/ in production.
  if (process.env.NODE_ENV !== 'production') {
    // Since HMR/WS is intentionally disabled in middlewareMode, serve a clean
    // WebSocket-free /@vite/client so CSS injection and import.meta.hot work
    // without triggering browser "WebSocket closed without opened." errors.
    const NO_WS_VITE_CLIENT = `
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (!url.startsWith('.') && !url.startsWith('/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {
  close() {
    this.parentNode?.removeChild(this);
  }
}
`.trim();

    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript; charset=utf-8').send(NO_WS_VITE_CLIENT);
    });

    let viteMiddleware: express.RequestHandler | null = null;
    const viteReady: Promise<express.RequestHandler> = (async () => {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: 'spa',
      });
      viteMiddleware = vite.middlewares;
      return vite.middlewares;
    })();

    viteReady.catch((err) => {
      console.error('Failed to initialize Vite middleware:', err);
    });

    app.use((req, res, next) => {
      if (viteMiddleware) {
        viteMiddleware(req, res, next);
        return;
      }
      viteReady
        .then((mw) => mw(req, res, next))
        .catch((err) => next(err));
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distPath, 'index.html');
    const cachedIndexHtml = fs.existsSync(indexHtmlPath)
      ? fs.readFileSync(indexHtmlPath, 'utf-8')
      : null;

    app.use(express.static(distPath, { index: false }));
    app.get('*', (req, res) => {
      if (!cachedIndexHtml) {
        res.sendFile(indexHtmlPath);
        return;
      }
      const envOrigin = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
      const protoHeader = req.headers['x-forwarded-proto'];
      const proto =
        typeof protoHeader === 'string' && protoHeader.length > 0
          ? protoHeader.split(',')[0].trim()
          : req.protocol || 'https';
      const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
      const host =
        typeof hostHeader === 'string' && hostHeader.length > 0
          ? hostHeader.split(',')[0].trim()
          : '';
      const origin = envOrigin || (host ? `${proto}://${host}` : '');
      const renderedHtml = origin
        ? cachedIndexHtml.replace(/content="\/og-cover\.jpg"/g, `content="${origin}/og-cover.jpg"`)
        : cachedIndexHtml;
      res.type('html').send(renderedHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Escapeless English server listening on http://localhost:${PORT}`);
  });

  // Cache layers warm up in the background; requests work before they finish.
  void initDiskCache();
  void initBucketCache();
}

createApp().catch((err) => {
  console.error('Failed to start Escapeless English server:', err);
  process.exit(1);
});
