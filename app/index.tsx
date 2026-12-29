import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const areas = [
  ['Personal AI', 'Think through an idea or plan your day.', '#D6E9D7'],
  ['Automations', 'Choose which routines ROOTS can run.', '#FFE3BF'],
  ['Personal Space', 'Keep your notes and plans together.', '#E6DFF7'],
];

export default function Welcome() {
  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.brand}>ROOTS</Text>
        <Text accessibilityRole="header" style={styles.title}>Your personal{'\n'}AI universe.</Text>
        <Text style={styles.body}>You decide what ROOTS can do for you.</Text>
        <View style={styles.list}>
          {areas.map(([name, description, color], index) => (
            <View key={name} style={styles.row}>
              <Text style={[styles.number, { backgroundColor: color }]}>0{index + 1}</Text>
              <View style={styles.copy}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.body}>{description}</Text>
              </View>
            </View>
          ))}
        </View>
        <Text style={styles.note}>Preview only · No accounts connected or actions enabled</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF9F3' },
  page: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', padding: 24, paddingVertical: 44 },
  brand: { color: '#326145', letterSpacing: 5, fontSize: 16, fontWeight: '800' },
  title: { marginTop: 42, marginBottom: 12, fontSize: 42, lineHeight: 48, fontWeight: '700', letterSpacing: -1.5, color: '#173B2C' },
  body: { fontSize: 16, lineHeight: 23, color: '#506259' },
  list: { marginVertical: 34 },
  row: { flexDirection: 'row', gap: 16, borderTopWidth: 1, borderColor: '#D9DFD6', paddingVertical: 22 },
  number: { alignSelf: 'flex-start', padding: 12, borderRadius: 30, fontWeight: '600', color: '#173B2C' },
  copy: { flex: 1, gap: 4 },
  name: { fontSize: 19, fontWeight: '600', color: '#173B2C' },
  note: { marginTop: 'auto', fontSize: 13, lineHeight: 20, color: '#506259' },
});
