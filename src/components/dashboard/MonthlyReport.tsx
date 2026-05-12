import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';
import { Transaction } from '../../types/transaction';
import { getCategoryById } from '../../constants/categories';
import { calculateMonthlyBalance, getSpendingByCategory } from '../../lib/calculations';
import { formatBRL, formatMonthYear } from '../../lib/formatting';
import { BarChart } from '../charts/Charts';
import { Avatar } from '../ui/Avatar';
import { ProgressBar } from '../ui/ProgressBar';
import { PieChart, Inbox } from 'lucide-react-native';

interface MonthlyReportProps {
  transactions: Transaction[];
  personAName: string;
  personBName: string;
  personAColor: string;
  personBColor: string;
  personAEmoji: string;
  personBEmoji: string;
}

export const MonthlyReport = ({
  transactions,
  personAName,
  personBName,
  personAColor,
  personBColor,
  personAEmoji,
  personBEmoji,
}: MonthlyReportProps) => {
  const { theme } = useTheme();
  const balance = calculateMonthlyBalance(transactions);

  // Top categories by spending
  const categorySpending = getSpendingByCategory(transactions);
  const topCategories = useMemo(() => {
    const total = Object.values(categorySpending).reduce((s, v) => s + v, 0) || 1;
    return Object.entries(categorySpending)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([id, value]) => {
        const cat = getCategoryById(id);
        return {
          label: cat?.name ?? id,
          icon: cat?.icon ?? '💰',
          color: cat?.color ?? Colors.primary,
          value: (value / total) * 100,
          amount: value,
        };
      });
  }, [categorySpending]);

  const savingsRate =
    balance.totalIncome > 0
      ? Math.max(((balance.totalIncome - balance.totalExpense) / balance.totalIncome) * 100, 0)
      : 0;

  const personAShare =
    balance.personAExpense + balance.personBExpense > 0
      ? (balance.personAExpense / (balance.personAExpense + balance.personBExpense)) * 100
      : 50;

  return (
    <View style={[styles.card, { backgroundColor: theme.surface }]}>
      <View style={styles.titleRow}>
        <PieChart size={14} color={theme.textSecondary} strokeWidth={2.5} />
        <Text style={[styles.title, { color: theme.textSecondary }]}>
          Relatório — {formatMonthYear()}
        </Text>
      </View>

      {/* Summary row */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryItem, { backgroundColor: Colors.income + '14' }]}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Ganhos</Text>
          <Text style={[styles.summaryValue, { color: Colors.income }]}>
            {formatBRL(balance.totalIncome)}
          </Text>
        </View>
        <View style={[styles.summaryItem, { backgroundColor: Colors.expense + '14' }]}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Gastos</Text>
          <Text style={[styles.summaryValue, { color: Colors.expense }]}>
            {formatBRL(balance.totalExpense)}
          </Text>
        </View>
        <View style={[styles.summaryItem, { backgroundColor: Colors.primary + '14' }]}>
          <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Saldo</Text>
          <Text
            style={[
              styles.summaryValue,
              { color: balance.balance >= 0 ? Colors.income : Colors.expense },
            ]}
          >
            {formatBRL(balance.balance)}
          </Text>
        </View>
      </View>

      {/* Savings rate */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Taxa de economia</Text>
        <ProgressBar
          progress={savingsRate / 100}
          color={savingsRate >= 20 ? Colors.income : savingsRate >= 10 ? Colors.warning : Colors.expense}
          height={10}
          showLabel
        />
        <Text style={[styles.savingsHint, { color: theme.textTertiary }]}>
          {savingsRate >= 20
            ? 'Excelente! Acima de 20%'
            : savingsRate >= 10
            ? 'Bom! Tente chegar a 20%'
            : 'Tente economizar pelo menos 10%'}
        </Text>
      </View>

      {/* Person split */}
      {(balance.personAExpense > 0 || balance.personBExpense > 0) && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Divisão de gastos
          </Text>
          <View style={styles.personSplit}>
            <Avatar name={personAName} color={personAColor} emoji={personAEmoji} size={36} showName />
            <View style={styles.splitBarWrap}>
              <View style={styles.splitTrack}>
                <View
                  style={[
                    styles.splitFillA,
                    { width: `${personAShare.toFixed(0)}%`, backgroundColor: personAColor },
                  ]}
                />
                <View
                  style={[
                    styles.splitFillB,
                    { width: `${(100 - personAShare).toFixed(0)}%`, backgroundColor: personBColor },
                  ]}
                />
              </View>
              <View style={styles.splitAmounts}>
                <Text style={[styles.splitAmount, { color: personAColor }]}>
                  {formatBRL(balance.personAExpense)}
                </Text>
                <Text style={[styles.splitAmount, { color: personBColor }]}>
                  {formatBRL(balance.personBExpense)}
                </Text>
              </View>
            </View>
            <Avatar name={personBName} color={personBColor} emoji={personBEmoji} size={36} showName />
          </View>
        </View>
      )}

      {/* Top categories */}
      {topCategories.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Principais categorias
          </Text>
          <BarChart data={topCategories} />
        </View>
      )}

      {transactions.length === 0 && (
        <View style={styles.empty}>
          <Inbox size={28} color={theme.textTertiary} strokeWidth={1.5} />
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Sem dados este mês ainda
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 12, padding: 18, gap: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  summaryRow: { flexDirection: 'row', gap: 8 },
  summaryItem: { flex: 1, borderRadius: 8, padding: 12, gap: 4 },
  summaryLabel: { fontSize: 11, fontWeight: '500' },
  summaryValue: { fontSize: 14, fontWeight: '600', letterSpacing: -0.3 },
  section: { gap: 10 },
  sectionLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.2 },
  savingsHint: { fontSize: 11, fontWeight: '500' },
  personSplit: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  splitBarWrap: { flex: 1, gap: 6 },
  splitTrack: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden' },
  splitFillA: { height: 8 },
  splitFillB: { height: 8 },
  splitAmounts: { flexDirection: 'row', justifyContent: 'space-between' },
  splitAmount: { fontSize: 11, fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 16, gap: 8 },
  emptyText: { fontSize: 13 },
});
