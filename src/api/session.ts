// Call only after interactive sign-in. Never persist or log bearer tokens here.
export async function openSession(accessToken: string) {
  const origin = process.env.EXPO_PUBLIC_API_URL;
  if (!origin || !accessToken || new URL(origin).protocol !== 'https:') {
    throw new Error('HTTPS API origin and sign-in required');
  }
  async function request(path: string, method: 'GET' | 'POST') {
    const response = await fetch(new URL(path, origin).toString(), {
      method, headers: { Authorization: 'Bearer ' + accessToken },
    });
    if (!response.ok) throw new Error('Session request failed (' + response.status + ')');
    return response;
  }
  await request('/v1/session', 'POST');
  const profile = await (await request('/v1/me', 'GET')).json();
  if (typeof profile?.id !== 'string' || !Array.isArray(profile.permissions) ||
      !profile.permissions.every((p: unknown) => typeof p === 'string')) {
    throw new Error('Invalid profile');
  }
  return profile as { id: string; permissions: string[] };
}
