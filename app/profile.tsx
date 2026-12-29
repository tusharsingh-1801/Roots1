import { useState } from 'react';
import { Link } from 'expo-router';
import { Text, TextInput } from 'react-native';
import { useSession } from '../src/auth/Session';
import { Button } from '../src/ui/Button';
import { Screen } from '../src/ui/Screen';
import { colors, gap, type } from '../src/ui/theme';

export default function Profile() {
  const { profile, logout, save } = useSession();
  const [name, setName] = useState(profile?.displayName ?? '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(exit: boolean) {
    setBusy(true);
    try {
      if (exit) return await logout();
      await save(name.trim());
      setName(name.trim());
      setMessage('Profile saved.');
    } catch { setMessage('Could not complete the request. Please retry.'); }
    finally { setBusy(false); }
  }
  if (!profile) return null;
  return <Screen>
    <Link href="/" replace style={type.body}>← Home</Link>
    <Text accessibilityRole="header" style={type.title}>Your profile</Text>
    <Text style={type.body}>What should ROOTS call you?</Text>
    <TextInput accessibilityLabel="Display name" value={name} editable={!busy} maxLength={80}
      onChangeText={value => { setName(value); setMessage(''); }}
      style={[type.body, { padding: gap.md, borderColor: colors.ink, borderWidth: 1, borderRadius: 12 }]} />
    <Button disabled={busy || !name.trim()} onPress={() => submit(false)} label="Save profile" />
    <Text accessibilityLiveRegion="polite" style={type.body}>{message}</Text>
    <Button disabled={busy} onPress={() => submit(true)} label="Log out on this device" />
  </Screen>;
}
