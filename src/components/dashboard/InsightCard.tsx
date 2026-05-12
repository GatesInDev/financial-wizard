import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';
import { Transaction } from '../../types/transaction';
import { formatBRL } from '../../lib/formatting';
import { calculateMonthlyBalance } from '../../lib/calculations';
import { getCategoryIcon } from '../../constants/categories';

interface InsightCardProps {
  transactions: Transaction[];
  personAName: string;
  personBName: string;
}

export const InsightCard = ({ transactions, personAName, personBName }: InsightCardProps) => {
  const { theme } = useTheme();
  const balance = calculateMonthlyBalance(transactions);

  const insights: { icon: string; text: string; color: string }[] = [];

  if (balance.totalExpense > 0 && balance.totalIncome > 0) {
    const savingsRate = ((balance.totalIncome - balance.totalExpense) / balance.totalIncome) * 100;
    if (savingsRate > 0) {
      insights.push({
        icon: 'Sparkles',
        text: `Vocês pouparam ${savingsRate.toFixed(0)}% da renda este mês`,
        color: Colors.income,
      });
    }
  }

  if (balance.personAExpense > balance.personBExpense && balance.personAExpense > 0) {
    const diff = balance.personAExpense - balance.personBExpense;
    insights.push({
      icon: 'BarChart2',
      text: `${personAName} gastou ${formatBRL(diff)} a mais que ${personBName}`,
      color: Colors.warning,
    });
  } else if (balance.personBExpense > balance.personAExpense && balance.personBExpense > 0) {
    const diff = balance.personBExpense - balance.personAExpense;
    insights.push({
      icon: 'BarChart2',
      text: `${personBName} gastou ${formatBRL(diff)} a mais que ${personAName}`,
      color: Colors.warning,
    });
  }

  if (balance.balance < 0) {
    insights.push({
      icon: 'AlertTriangle',
      text: `Gastos superam ganhos em ${formatBRL(Math.abs(balance.balance))}`,
      color: Colors.expense,
    });
  }

  if (insights.length === 0) {
    insights.push({
      icon: 'Lightbulb',
      text: 'Adicione transações para ver insights financeiros',
      color: Colors.primary,
    });
  }

  return (
    <View style={[styles.card, { backgroundColor: theme.surface }]}>
      <Text style={[styles.title, { color: theme.textSecondary }]}>Insights do mês</Text>
      {insights.map((insight, i) => {
        const IconComp = getCategoryIcon(insight.icon);
        return (
          <View key={i} style={[styles.insight, { borderLeftColor: insight.color }]}>
            <View style={styles.insightIconWrap}>
              <IconComp size={16} color={insight.color} strokeWidth={2.5} />
            </View>
            <Text style={[styles.insightText, { color: theme.text }]}>{insight.text}</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 12, padding: 16, marginHorizontal: 16, gap: 10 },
  title: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8 },
  insight: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderLeftWidth: 3,
    paddingLeft: 10,
    paddingVertical: 4,
  },
  insightIconWrap: { marginTop: 2 },
  insightText: { flex: 1, fontSize: 13, lineHeight: 18, fontWeight: '500' },
});
