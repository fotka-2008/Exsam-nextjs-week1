import crypto from 'node:crypto';

const TOKEN_SECRET = process.env.KINOLUX_JWT_SECRET ?? 'kinolux-cinema-secret-key-2026-dushanbe';
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const revokedTokens = new Set();

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const parts = String(storedHash ?? '').split(':');
  const validShape = parts.length === 2 && Boolean(parts[0]) && Boolean(parts[1]);
  switch (validShape) {
    case false:
      return false;
    default: {
      const salt = parts[0];
      const expected = Buffer.from(parts[1], 'hex');
      const actual = crypto.scryptSync(password, salt, 64);
      return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    }
  }
}

function toBase64Url(input) {
  return Buffer.from(input).toString('base64url');
}

function signData(data) {
  return crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
}

export function createToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    email: user.email,
    exp: Date.now() + TOKEN_TTL_MS,
    jti: crypto.randomUUID()
  };
  const encoded = toBase64Url(JSON.stringify(payload));
  const signature = signData(encoded);
  return `${encoded}.${signature}`;
}

export function verifyToken(token) {
  const clean = String(token ?? '').trim();
  const isRevoked = revokedTokens.has(clean);
  const parts = clean.split('.');
  const validParts = !isRevoked && parts.length === 2;
  switch (validParts) {
    case false:
      return null;
    default: {
      const [encoded, signature] = parts;
      const expectedSig = signData(encoded);
      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expectedSig);
      const sigMatches = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
      switch (sigMatches) {
        case false:
          return null;
        default: {
          try {
            const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
            return Number(payload.exp) > Date.now() ? payload : null;
          } catch {
            return null;
          }
        }
      }
    }
  }
}

export function revokeToken(token) {
  const clean = String(token ?? '').trim();
  clean && revokedTokens.add(clean);
}

export function extractBearerToken(req) {
  const header = String(req.headers.authorization ?? '');
  const prefix = 'Bearer ';
  return header.startsWith(prefix) ? header.slice(prefix.length).trim() : '';
}

export function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? '',
    role: user.role,
    status: user.status,
    avatar: user.avatar ?? '',
    createdAt: user.createdAt
  };
}

export function getAuthUser(req, db) {
  const token = extractBearerToken(req);
  const payload = token ? verifyToken(token) : null;
  const user = payload ? db.users.find((item) => item.id === payload.sub) ?? null : null;
  const isActive = Boolean(user) && user.status === 'active';
  return isActive ? { user, token } : { user: null, token: '' };
}
