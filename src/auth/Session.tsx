import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { AppState, Platform } from 'react-native';
import * as Auth from 'expo-auth-session';
import * as Store from 'expo-secure-store';
import * as Browser from 'expo-web-browser';
import { openSession, updateName, Unauthorized, type Profile } from '../api/session';

Browser.maybeCompleteAuthSession();
const domain = process.env.EXPO_PUBLIC_AUTH_DOMAIN;
const clientId = process.env.EXPO_PUBLIC_AUTH_CLIENT_ID;
const audience = process.env.EXPO_PUBLIC_AUTH_AUDIENCE;
export const configured = !!(domain && /^[a-z0-9.-]+$/i.test(domain) && clientId && audience &&
  process.env.EXPO_PUBLIC_API_URL?.startsWith('https://'));
const key = 'roots.session.v1';
const native = Platform.OS !== 'web';
type Credentials = { token: string; expires: number };
type Session = Credentials & { profile: Profile };
type Mode = 'login' | 'signup' | 'google';
const Context = createContext<{
  profile?: Profile; loading: boolean; login: (mode: Mode) => Promise<boolean>;
  logout: () => Promise<void>; save: (value: string) => Promise<void>;
} | null>(null);
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error('Missing session provider');
  return value;
}

export function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session>();
  const [loading, setLoading] = useState(native && configured);
  async function logout() {
    if (native) await Store.deleteItemAsync(key);
    setSession(undefined);
  }
  useEffect(() => {
    if (!native || !configured) return;
    let active = true;
    async function restore() {
      const raw = await Store.getItemAsync(key);
      if (!raw) return;
      const c: Credentials = JSON.parse(raw);
      if (!c.token || !(c.expires > Date.now())) return Store.deleteItemAsync(key);
      const profile = await openSession(c.token);
      if (active) setSession({ ...c, profile });
    }
    restore().catch(() => Store.deleteItemAsync(key).catch(() => {}))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!session) return;
    const expire = () => {
      if (Date.now() >= session.expires) logout().catch(() => setSession(undefined));
    };
    const timer = setTimeout(expire, Math.max(0, session.expires - Date.now()) + 50);
    const sub = AppState.addEventListener('change', expire);
    return () => { clearTimeout(timer); sub.remove(); };
  }, [session]);

  async function login(mode: Mode) {
    if (!configured || !clientId || !audience) throw new Error('Missing configuration');
    const redirectUri = Auth.makeRedirectUri({ scheme: 'roots1', path: 'callback' });
    const endpoints = { authorizationEndpoint: 'https://' + domain + '/authorize',
      tokenEndpoint: 'https://' + domain + '/oauth/token' };
    const req = new Auth.AuthRequest({
      clientId, redirectUri, usePKCE: true, responseType: Auth.ResponseType.Code,
      scopes: ['openid', 'profile', 'email'],
      extraParams: { audience, prompt: 'login', ...(mode === 'signup' && { screen_hint: 'signup' }),
        ...(mode === 'google' && { connection: 'google-oauth2' }) },
    });
    const result = await req.promptAsync(endpoints);
    if (result.type === 'cancel' || result.type === 'dismiss') return false;
    if (result.type !== 'success' || !req.codeVerifier || !result.params.code) throw new Error('Login failed');
    const tokens = await Auth.exchangeCodeAsync({ clientId, redirectUri, code: result.params.code,
      extraParams: { code_verifier: req.codeVerifier } }, endpoints);
    const c = { token: tokens.accessToken, expires: Date.now() + Math.min(tokens.expiresIn ?? 3600, 3600) * 1000 };
    const profile = await openSession(c.token);
    if (native) await Store.setItemAsync(key, JSON.stringify(c));
    setSession({ ...c, profile });
    return true;
  }
  async function save(value: string) {
    if (!session) throw new Error('Signed out');
    try {
      const displayName = await updateName(session.token, value);
      setSession(old => old === session ? { ...old, profile: { ...old.profile, displayName } } : old);
    } catch (error) {
      if (error instanceof Unauthorized) await logout();
      throw error;
    }
  }
  return <Context.Provider value={{ profile: session?.profile, loading, login, logout, save }}>{children}</Context.Provider>;
}
