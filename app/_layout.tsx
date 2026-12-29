import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator } from 'react-native';
import { SessionProvider, useSession } from '../src/auth/Session';

function Routes() {
  const { profile, loading } = useSession();
  if (loading) return <ActivityIndicator accessibilityLabel="Restoring session" />;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!profile}>
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
      </Stack.Protected>
      <Stack.Protected guard={!!profile}>
        <Stack.Screen name="profile" />
      </Stack.Protected>
    </Stack>
  );
}

export default function Layout() {
  return <SessionProvider><StatusBar style="dark" /><Routes /></SessionProvider>;
}
