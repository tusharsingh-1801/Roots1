import { useState } from 'react';
import { Link } from 'expo-router';
import { Text } from 'react-native';
import { Screen } from '../ui/Screen';
import { Button } from '../ui/Button';
import { type } from '../ui/theme';
import { configured, useSession } from './Session';

export function Access({ signup = false }: { signup?: boolean }) {
  const { login } = useSession();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function start(google: boolean) {
    setBusy(true);
    setMessage('');
    try {
      if (!await login(google ? 'google' : signup ? 'signup' : 'login')) setMessage('Sign-in cancelled.');
    } catch {
      setMessage('Could not sign in. Check your connection and try again.');
    } finally { setBusy(false); }
  }
  return <Screen>
    <Link style={type.body} href="/" replace>← Home</Link>
    <Text style={type.label}>ROOTS</Text>
    <Text accessibilityRole="header" style={type.title}>{signup ? 'Create an account' : 'Welcome back'}</Text>
    <Text style={type.body}>Your browser will open to verify your identity.</Text>
    <Button disabled={busy || !configured} label="Continue with Google" onPress={() => start(true)} />
    <Button disabled={busy || !configured} label={signup ? 'Sign up with email' : 'Log in with email'} onPress={() => start(false)} />
    {!configured && <Text style={type.body}>Sign-in is not configured for this build. You can still explore the examples on Home.</Text>}
    <Text accessibilityLiveRegion="polite" style={type.body}>{busy ? 'Waiting for sign-in…' : message}</Text>
    <Link style={type.heading} replace href={signup ? '/login' : '/signup'}>{signup ? 'Already registered? Log in' : 'Create an account'}</Link>
  </Screen>;
}
