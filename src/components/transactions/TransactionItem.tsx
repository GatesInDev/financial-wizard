import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';
import { Transaction } from '../../types/transaction';
import { getCategoryById, getCategoryIcon } from '../../constants/categories';
import { formatBRL, formatShortDate } from '../../lib/formatting';

interface TransactionItemProps {
  transaction: Transaction;
  personAName: string;
  personBName: string;
  personAColor: string;
  personBColor: string;
  onPress?: () => void;
}

const getSplitLabel = (t: Transaction, nameA: string, nameB: string): string => {
  switch (t.splitType) {
    case 'person_a': return nameA;
    case 'person_b': return nameB;
    case 'equal': return '50/50';
    case 'custom': return `${t.splitPercentageA.toFixed(0)}/${t.splitPercentageB.toFixed(0)}`;
  }
};

export const TransactionItem = ({
  transaction: t,
  personAName,
  personBName,
  personAColor,
  personBColor,
  onPress,
}: TransactionItemProps) => {
  const { theme } = useTheme();
  const category = getCategoryById(t.categoryId);
  const isExpense = t.type === 'expense';
  const amountColor = isExpense ? Colors.expense : Colors.income;
  const amountPrefix = isExpense ? '-' : '+';
  const displayAmount = t.amountBRL ?? t.amount;
  const splitLabel = getSplitLabel(t, personAName, personBName);

  // Determine split color
  let splitColor = Colors.shared;
  if (t.splitType === 'person_a') splitColor = personAColor;
  else if (t.splitType === 'person_b') splitColor = personBColor;

  const IconComponent = getCategoryIcon(category?.icon ?? 'CircleHelp');

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: theme.surface }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconWrap, { backgroundColor: (category?.color ?? '#64748B') + '20' }]}>
        <IconComponent size={20} color={category?.color ?? '#64748B'} strokeWidth={2.5} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.description, { color: theme.text }]} numberOfLines={1}>
          {t.description || category?.name || 'Transação'}
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.date, { color: theme.textTertiary }]}>{formatShortDate(t.date)}</Text>
          <View style={[styles.splitBadge, { backgroundColor: splitColor + '18' }]}>
            <Text style={[styles.splitLabel, { color: splitColor }]}>{splitLabel}</Text>
          </View>
          {t.currency === 'USD' && (
            <View style={[styles.currencyBadge]}>
              <Text style={styles.currencyText}>USD</Text>
            </View>
          )}
        </View>
      </View>
      <Text style={[styles.amount, { color: amountColor }]}>
        {amountPrefix}{formatBRL(displayAmount)}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    gap: 12,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 20 },
  info: { flex: 1, gap: 4 },
  description: { fontSize: 14, fontWeight: '600' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  date: { fontSize: 11, fontWeight: '500' },
  splitBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  splitLabel: { fontSize: 10, fontWeight: '700' },
  currencyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: Colors.warning + '22',
  },
  currencyText: { fontSize: 10, fontWeight: '700', color: Colors.warning },
  amount: { fontSize: 15, fontWeight: '700', letterSpacing: -0.3 },
});
