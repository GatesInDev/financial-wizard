import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';
import { Goal } from '../../types/goal';
import { getCategoryIcon } from '../../constants/categories';
import { ProgressBar } from '../ui/ProgressBar';
import { formatBRL, formatUSD } from '../../lib/formatting';

interface GoalCardProps {
  goal: Goal;
  onPress?: () => void;
  onContribute?: () => void;
}

const PRIORITY_CONFIG = {
  low: { label: 'Baixa', color: Colors.primary },
  medium: { label: 'Média', color: Colors.warning },
  high: { label: 'Alta', color: Colors.expense },
  dream: { label: 'Sonho', color: Colors.personB },
};

const motivationalMessages = (pct: number): string => {
  if (pct === 0) return 'Comece hoje! Cada centavo conta';
  if (pct < 25) return 'Ótimo começo! Continue assim';
  if (pct < 50) return 'Você está no caminho certo!';
  if (pct < 75) return 'Mais da metade! Não desista agora';
  if (pct < 100) return 'Quase lá! Força!';
  return 'Meta atingida! Parabéns!';
};

export const GoalCard = ({ goal, onPress, onContribute }: GoalCardProps) => {
  const { theme } = useTheme();
  const progress = goal.currentAmount / goal.targetAmount;
  const pct = Math.round(progress * 100);
  const remaining = goal.targetAmount - goal.currentAmount;
  const priority = PRIORITY_CONFIG[goal.priority];
  const formatFn = goal.currency === 'USD' ? formatUSD : formatBRL;
  const IconComponent = getCategoryIcon(goal.icon);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.surface, borderColor: goal.color + '40', borderWidth: 1 }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: goal.color + '22' }]}>
          <IconComponent color={goal.color} size={24} strokeWidth={2.5} />
        </View>
        <View style={styles.headerInfo}>
          <Text style={[styles.goalName, { color: theme.text }]} numberOfLines={1}>{goal.name}</Text>
          <View style={[styles.priorityBadge, { backgroundColor: priority.color + '18' }]}>
            <Text style={[styles.priorityText, { color: priority.color }]}>{priority.label}</Text>
          </View>
        </View>
        {goal.currency === 'USD' && (
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyText}>USD</Text>
          </View>
        )}
      </View>

      {/* Amount */}
      <View style={styles.amountRow}>
        <Text style={[styles.current, { color: goal.color }]}>{formatFn(goal.currentAmount)}</Text>
        <Text style={[styles.target, { color: theme.textSecondary }]}>de {formatFn(goal.targetAmount)}</Text>
      </View>

      {/* Progress */}
      <ProgressBar progress={progress} color={goal.color} height={8} showLabel label="" />
      <Text style={[styles.pctLabel, { color: goal.color }]}>{pct}% concluído</Text>

      {/* Motivational message */}
      <Text style={[styles.motivation, { color: theme.textSecondary }]}>
        {motivationalMessages(pct)}
      </Text>

      {/* Footer */}
      {!goal.isCompleted && (
        <View style={styles.footer}>
          <Text style={[styles.remaining, { color: theme.textTertiary }]}>
            Faltam {formatFn(remaining)}
          </Text>
          {onContribute && (
            <TouchableOpacity
              style={[styles.contributeBtn, { backgroundColor: goal.color }]}
              onPress={onContribute}
              activeOpacity={0.8}
            >
              <Text style={styles.contributeBtnText}>+ Guardar</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {goal.isCompleted && (
        <View style={[styles.completedBadge, { backgroundColor: Colors.income + '22' }]}>
          <Text style={[styles.completedText, { color: Colors.income }]}>Meta atingida!</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: 12, padding: 18, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: { width: 48, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  headerInfo: { flex: 1, gap: 4 },
  goalName: { fontSize: 16, fontWeight: '600' },
  priorityBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, alignSelf: 'flex-start' },
  priorityText: { fontSize: 10, fontWeight: '600' },
  currencyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: Colors.warning + '22',
  },
  currencyText: { fontSize: 11, fontWeight: '600', color: Colors.warning },
  amountRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  current: { fontSize: 22, fontWeight: '600', letterSpacing: -0.5 },
  target: { fontSize: 14, fontWeight: '500' },
  pctLabel: { fontSize: 12, fontWeight: '600', textAlign: 'right' },
  motivation: { fontSize: 12, fontStyle: 'italic', fontWeight: '500' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  remaining: { fontSize: 12, fontWeight: '500' },
  contributeBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  contributeBtnText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  completedBadge: { borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  completedText: { fontSize: 14, fontWeight: '600' },
});
