export type AuthUser = { id: string; email?: string; is_anonymous?: boolean };
export type AuthSession = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  expires_in?: number;
  user: AuthUser;
};
export type DirectoryRow = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  port: number;
  edition: 'Java' | 'Bedrock';
  version: string;
  region: string;
  game_modes: string[];
  discord_url: string | null;
  votes_count: number;
  created_at: string;
};

const API_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';
const API_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ?? '';
const SESSION_KEY = 'mineseek-auth-session-v1';
const AUTH_EVENT = 'mineseek-auth-session-change';

export const backendConfigured = Boolean(API_URL && API_KEY);
const authUrl = (path: string) => `${API_URL}/auth/v1/${path}`;
const restUrl = (path: string) => `${API_URL}/rest/v1/${path}`;

function savedSession(): AuthSession | null {
  try {
    const value = localStorage.getItem(SESSION_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as AuthSession;
    return parsed.access_token && parsed.refresh_token && parsed.expires_at ? parsed : null;
  } catch {
    return null;
  }
}

function persistSession(session: AuthSession | null) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new CustomEvent<AuthSession | null>(AUTH_EVENT, { detail: session }));
}

function responseError(payload: unknown, fallback: string) {
  if (payload && typeof payload === 'object') {
    const detail = payload as { message?: string; msg?: string; error_description?: string; error?: string };
    return detail.message || detail.msg || detail.error_description || detail.error || fallback;
  }
  return fallback;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(responseError(payload, `Request failed (${response.status})`));
  return payload as T;
}

function apiHeaders(session?: AuthSession | null): HeadersInit {
  return {
    apikey: API_KEY,
    Authorization: `Bearer ${session?.access_token ?? API_KEY}`,
    'Content-Type': 'application/json',
  };
}

function sessionFromHash(): AuthSession | null {
  if (!window.location.hash) return null;
  const values = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = values.get('access_token');
  const refreshToken = values.get('refresh_token');
  if (!accessToken || !refreshToken) return null;
  const expiresIn = Number(values.get('expires_in') || '3600');
  return {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_at: Number(values.get('expires_at')) || Math.floor(Date.now() / 1000) + expiresIn,
    user: { id: '' },
  };
}

let restoreInFlight: Promise<AuthSession | null> | null = null;
export function restoreAuthSession(): Promise<AuthSession | null> {
  if (restoreInFlight) return restoreInFlight;
  restoreInFlight = restoreAuthSessionOnce().finally(() => { restoreInFlight = null; });
  return restoreInFlight;
}

async function restoreAuthSessionOnce(): Promise<AuthSession | null> {
  if (!backendConfigured) return null;
  const callbackSession = sessionFromHash();
  let session = callbackSession ?? savedSession();
  if (callbackSession) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  if (!session) return null;

  try {
    if (session.expires_at <= Math.floor(Date.now() / 1000) + 60) {
      const refreshed = await parseResponse<AuthSession>(await fetch(authUrl('token?grant_type=refresh_token'), {
        method: 'POST',
        headers: apiHeaders(),
        body: JSON.stringify({ refresh_token: session.refresh_token }),
      }));
      session = {
        ...refreshed,
        expires_at: refreshed.expires_at || Math.floor(Date.now() / 1000) + (refreshed.expires_in ?? 3600),
      };
    }
    const user = await parseResponse<AuthUser>(await fetch(authUrl('user'), {
      headers: apiHeaders(session),
    }));
    session = { ...session, user };
    persistSession(session);
    return session;
  } catch {
    persistSession(null);
    return null;
  }
}

export function listenToAuthSession(callback: (session: AuthSession | null) => void) {
  const handler = (event: Event) => callback((event as CustomEvent<AuthSession | null>).detail);
  window.addEventListener(AUTH_EVENT, handler);
  return () => window.removeEventListener(AUTH_EVENT, handler);
}

export async function requestMagicLink(email: string, redirectTo: string, captchaToken: string) {
  if (!backendConfigured) throw new Error('Sign-in is not available until the database connection is configured.');
  const query = new URLSearchParams({ redirect_to: redirectTo });
  await parseResponse(await fetch(authUrl(`otp?${query}`), {
    method: 'POST',
    headers: apiHeaders(),
    body: JSON.stringify({ email: email.trim(), create_user: true, gotrue_meta_security: { captcha_token: captchaToken } }),
  }));
}

export async function signOut(session: AuthSession | null) {
  try {
    if (session && backendConfigured) {
      await fetch(authUrl('logout'), { method: 'POST', headers: apiHeaders(session) });
    }
  } catch {
    // Keep local sign-out effective if the auth server is unreachable.
  } finally {
    persistSession(null);
  }
}

export async function loadPublishedServers(session?: AuthSession | null): Promise<DirectoryRow[]> {
  if (!backendConfigured) throw new Error('The shared directory connection is not configured.');
  const fields = 'id,slug,name,tagline,description,address,port,edition,version,region,game_modes,discord_url,votes_count,created_at';
  const query = new URLSearchParams({ select: fields, status: 'eq.published', order: 'created_at.desc', limit: '100' });
  return parseResponse<DirectoryRow[]>(await fetch(restUrl(`servers?${query}`), {
    headers: apiHeaders(session),
    cache: 'no-store',
  }));
}

export type ServerSubmission = {
  owner_id: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  port: number;
  edition: 'Java' | 'Bedrock';
  version: string;
  region: string;
  game_modes: string[];
  discord_url: string | null;
};

export async function submitServerListing(session: AuthSession, submission: ServerSubmission) {
  const result = await parseResponse<Array<{ id: string }>>(await fetch(restUrl('server_submissions'), {
    method: 'POST',
    headers: { ...apiHeaders(session), Prefer: 'return=representation' },
    body: JSON.stringify([{ ...submission, owner_id: session.user.id }]),
  }));
  return result[0];
}

export async function voteForServer(session: AuthSession, serverId: string): Promise<number> {
  const inserted = await fetch(restUrl('server_votes'), {
    method: 'POST',
    headers: { ...apiHeaders(session), Prefer: 'return=minimal' },
    body: JSON.stringify([{ server_id: serverId, voter_id: session.user.id }]),
  });
  await parseResponse(inserted);
  const query = new URLSearchParams({ select: 'votes_count', id: `eq.${serverId}`, status: 'eq.published' });
  const rows = await parseResponse<Array<{ votes_count: number }>>(await fetch(restUrl(`servers?${query}`), {
    headers: apiHeaders(session),
    cache: 'no-store',
  }));
  return rows[0]?.votes_count ?? 0;
}

export type ParsedServerAddress = { address: string; port: number };
export function parseServerAddress(raw: string, edition: 'Java' | 'Bedrock'): ParsedServerAddress {
  const value = raw.trim();
  const defaultPort = edition === 'Java' ? 25565 : 19132;
  const match = /^(.*?)(?::(\d{1,5}))?$/.exec(value);
  const address = match?.[1]?.toLowerCase() ?? '';
  const port = match?.[2] ? Number(match[2]) : defaultPort;
  if (!address || port < 1 || port > 65535) throw new Error('Enter a valid server address and port.');
  if (address.length > 253 || address === 'localhost' || address.endsWith('.local') || address.endsWith('.internal') || address.endsWith('.example')) {
    throw new Error('Enter a public Minecraft server address.');
  }
  const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/.test(address);
  if (ipv4) {
    const octets = address.split('.').map(Number);
    const privateAddress = octets.some(value => value > 255) || octets[0] === 0 || octets[0] === 10 ||
      octets[0] === 127 || octets[0] >= 224 || (octets[0] === 169 && octets[1] === 254) ||
      (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) || (octets[0] === 192 && octets[1] === 168);
    if (privateAddress) throw new Error('Use a public server address, not a local or reserved IP address.');
  } else {
    const labels = address.split('.');
    const validDomain = labels.length >= 2 && labels.every(label => label.length > 0 && label.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)) && /^[a-z]{2,63}$/.test(labels[labels.length - 1]);
    if (!validDomain) throw new Error('Enter a valid public hostname, such as play.example.net.');
  }
  return { address, port };
}
