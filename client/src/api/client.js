const BASE = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "coy_token";

// localStorage can throw (private mode, blocked storage), so never assume it works.
export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const setToken = (t) => { try { localStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ } };
export const clearToken = () => { try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } };

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

const post = (path, data) => request(path, { method: "POST", body: JSON.stringify(data) });

// Discover
export const fetchFeed = () => request("/feed?limit=30").then((r) => r.data);
export const fetchMatches = () => request("/matches").then((r) => r.data);
/** action: "like" | "pass" -> { match: boolean, profile?: Profile } */
export const sendSwipe = (profileId, action) => post("/swipe", { profileId, action });

// Auth
export const signupRequest = (data) => post("/auth/signup", data);
export const loginRequest = (email, password) => post("/auth/login", { email, password });
export const logoutRequest = () => post("/auth/logout", {});
export const fetchMe = () => request("/auth/me").then((r) => r.user);
