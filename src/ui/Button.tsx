import { Pressable, Text } from 'react-native';
import { colors, gap, type } from './theme';

export function Button({ label, disabled, onPress }: { label: string; disabled: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({ pressed }) => ({ padding: gap.md, borderRadius: 16, backgroundColor: colors.ink,
      opacity: disabled ? 0.55 : pressed ? 0.8 : 1 })}>
    <Text style={[type.body, { textAlign: 'center', color: colors.paper }]}>{label}</Text>
  </Pressable>;
}
