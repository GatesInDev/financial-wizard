import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { TransactionType, SplitType, Currency } from '../../types/transaction';
import { DEFAULT_CATEGORIES, getCategoryById, getCategoryIcon } from '../../constants/categories';
import { getSplitDefaults } from '../../lib/calculations';

interface AddTransactionModalProps {
  visible: boolean;
  onClose: () => void;
  defaultType?: TransactionType;
}

export const AddTransactionModal = ({ visible, onClose, defaultType = 'expense' }: AddTransactionModalProps) => {
  const { theme } = useTheme();
  const { addTransaction } = useTransactionStore();
  const { settings } = useSettingsStore();

  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>('BRL');
  const [categoryId, setCategoryId] = useState('food');
  const [description, setDescription] = useState('');
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [customA, setCustomA] = useState('50');
  const [isLoading, setIsLoading] = useState(false);

  const categories = DEFAULT_CATEGORIES.filter(
    (c) => c.type === type || c.type === 'both'
  );

  const splitOptions: { value: SplitType; label: string }[] = [
    { value: 'equal', label: '50/50' },
    { value: 'person_a', label: settings.personA.name },
    { value: 'person_b', label: settings.personB.name },
    { value: 'custom', label: 'Personalizado' },
  ];

  const handleSave = async () => {
    const numAmount = parseFloat(amount.replace(',', '.'));
    if (!numAmount || numAmount <= 0) {
      Alert.alert('Valor inválido', 'Por favor insira um valor válido.');
      return;
    }

    setIsLoading(true);
    const splits = getSplitDefaults(splitType);
    const percentA = splitType === 'custom' ? parseFloat(customA) : splits.a;
    const percentB = splitType === 'custom' ? 100 - parseFloat(customA) : splits.b;

    const amountBRL = currency === 'USD'
      ? numAmount * settings.usdToBrlRate
      : undefined;

    try {
      await addTransaction({
        amount: numAmount,
        currency,
        amountBRL,
        type,
        categoryId,
        description: description.trim() || undefined,
        date: new Date().toISOString(),
        splitType,
        splitPercentageA: percentA,
        splitPercentageB: percentB,
        isRecurring: false,
      });
      // Reset form
      setAmount('');
      setDescription('');
      setCategoryId(type === 'expense' ? 'food' : 'salary');
      setSplitType('equal');
      setCustomA('50');
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.cancelBtn, { color: theme.textSecondary }]}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={[styles.title, { color: theme.text }]}>Nova transação</Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={[styles.saveBtn, { color: Colors.primary }]}>Salvar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Type Toggle */}
            <View style={[styles.typeToggle, { backgroundColor: theme.surfaceSecondary }]}>
              {(['expense', 'income'] as TransactionType[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[
                    styles.typeBtn,
                    type === t && {
                      backgroundColor: t === 'expense' ? Colors.expense : Colors.income,
                    },
                  ]}
                  onPress={() => {
                    setType(t);
                    setCategoryId(t === 'expense' ? 'food' : 'salary');
                  }}
                >
                  <Text style={[styles.typeBtnText, type === t && styles.typeBtnActive]}>
                    {t === 'expense' ? 'Gasto' : 'Ganho'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Amount */}
            <View style={styles.amountSection}>
              <View style={styles.amountRow}>
                <Input
                  label="Valor"
                  placeholder="0,00"
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  prefix={currency === 'BRL' ? 'R$' : '$'}
                  containerStyle={{ flex: 1 }}
                />
                {/* Currency toggle */}
                <View style={styles.currencyToggle}>
                  {(['BRL', 'USD'] as Currency[]).map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[
                        styles.currencyBtn,
                        currency === c && { backgroundColor: Colors.primary },
                      ]}
                      onPress={() => setCurrency(c)}
                    >
                      <Text style={[styles.currencyBtnText, currency === c && { color: '#FFF' }]}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              {currency === 'USD' && (
                <Text style={[styles.rateNote, { color: theme.textTertiary }]}>
                  Taxa: 1 USD = R$ {settings.usdToBrlRate.toFixed(2)} • ≈ R${' '}
                  {((parseFloat(amount.replace(',', '.')) || 0) * settings.usdToBrlRate).toFixed(2)}
                </Text>
              )}
            </View>

            {/* Description */}
            <Input
              label="Descrição (opcional)"
              placeholder="Ex: almoço no restaurante"
              value={description}
              onChangeText={setDescription}
              containerStyle={styles.section}
            />

            {/* Categories */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Categoria</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor:
                          categoryId === cat.id ? cat.color : theme.surfaceSecondary,
                        borderColor: cat.color + '60',
                        borderWidth: 1,
                      },
                    ]}
                    onPress={() => setCategoryId(cat.id)}
                  >
                    {(() => {
                      const IconComponent = getCategoryIcon(cat.icon);
                      return <IconComponent size={16} color={categoryId === cat.id ? '#FFF' : cat.color} />;
                    })()}
                    <Text
                      style={[
                        styles.catName,
                        { color: categoryId === cat.id ? '#FFF' : theme.text },
                      ]}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Split */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Divisão</Text>
              <View style={styles.splitRow}>
                {splitOptions.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.splitChip,
                      {
                        backgroundColor:
                          splitType === opt.value ? Colors.primary : theme.surfaceSecondary,
                      },
                    ]}
                    onPress={() => setSplitType(opt.value)}
                  >
                    <Text
                      style={[
                        styles.splitChipText,
                        { color: splitType === opt.value ? '#FFF' : theme.text },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {splitType === 'custom' && (
                <View style={[styles.customSplit, { backgroundColor: theme.surfaceSecondary }]}>
                  <Text style={[styles.customSplitLabel, { color: theme.textSecondary }]}>
                    {settings.personA.name}: {customA}% / {settings.personB.name}: {100 - parseInt(customA || '0')}%
                  </Text>
                  <Input
                    placeholder="% para Pessoa A (0-100)"
                    keyboardType="numeric"
                    value={customA}
                    onChangeText={(v) => {
                      const n = parseInt(v);
                      if (!isNaN(n) && n >= 0 && n <= 100) setCustomA(v);
                    }}
                    suffix={<Text style={{ color: theme.textSecondary }}>%</Text>}
                    containerStyle={{ marginTop: 8 }}
                  />
                </View>
              )}
            </View>

            <View style={{ height: 32 }} />
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
            <Button
              label={isLoading ? 'Salvando...' : `Salvar ${type === 'expense' ? 'Gasto' : 'Ganho'}`}
              onPress={handleSave}
              variant={type === 'expense' ? 'danger' : 'success'}
              size="lg"
              isLoading={isLoading}
              fullWidth
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  cancelBtn: { fontSize: 15, fontWeight: '500' },
  title: { fontSize: 16, fontWeight: '600' },
  saveBtn: { fontSize: 15, fontWeight: '600' },
  content: { flex: 1, paddingHorizontal: 20 },
  typeToggle: { flexDirection: 'row', borderRadius: 10, padding: 4, marginTop: 20, marginBottom: 4 },
  typeBtn: { flex: 1, borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  typeBtnText: { fontSize: 14, fontWeight: '500', color: '#94A3B8' },
  typeBtnActive: { color: '#FFF' },
  amountSection: { marginTop: 16, gap: 4 },
  amountRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-end' },
  currencyToggle: {
    flexDirection: 'column',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: Colors.primary + '40',
    marginBottom: 0,
  },
  currencyBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  currencyBtnText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  rateNote: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  section: { marginTop: 20 },
  sectionLabel: { fontSize: 13, fontWeight: '500', letterSpacing: 0.2, marginBottom: 10 },
  catScroll: { marginHorizontal: -20, paddingHorizontal: 20 },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
  },
  catName: { fontSize: 13, fontWeight: '500' },
  splitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  splitChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  splitChipText: { fontSize: 13, fontWeight: '500' },
  customSplit: { marginTop: 12, borderRadius: 10, padding: 14 },
  customSplitLabel: { fontSize: 13, fontWeight: '500' },
  footer: {
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
