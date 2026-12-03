const crypto = require("crypto");
const { promisify } = require("util");
const AppError = require("../errors/AppError");

const scrypt = promisify(crypto.scrypt);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHOTO_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const DAY_MS = 24 * 60 * 60 * 1000;

const sha256 = (v) => crypto.createHash("sha256").update(v).digest("hex");

/** Whitelist: the password hash must never leave the service. */
const toPublicUser = ({ id, name, email, photo }) => ({ id, name, email, photo: photo || null });

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}

async function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const expected = Buffer.from(hash, "hex");
  const key = await scrypt(password, salt, expected.length);
  return crypto.timingSafeEqual(key, expected);
}

function createAuthService(store, { sessionTtlDays, maxPhotoLength }) {
  function validateSignup({ name, email, password, photo }) {
    const cleanName = typeof name === "string" ? name.trim() : "";
    if (cleanName.length < 2 || cleanName.length > 50) {
      throw new AppError(400, "Name must be 2 to 50 characters");
    }
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!EMAIL_RE.test(cleanEmail)) throw new AppError(400, "Enter a valid email address");
    if (typeof password !== "string" || password.length < 8 || password.length > 128) {
      throw new AppError(400, "Password must be at least 8 characters");
    }
    let cleanPhoto = null;
    if (photo) {
      if (typeof photo !== "string" || photo.length > maxPhotoLength || !PHOTO_RE.test(photo)) {
        throw new AppError(400, "Photo must be a PNG, JPEG or WebP image under 150 KB");
      }
      cleanPhoto = photo;
    }
    return { name: cleanName, email: cleanEmail, password, photo: cleanPhoto };
  }

  function createSession(userId) {
    const { sessions } = store.state;
    const now = Date.now();
    store.state.sessions = sessions.filter((s) => s.expiresAt > now); // prune expired
    const token = crypto.randomBytes(32).toString("hex");
    // Only a hash of the token is stored, so a leaked db.json can't be replayed.
    store.state.sessions.push({ tokenHash: sha256(token), userId, expiresAt: now + sessionTtlDays * DAY_MS });
    return token;
  }

  async function signup(input) {
    const data = validateSignup(input || {});
    if (store.state.users.some((u) => u.email === data.email)) {
      throw new AppError(409, "An account with this email already exists");
    }
    const user = {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      passwordHash: await hashPassword(data.password),
      photo: data.photo, // null -> the client shows a default avatar
      createdAt: new Date().toISOString(),
    };
    store.state.users.push(user);
    const token = createSession(user.id);
    store.save();
    return { token, user: toPublicUser(user) };
  }

  async function login({ email, password } = {}) {
    const invalid = new AppError(401, "Invalid email or password"); // same message for both cases
    if (typeof email !== "string" || typeof password !== "string") throw invalid;
    const user = store.state.users.find((u) => u.email === email.trim().toLowerCase());
    if (!user || !(await verifyPassword(password, user.passwordHash))) throw invalid;
    const token = createSession(user.id);
    store.save();
    return { token, user: toPublicUser(user) };
  }

  /** Returns the public user for a valid, unexpired token, otherwise null. */
  function authenticate(token) {
    if (!token) return null;
    const hash = sha256(token);
    const session = store.state.sessions.find((s) => s.tokenHash === hash && s.expiresAt > Date.now());
    const user = session && store.state.users.find((u) => u.id === session.userId);
    return user ? toPublicUser(user) : null;
  }

  function logout(token) {
    const hash = sha256(token);
    store.state.sessions = store.state.sessions.filter((s) => s.tokenHash !== hash);
    store.save();
  }

  return { signup, login, authenticate, logout };
}

module.exports = { createAuthService };
