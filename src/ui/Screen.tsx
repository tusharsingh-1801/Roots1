import type { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, gap, type } from './theme';

export function Screen({ children }: PropsWithChildren) {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {children}
        <Text style={[type.body, styles.footer]}>Preview only · No accounts connected or actions enabled</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', padding: gap.lg, gap: gap.md },
  footer: { marginTop: 'auto', paddingTop: gap.lg, fontSize: 13 },
});
