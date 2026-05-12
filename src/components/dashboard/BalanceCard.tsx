import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';
import { formatBRL } from '../../lib/formatting';
import { Eye, EyeOff } from 'lucide-react-native';

interface BalanceCardProps {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  personAName: string;
  personBName: string;
  personAColor: string;
  personBColor: string;
  personABalance: number;
  personBBalance: number;
  onToggleVisibility?: () => void;
  isBalanceVisible?: boolean;
}

export const BalanceCard = ({
  totalBalance,
  totalIncome,
  totalExpense,
  personAName,
  personBName,
  personAColor,
  personBColor,
  personABalance,
  personBBalance,
  onToggleVisibility,
  isBalanceVisible = true,
}: BalanceCardProps) => {
  const { isDark } = useTheme();

  const mask = (v: number) => (isBalanceVisible ? formatBRL(v) : '••••••');

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? '#1A1A2E' : Colors.primary,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.label}>Saldo Compartilhado</Text>
        <TouchableOpacity onPress={onToggleVisibility} activeOpacity={0.7}>
          {isBalanceVisible ? (
            <Eye size={20} color="rgba(255,255,255,0.7)" strokeWidth={2} />
          ) : (
            <EyeOff size={20} color="rgba(255,255,255,0.7)" strokeWidth={2} />
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.balance}>{mask(totalBalance)}</Text>

      {/* Income / Expense row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <View style={[styles.statDot, { backgroundColor: Colors.income }]} />
          <View>
            <Text style={styles.statLabel}>Ganhos</Text>
            <Text style={[styles.statValue, { color: Colors.incomeLight }]}>
              {mask(totalIncome)}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.statItem}>
          <View style={[styles.statDot, { backgroundColor: Colors.expense }]} />
          <View>
            <Text style={styles.statLabel}>Gastos</Text>
            <Text style={[styles.statValue, { color: Colors.expenseLight }]}>
              {mask(totalExpense)}
            </Text>
          </View>
        </View>
      </View>

      {/* Person balances */}
      <View style={styles.personRow}>
        <View style={styles.personItem}>
          <View style={[styles.personDot, { backgroundColor: personAColor }]} />
          <View>
            <Text style={styles.personName}>{personAName}</Text>
            <Text
              style={[
                styles.personBalance,
                { color: personABalance >= 0 ? Colors.incomeLight : Colors.expenseLight },
              ]}
            >
              {mask(personABalance)}
            </Text>
          </View>
        </View>
        <View style={styles.personItem}>
          <View style={[styles.personDot, { backgroundColor: personBColor }]} />
          <View>
            <Text style={styles.personName}>{personBName}</Text>
            <Text
              style={[
                styles.personBalance,
                { color: personBBalance >= 0 ? Colors.incomeLight : Colors.expenseLight },
              ]}
            >
              {mask(personBBalance)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 24,
    overflow: 'hidden',
    marginHorizontal: 16,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  label: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '500' },
  balance: { color: '#FFFFFF', fontSize: 36, fontWeight: '600', letterSpacing: -0.5, marginBottom: 20 },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    alignItems: 'center',
  },
  statItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  statDot: { width: 8, height: 8, borderRadius: 4 },
  statLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '500' },
  statValue: { fontSize: 14, fontWeight: '600' },
  divider: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 12 },
  personRow: { flexDirection: 'row', justifyContent: 'space-between' },
  personItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  personDot: { width: 10, height: 10, borderRadius: 5 },
  personName: { color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: '500' },
  personBalance: { fontSize: 13, fontWeight: '600' },
});
