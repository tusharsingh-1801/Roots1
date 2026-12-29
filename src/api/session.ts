export type Profile = { id: string; displayName: string | null; permissions: string[] };
const origin = process.env.EXPO_PUBLIC_API_URL;

export class Unauthorized extends Error {}

async function request(token: string, path: string, method: string, displayName?: string) {
  if (!origin || !token || new URL(origin).protocol !== 'https:') throw new Error('Missing API configuration');
  const response = await fetch(new URL(path, origin).toString(), {
    method, headers: { Authorization: 'Bearer ' + token, ...(displayName !== undefined && { 'Content-Type': 'application/json' }) },
    body: displayName === undefined ? undefined : JSON.stringify({ displayName }),
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 401) throw new Unauthorized();
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}

export async function openSession(token: string): Promise<Profile> {
  await request(token, '/v1/session', 'POST');
  const p = await request(token, '/v1/me', 'GET');
  if (typeof p?.id !== 'string' || !Array.isArray(p.permissions) ||
      !(p.displayName === null || typeof p.displayName === 'string')) throw new Error('Invalid profile');
  return p;
}

export async function updateName(token: string, value: string): Promise<string> {
  const result = await request(token, '/v1/profile', 'PUT', value);
  if (typeof result?.displayName !== 'string') throw new Error('Invalid name');
  return result.displayName;
}
