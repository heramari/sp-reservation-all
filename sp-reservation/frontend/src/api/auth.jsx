// src/api/auth.js
import api, { getErrorMessage } from "./client";

export async function loginWithGoogleCode(code) {
  try {
    const { data } = await api.post("/auth/google", { code });
    return data;
  } catch (err) {
    throw new Error(getErrorMessage(err, "Google sign-in failed."));
  }
}

export async function fetchCurrentUser() {
  try {
    const { data } = await api.get("/auth/me");
    return data;
  } catch {
    return null;
  }
}

export async function logoutUser() {
  await api.post("/auth/logout");
}