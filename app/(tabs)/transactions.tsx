import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  Animated,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';
import { useTransactionStore } from '../../src/store/useTransactionStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { TransactionItem } from '../../src/components/transactions/TransactionItem';
import { AddTransactionModal } from '../../src/components/transactions/AddTransactionModal';
import { groupTransactionsByDate, calculateMonthlyBalance, getCurrentMonthTransactions } from '../../src/lib/calculations';
import { formatFullDate, formatBRL } from '../../src/lib/formatting';
import { Colors } from '../../src/constants/colors';
import { TransactionType } from '../../src/types/transaction';
import { getCategoryIcon } from '../../src/constants/categories';

type FilterType = 'all' | 'expense' | 'income';

// Animated summary bar at the top
function SummaryBar({
  income,
  expense,
  balance,
}: {
  income: number;
  expense: number;
  balance: number;
}) {
  const { theme } = useTheme();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.summaryBar,
        { backgroundColor: theme.surface, opacity: anim },
      ]}
    >
      <View style={styles.summaryItem}>
        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Ganhos</Text>
        <Text style={[styles.summaryValue, { color: Colors.income }]}>{formatBRL(income)}</Text>
      </View>
      <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />
      <View style={styles.summaryItem}>
        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Gastos</Text>
        <Text style={[styles.summaryValue, { color: Colors.expense }]}>{formatBRL(expense)}</Text>
      </View>
      <View style={[styles.summaryDivider, { backgroundColor: theme.border }]} />
      <View style={styles.summaryItem}>
        <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Saldo</Text>
        <Text
          style={[
            styles.summaryValue,
            { color: balance >= 0 ? Colors.income : Colors.expense },
          ]}
        >
          {formatBRL(balance)}
        </Text>
      </View>
    </Animated.View>
  );
}

export default function TransactionsScreen() {
  const { theme } = useTheme();
  const { transactions, loadTransactions, deleteTransaction } = useTransactionStore();
  const { settings } = useSettingsStore();
  const [filter, setFilter] = useState<FilterType>('all');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('expense');

  useEffect(() => {
    loadTransactions();
  }, []);

  const filtered = transactions.filter((t) => {
    if (filter === 'all') return true;
    return t.type === filter;
  });

  const grouped = groupTransactionsByDate(filtered);
  const sections = Object.entries(grouped)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, data]) => ({ title: date, data }));

  const monthlyTx = getCurrentMonthTransactions(transactions);
  const balance = calculateMonthlyBalance(monthlyTx);

  const FILTERS: { value: FilterType; label: string; color: string }[] = [
    { value: 'all', label: 'Todos', color: Colors.primary },
    { value: 'expense', label: 'Gastos', color: Colors.expense },
    { value: 'income', label: 'Ganhos', color: Colors.income },
  ];

  const handleDelete = (id: string, description?: string) => {
    Alert.alert(
      'Excluir transação',
      `Deseja excluir "${description || 'esta transação'}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => deleteTransaction(id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={{ flex: 1, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Transações</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: Colors.primary }]}
          onPress={() => {
            setModalType('expense');
            setShowModal(true);
          }}
        >
          <Text style={styles.addBtnText}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      {/* Monthly summary */}
      <SummaryBar
        income={balance.totalIncome}
        expense={balance.totalExpense}
        balance={balance.balance}
      />

      {/* Filter Tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.value}
            style={[
              styles.filterChip,
              {
                backgroundColor: filter === f.value ? f.color : theme.surfaceSecondary,
              },
            ]}
            onPress={() => setFilter(f.value)}
          >
            <Text
              style={[
                styles.filterText,
                { color: filter === f.value ? '#FFF' : theme.textSecondary },
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
        <Text style={[styles.countLabel, { color: theme.textTertiary }]}>
          {filtered.length} registro{filtered.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* List */}
      {sections.length === 0 ? (
        <View style={styles.emptyState}>
          {(() => {
            const InboxIcon = getCategoryIcon('Inbox');
            return <InboxIcon size={64} color={theme.textTertiary} strokeWidth={1.5} />;
          })()}
          <Text style={[styles.emptyTitle, { color: theme.text, marginTop: 8 }]}>Sem transações</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Adicione seu primeiro lançamento!
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: Colors.primary }]}
            onPress={() => { setModalType('expense'); setShowModal(true); }}
          >
            <Text style={styles.emptyBtnText}>+ Adicionar transação</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
          renderSectionHeader={({ section: { title } }) => (
            <Text style={[styles.dateHeader, { color: theme.textSecondary }]}>
              {formatFullDate(title)}
            </Text>
          )}
          renderItem={({ item, index, section }) => (
            <View>
              <TransactionItem
                transaction={item}
                personAName={settings.personA.name}
                personBName={settings.personB.name}
                personAColor={settings.personA.avatarColor}
                personBColor={settings.personB.avatarColor}
                onPress={() =>
                  handleDelete(item.id, item.description)
                }
              />
              {index < section.data.length - 1 && (
                <View style={[styles.divider, { backgroundColor: theme.borderLight }]} />
              )}
            </View>
          )}
          renderSectionFooter={() => (
            <View style={[styles.sectionCard, { backgroundColor: theme.surface }]} />
          )}
          stickySectionHeadersEnabled={false}
        />
      )}

      <AddTransactionModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        defaultType={modalType}
      />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: { fontSize: 24, fontWeight: '600', letterSpacing: -0.5 },
  addBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  summaryBar: {
    flexDirection: 'row',
    marginHorizontal: 16,
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  summaryItem: { flex: 1, alignItems: 'center', gap: 3 },
  summaryLabel: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  summaryValue: { fontSize: 14, fontWeight: '600', letterSpacing: -0.3 },
  summaryDivider: { width: 1, height: 28 },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  filterChip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  filterText: { fontSize: 13, fontWeight: '500' },
  countLabel: { fontSize: 12, fontWeight: '500', marginLeft: 'auto' },
  dateHeader: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
    paddingTop: 14,
    paddingBottom: 6,
    letterSpacing: 0.4,
  },
  divider: { height: 1, marginLeft: 58 },
  sectionCard: { height: 8, borderRadius: 12 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '600' },
  emptyText: { fontSize: 14 },
  emptyBtn: { marginTop: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
  emptyBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
});
