import { StyleSheet } from 'react-native';

export const colors = {
  paper: '#FAF9F3', ink: '#173B2C', muted: '#465E50', line: '#D4DFD6',
  sage: '#D6E9D7', peach: '#FFE3BF', lavender: '#E6DFF7',
};
export const gap = { sm: 8, md: 16, lg: 24, xl: 40 };
export const type = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '700', letterSpacing: 2, color: colors.muted },
  title: { fontSize: 38, lineHeight: 44, fontWeight: '700', letterSpacing: -1, color: colors.ink },
  heading: { fontSize: 20, fontWeight: '600', color: colors.ink },
  body: { fontSize: 16, lineHeight: 23, color: colors.muted },
});
