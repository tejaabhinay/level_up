// The login session lives in localStorage so it survives reloads. Anything
// that changes it announces "auth:changed" so React can follow along.
const TOKEN_KEY = "token";
const USER_KEY = "user";
const EMPTY = { token: null, user: null };

export function readSession() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    return token && user?._id ? { token, user } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("auth:changed"));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("auth:changed"));
}
