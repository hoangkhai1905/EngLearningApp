import { Alert, StatusBar, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { db } from '../../services/database';

export default function SettingsScreen() {
  const { theme, isDark, toggleTheme } = useTheme();

  const handleResetData = () => {
    Alert.alert(
      'Xóa dữ liệu',
      'Bạn có chắc muốn xóa toàn bộ dữ liệu học tập? Hành động này không thể hoàn tác.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await db.clearData();
              Alert.alert('Thành công', 'Đã xóa toàn bộ dữ liệu học tập');
            } catch (error) {
              Alert.alert('Lỗi', 'Không thể xóa dữ liệu');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <Text style={[styles.title, { color: theme.text }]}>Cài đặt</Text>

      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingTitle, { color: theme.text }]}>
              Chế độ tối
            </Text>
            <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
              Bật/tắt giao diện tối
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: theme.card }]}>
        <TouchableOpacity style={styles.settingRow} onPress={handleResetData}>
          <View style={styles.settingInfo}>
            <Text style={[styles.settingTitle, { color: theme.danger }]}>
              Xóa dữ liệu học tập
            </Text>
            <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
              Xóa toàn bộ lịch sử và tiến trình học
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          VocabMaster v1.0.0
        </Text>
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          Made with ❤️ for learners
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 24 },
  section: { borderRadius: 12, marginBottom: 16, overflow: 'hidden' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  settingInfo: { flex: 1, marginRight: 16 },
  settingTitle: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  settingDesc: { fontSize: 14 },
  footer: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 32 },
  footerText: { fontSize: 14, marginBottom: 4 },
});