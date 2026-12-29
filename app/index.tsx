import { useSession } from '../src/auth/Session';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { areas } from '../src/features/areas/catalog';
import { Screen } from '../src/ui/Screen';
import { colors, gap, type } from '../src/ui/theme';

export default function Welcome() {
  const { profile } = useSession();
  return (
    <Screen>
      <View style={{flexDirection: "row", justifyContent: "space-between", alignItems: "center"}}>
        <Text style={[type.label, styles.brand]}>ROOTS</Text>
        <Link style={type.heading} href={profile ? "/profile" : "/login"}>{profile ? "Profile" : "Log in"}</Link>
      </View>
      <Text accessibilityRole="header" style={type.title}>Your personal{'\n'}AI universe.</Text>
      <Text style={type.body}>You decide what ROOTS can do for you.</Text>
      {Object.values(areas).map(area => (
        <Link key={area.path} href={area.path} asChild>
          <Pressable accessibilityLabel={area.name} accessibilityHint={area.description}
            style={({ pressed }) => [styles.row, { backgroundColor: area.color, opacity: pressed ? 0.7 : 1 }]}>
            <View style={styles.copy}>
              <Text style={type.heading}>{area.name}</Text>
              <Text style={type.body}>{area.description}</Text>
            </View>
            <Text style={type.heading}>→</Text>
          </Pressable>
        </Link>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { marginVertical: gap.md, letterSpacing: 5, color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', padding: gap.md, gap: gap.md, borderRadius: 20 },
  copy: { flex: 1, gap: 4 },
});
