import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';
import { Minus, Plus, Target, PieChart } from 'lucide-react-native';

interface QuickActionsProps {
  onAddExpense: () => void;
  onAddIncome: () => void;
  onReport?: () => void;
  onGoals?: () => void;
}

interface ActionButtonProps {
  icon: any;
  label: string;
  color: string;
  bgColor: string;
  onPress: () => void;
}

const ActionButton = ({ icon: Icon, label, color, bgColor, onPress }: ActionButtonProps) => {
  const { theme } = useTheme();
  return (
    <TouchableOpacity style={styles.actionBtn} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.iconWrap, { backgroundColor: bgColor }]}>
        <Icon color={color} size={24} strokeWidth={2.5} />
      </View>
      <Text style={[styles.actionLabel, { color: theme.textSecondary }]}>{label}</Text>
    </TouchableOpacity>
  );
};

export const QuickActions = ({ onAddExpense, onAddIncome, onReport, onGoals }: QuickActionsProps) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.surface }]}>
      <Text style={[styles.title, { color: theme.textSecondary }]}>Ação rápida</Text>
      <View style={styles.row}>
        <ActionButton
          icon={Minus}
          label="Gasto"
          color={Colors.expense}
          bgColor={Colors.expense + '18'}
          onPress={onAddExpense}
        />
        <ActionButton
          icon={Plus}
          label="Ganho"
          color={Colors.income}
          bgColor={Colors.income + '18'}
          onPress={onAddIncome}
        />
        <ActionButton
          icon={Target}
          label="Objetivos"
          color={Colors.primary}
          bgColor={Colors.primary + '18'}
          onPress={onGoals ?? onAddExpense}
        />
        <ActionButton
          icon={PieChart}
          label="Relatório"
          color={Colors.warning}
          bgColor={Colors.warning + '18'}
          onPress={onReport ?? onAddIncome}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { borderRadius: 12, padding: 16, marginHorizontal: 16 },
  title: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  row: { flexDirection: 'row', justifyContent: 'space-around' },
  actionBtn: { alignItems: 'center', gap: 8 },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 22 },
  actionLabel: { fontSize: 12, fontWeight: '500' },
});
