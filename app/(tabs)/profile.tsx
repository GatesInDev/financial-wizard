import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useTransactionStore } from '../../src/store/useTransactionStore';
import { useGoalStore } from '../../src/store/useGoalStore';
import { Avatar } from '../../src/components/ui/Avatar';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Colors } from '../../src/constants/colors';
import { formatBRL } from '../../src/lib/formatting';
import { calculateMonthlyBalance, getCurrentMonthTransactions } from '../../src/lib/calculations';

import { getInitials } from '../../src/lib/formatting';
import { Pencil } from 'lucide-react-native';

const AVATAR_COLORS = [Colors.primary, Colors.income, Colors.expense, Colors.warning, Colors.personB, '#06B6D4', '#8B5CF6'];

function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 250, delay, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 250, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slideAnim }] }}>
      {children}
    </Animated.View>
  );
}

export default function ProfileScreen() {
  const { theme, isDark, colors } = useTheme();
  const { settings, updateSettings } = useSettingsStore();
  const { transactions } = useTransactionStore();
  const { goals } = useGoalStore();

  const [editingPerson, setEditingPerson] = useState<'a' | 'b' | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [usdRate, setUsdRate] = useState(settings.usdToBrlRate.toString());
  const [isUsdAuto, setIsUsdAuto] = useState(settings.isUsdRateAuto);

  // Sync state when settings change
  useEffect(() => {
    setUsdRate(settings.usdToBrlRate.toString());
    setIsUsdAuto(settings.isUsdRateAuto);
  }, [settings.usdToBrlRate, settings.isUsdRateAuto]);

  const monthlyTx = getCurrentMonthTransactions(transactions);
  const balance = calculateMonthlyBalance(monthlyTx);
  const activeGoals = goals.filter((g) => !g.isCompleted).length;
  const completedGoals = goals.filter((g) => g.isCompleted).length;

  const startEdit = (person: 'a' | 'b') => {
    const p = person === 'a' ? settings.personA : settings.personB;
    setEditName(p.name);
    setEditColor(p.avatarColor);
    setEditingPerson(person);
  };

  const saveEdit = async () => {
    if (!editName.trim()) { Alert.alert('Nome obrigatório'); return; }
    if (editingPerson === 'a') {
      await updateSettings({ personA: { ...settings.personA, name: editName.trim(), avatarColor: editColor, avatarEmoji: '' } });
    } else {
      await updateSettings({ personB: { ...settings.personB, name: editName.trim(), avatarColor: editColor, avatarEmoji: '' } });
    }
    setEditingPerson(null);
  };

  const saveUsdRate = async () => {
    if (isUsdAuto) {
      await updateSettings({ isUsdRateAuto: true });
      await useSettingsStore.getState().fetchUsdRate();
      Alert.alert('✅ Automático', 'A cotação será atualizada via internet.');
      return;
    }
    const rate = parseFloat(usdRate.replace(',', '.'));
    if (!rate || rate <= 0) { Alert.alert('Taxa inválida'); return; }
    await updateSettings({ usdToBrlRate: rate, isUsdRateAuto: false });
    Alert.alert('✅ Salvo', `Taxa USD/BRL salva como R$ ${rate.toFixed(2)}`);
  };

  const handleTheme = (value: 'light' | 'dark' | 'system') => {
    updateSettings({ theme: value });
  };

  const SettingRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <View style={[styles.settingRow, { borderBottomColor: theme.borderLight }]}>
      <Text style={[styles.settingLabel, { color: theme.text }]}>{label}</Text>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={{ flex: 1, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text }]}>Perfil</Text>

        {/* Persons */}
        <FadeIn delay={0}>
          <View style={[styles.section, { backgroundColor: theme.surface }]}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Conta compartilhada</Text>

            {[settings.personA, settings.personB].map((person, idx) => (
              <TouchableOpacity
                key={person.id}
                style={[styles.personRow, idx === 0 && { borderBottomColor: theme.borderLight, borderBottomWidth: 1 }]}
                onPress={() => startEdit(person.id === 'person_a' ? 'a' : 'b')}
              >
                <Avatar name={person.name} color={person.avatarColor} emoji={person.avatarEmoji} size={48} />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={[styles.personName, { color: theme.text }]}>{person.name}</Text>
                  <Text style={[styles.personSub, { color: theme.textSecondary }]}>
                    Saldo: {formatBRL(idx === 0 ? balance.personABalance : balance.personBBalance)}
                  </Text>
                </View>
                <Pencil size={16} color={theme.textTertiary} strokeWidth={2.5} />
              </TouchableOpacity>
            ))}
          </View>
        </FadeIn>

        {/* Stats */}
        <FadeIn delay={80}>
          <View style={[styles.section, { backgroundColor: theme.surface }]}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Resumo do mês</Text>
            <View style={styles.statsGrid}>
              {[
                { label: 'Transações', value: monthlyTx.length.toString(), color: Colors.primary },
                { label: 'Objetivos ativos', value: activeGoals.toString(), color: Colors.warning },
                { label: 'Metas concluídas', value: completedGoals.toString(), color: Colors.income },
                { label: 'Economizado', value: formatBRL(Math.max(balance.balance, 0)), color: Colors.income },
              ].map((stat) => (
                <View key={stat.label} style={[styles.statCard, { backgroundColor: theme.surfaceSecondary }]}>
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </FadeIn>

        {/* Currency Settings */}
        <FadeIn delay={160}>
          <View style={[styles.section, { backgroundColor: theme.surface }]}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Câmbio USD → BRL</Text>
            <View style={styles.autoRateRow}>
              <Text style={[styles.autoRateText, { color: theme.text }]}>Atualizar automaticamente</Text>
              <Switch
                value={isUsdAuto}
                onValueChange={(val) => {
                  setIsUsdAuto(val);
                  updateSettings({ isUsdRateAuto: val });
                  if (val) useSettingsStore.getState().fetchUsdRate();
                }}
                trackColor={{ false: theme.border, true: Colors.primary }}
              />
            </View>
            <View style={[styles.rateRow, { opacity: isUsdAuto ? 0.6 : 1 }]}>
              <Input
                placeholder="5.70"
                keyboardType="numeric"
                value={usdRate}
                onChangeText={setUsdRate}
                prefix="1 USD = R$"
                containerStyle={{ flex: 1 }}
                editable={!isUsdAuto}
              />
              {!isUsdAuto && (
                <TouchableOpacity
                  style={[styles.rateBtn, { backgroundColor: Colors.primary }]}
                  onPress={saveUsdRate}
                >
                  <Text style={styles.rateBtnText}>Salvar</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </FadeIn>

        {/* Appearance */}
        <FadeIn delay={240}>
          <View style={[styles.section, { backgroundColor: theme.surface }]}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Aparência</Text>
            <View style={styles.themeRow}>
              {[
                { value: 'light', label: 'Claro' },
                { value: 'dark', label: 'Escuro' },
                { value: 'system', label: 'Sistema' },
              ].map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor:
                        settings.theme === opt.value ? Colors.primary : theme.surfaceSecondary,
                    },
                  ]}
                  onPress={() => handleTheme(opt.value as any)}
                >
                  <Text style={[styles.themeBtnText, { color: settings.theme === opt.value ? '#FFF' : theme.text }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </FadeIn>

        {/* App info */}
        <FadeIn delay={320}>
          <View style={[styles.section, { backgroundColor: theme.surface }]}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Sobre</Text>
            <SettingRow label="Versão">
              <Text style={[styles.settingValue, { color: theme.textSecondary }]}>1.0.0 MVP</Text>
            </SettingRow>
            <SettingRow label="Dados">
              <Text style={[styles.settingValue, { color: theme.textSecondary }]}>Armazenamento local</Text>
            </SettingRow>
          </View>
        </FadeIn>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Edit person modal */}
      {editingPerson && (
        <View style={[styles.editModal, { backgroundColor: theme.background }]}>
          <View style={[styles.editHeader, { borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={() => setEditingPerson(null)}>
              <Text style={[styles.cancelBtn, { color: theme.textSecondary }]}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={[styles.editTitle, { color: theme.text }]}>
              Editar {editingPerson === 'a' ? settings.personA.name : settings.personB.name}
            </Text>
            <TouchableOpacity onPress={saveEdit}>
              <Text style={[styles.saveBtn]}>Salvar</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={{ padding: 20 }} keyboardShouldPersistTaps="handled">
            <View style={{ alignItems: 'center', marginBottom: 20 }}>
              <Avatar name={editName} color={editColor} size={72} />
            </View>
            <Input label="Nome" value={editName} onChangeText={setEditName} placeholder="Seu nome" />

            <Text style={[styles.pickerLabel, { color: theme.textSecondary }]}>Cor</Text>
            <View style={styles.colorRow}>
              {AVATAR_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  style={[styles.colorBtn, { backgroundColor: c }, editColor === c && styles.colorSelected]}
                  onPress={() => setEditColor(c)}
                />
              ))}
            </View>
          </ScrollView>
        </View>
      )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  title: { fontSize: 24, fontWeight: '600', paddingHorizontal: 20, paddingVertical: 16, letterSpacing: -0.5 },
  section: { marginHorizontal: 16, marginBottom: 12, borderRadius: 12, overflow: 'hidden', padding: 16 },
  sectionLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 14 },
  personRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  personName: { fontSize: 16, fontWeight: '600' },
  personSub: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  editIcon: { fontSize: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '47%', borderRadius: 10, padding: 14 },
  statValue: { fontSize: 20, fontWeight: '600', letterSpacing: -0.5 },
  statLabel: { fontSize: 11, fontWeight: '500', marginTop: 4 },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  settingLabel: { fontSize: 14, fontWeight: '500' },
  settingValue: { fontSize: 14 },
  autoRateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  autoRateText: { fontSize: 14, fontWeight: '500' },
  rateRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-end' },
  rateBtn: { paddingHorizontal: 14, paddingVertical: 14, borderRadius: 10 },
  rateBtnText: { color: '#FFF', fontWeight: '600' },
  themeRow: { flexDirection: 'row', gap: 8 },
  themeBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  themeBtnText: { fontSize: 12, fontWeight: '500' },
  editModal: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  editHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth, paddingTop: 60 },
  cancelBtn: { fontSize: 15, fontWeight: '500' },
  editTitle: { fontSize: 16, fontWeight: '600' },
  saveBtn: { fontSize: 15, fontWeight: '600', color: Colors.primary },
  pickerLabel: { fontSize: 13, fontWeight: '600', marginTop: 20, marginBottom: 10 },
  colorRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  colorBtn: { width: 36, height: 36, borderRadius: 18 },
  colorSelected: { borderWidth: 3, borderColor: '#FFF', shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 4, elevation: 4 },
});
