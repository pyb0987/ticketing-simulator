import { View, Text, StyleSheet } from 'react-native';
import { THEME } from '../state/constants';

export default function HomeScreen({ navigate }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>홈</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: THEME.text,
    fontFamily: 'NotoSansKR_700Bold',
  },
});
