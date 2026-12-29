import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Screen } from '../../ui/Screen';
import { colors, gap, type } from '../../ui/theme';
import type { Area } from './catalog';

export function AreaPreview({ area }: { area: Area }) {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Screen>
      <Pressable accessibilityRole="button" accessibilityLabel="Back to home"
        onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
        style={styles.back}>
        <Text style={type.body}>← Home</Text>
      </Pressable>
      <Text accessibilityRole="header" style={type.title}>{area.name}</Text>
      <Text style={type.body}>{area.description}</Text>
      <Text style={type.label}>EXAMPLES</Text>
      {area.examples.map(([title, detail], i) => (
        <Pressable key={title} accessibilityRole="button" accessibilityState={{ expanded: open === i }}
          onPress={() => setOpen(open === i ? null : i)}
          style={[styles.example, open === i && { backgroundColor: area.color }]}>
          <Text style={type.heading}>{open === i ? '−' : '+'}  {title}</Text>
          {open === i && <Text style={type.body}>{detail}</Text>}
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', paddingRight: gap.md },
  example: { padding: gap.md, borderRadius: 20, borderWidth: 1, borderColor: colors.line, gap: gap.sm },
});
