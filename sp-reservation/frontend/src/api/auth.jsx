const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function loginWithGoogleCode(code) {
  const res = await fetch(`${API_URL}/auth/google`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.detail?.message || data?.detail || "Google sign-in failed.";
    throw new Error(message);
  }
  return data;
}

export async function fetchCurrentUser() {
  const res = await fetch(`${API_URL}/auth/me`, {
    credentials: "include",
  });
  if (!res.ok) return null;
  return res.json();
}

export async function logoutUser() {
  await fetch(`${API_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}