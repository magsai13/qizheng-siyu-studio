const AUTH_STORAGE_KEY = "qzsy_studio_client_auth_v1";

// SHA-256 digest of "<username>:<password>" (no plaintext credentials stored in client bundle)
const EXPECTED_CREDENTIAL_SHA256 =
  "5119066579f5ac968c85312b32a1c8bf815b0a6eec1cb07ce715e60da6d1c58a";

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyClientCredentials(
  username: string,
  password: string
): Promise<boolean> {
  const candidate = await sha256Hex(`${username.trim()}:${password}`);
  return candidate === EXPECTED_CREDENTIAL_SHA256;
}

export function setClientSession(username: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    AUTH_STORAGE_KEY,
    JSON.stringify({ username: username.trim(), signedInAt: Date.now() })
  );
}

export function getClientSession(): { username: string; signedInAt: number } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { username?: string; signedInAt?: number };
    if (!parsed.username) return null;
    return { username: parsed.username, signedInAt: parsed.signedInAt ?? 0 };
  } catch {
    return null;
  }
}

export function clearClientSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
}
