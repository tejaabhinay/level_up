// VITE_API_URL is set on the host (e.g. https://your-api.onrender.com/api);
// without it the app talks to a backend running locally.
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Socket.io lives on the same server as the API, at its root.
export const SOCKET_URL = new URL(API_URL, window.location.origin).origin;
