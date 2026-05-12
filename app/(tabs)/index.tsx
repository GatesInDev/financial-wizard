import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';
import { useTransactionStore } from '../../src/store/useTransactionStore';
import { useSettingsStore } from '../../src/store/useSettingsStore';
import { useGoalStore } from '../../src/store/useGoalStore';
import { BalanceCard } from '../../src/components/dashboard/BalanceCard';
import { QuickActions } from '../../src/components/dashboard/QuickActions';
import { InsightCard } from '../../src/components/dashboard/InsightCard';
import { MonthlyReport } from '../../src/components/dashboard/MonthlyReport';
import { getCategoryIcon } from '../../src/constants/categories';
import { TransactionItem } from '../../src/components/transactions/TransactionItem';
import { AddTransactionModal } from '../../src/components/transactions/AddTransactionModal';
import { GoalCard } from '../../src/components/goals/GoalCard';
import { calculateMonthlyBalance, getCurrentMonthTransactions } from '../../src/lib/calculations';
import { formatMonthYear } from '../../src/lib/formatting';
import { Colors } from '../../src/constants/colors';
import { TransactionType } from '../../src/types/transaction';
import { useRouter } from 'expo-router';
import { Bell, Plus } from 'lucide-react-native';

// Animated fade-in wrapper for sections
function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, {
        toValue: 1,
        duration: 250,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: anim, transform: [{ translateY: slideAnim }] }}>
      {children}
    </Animated.View>
  );
}

export default function HomeScreen() {
  const { theme } = useTheme();
  const { transactions, loadTransactions } = useTransactionStore();
  const { settings, loadSettings } = useSettingsStore();
  const { goals, loadGoals } = useGoalStore();
  const router = useRouter();

  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<TransactionType>('expense');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const [showReport, setShowReport] = useState(false);

  // FAB pulse animation
  const fabPulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(fabPulse, { toValue: 1.02, duration: 900, useNativeDriver: true }),
        Animated.timing(fabPulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    if (transactions.length === 0) pulse.start();
    else pulse.stop();
    return () => pulse.stop();
  }, [transactions.length]);

  useEffect(() => {
    loadSettings();
    loadTransactions();
    loadGoals();
  }, []);

  const onRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([loadTransactions(), loadGoals()]);
    setIsRefreshing(false);
  };

  const monthlyTx = getCurrentMonthTransactions(transactions);
  const balance = calculateMonthlyBalance(monthlyTx);
  const recentTx = transactions.slice(0, 5);
  const activeGoals = goals.filter((g) => !g.isCompleted).slice(0, 2);

  const openModal = (type: TransactionType) => {
    setModalType(type);
    setShowModal(true);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Header */}
        <FadeIn delay={0}>
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.greeting, { color: theme.textSecondary }]}>
                {formatMonthYear()}
              </Text>
              <Text style={[styles.appName, { color: theme.text }]}>Financial Wizard</Text>
            </View>
            <TouchableOpacity
              style={[styles.notifBtn, { backgroundColor: theme.surfaceSecondary }]}
              onPress={() => {}}
            >
              <Bell size={18} color={theme.textSecondary} strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </FadeIn>

        {/* Balance Card */}
        <FadeIn delay={80}>
          <BalanceCard
            totalBalance={balance.balance}
            totalIncome={balance.totalIncome}
            totalExpense={balance.totalExpense}
            personAName={settings.personA.name}
            personBName={settings.personB.name}
            personAColor={settings.personA.avatarColor}
            personBColor={settings.personB.avatarColor}
            personABalance={balance.personABalance}
            personBBalance={balance.personBBalance}
            isBalanceVisible={isBalanceVisible}
            onToggleVisibility={() => setIsBalanceVisible((v) => !v)}
          />
        </FadeIn>

        {/* Quick Actions */}
        <FadeIn delay={160}>
          <View style={styles.section}>
            <QuickActions
              onAddExpense={() => openModal('expense')}
              onAddIncome={() => openModal('income')}
              onReport={() => setShowReport((v) => !v)}
              onGoals={() => router.push('/(tabs)/goals')}
            />
          </View>
        </FadeIn>

        {/* Insights */}
        <FadeIn delay={220}>
          <View style={styles.section}>
            <InsightCard
              transactions={monthlyTx}
              personAName={settings.personA.name}
              personBName={settings.personB.name}
            />
          </View>
        </FadeIn>

        {/* Monthly Report (expandable) */}
        {showReport && (
          <FadeIn delay={0}>
            <View style={styles.section}>
              <MonthlyReport
                transactions={monthlyTx}
                personAName={settings.personA.name}
                personBName={settings.personB.name}
                personAColor={settings.personA.avatarColor}
                personBColor={settings.personB.avatarColor}
                personAEmoji={settings.personA.avatarEmoji}
                personBEmoji={settings.personB.avatarEmoji}
              />
            </View>
          </FadeIn>
        )}

        {/* Active Goals preview */}
        {activeGoals.length > 0 && (
          <FadeIn delay={280}>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>Objetivos</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/goals')}>
                  <Text style={[styles.sectionLink, { color: Colors.primary }]}>Ver todos</Text>
                </TouchableOpacity>
              </View>
              <View style={{ gap: 10, paddingHorizontal: 16 }}>
                {activeGoals.map((g) => (
                  <GoalCard key={g.id} goal={g} />
                ))}
              </View>
            </View>
          </FadeIn>
        )}

        {/* Recent Transactions */}
        <FadeIn delay={340}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>Últimas transações</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/transactions')}>
                <Text style={[styles.sectionLink, { color: Colors.primary }]}>Ver todas</Text>
              </TouchableOpacity>
            </View>
            {recentTx.length === 0 ? (
              <View style={[styles.emptyState, { backgroundColor: theme.surface }]}>
                {(() => {
                  const WalletIcon = getCategoryIcon('Wallet');
                  return <WalletIcon size={48} color={theme.textTertiary} strokeWidth={1.5} />;
                })()}
                <Text style={[styles.emptyTitle, { color: theme.text }]}>Nenhuma transação</Text>
                <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
                  Registre seu primeiro gasto ou ganho!
                </Text>
              </View>
            ) : (
              <View style={[styles.txList, { backgroundColor: theme.surface }]}>
                {recentTx.map((tx, idx) => (
                  <View key={tx.id}>
                    <TransactionItem
                      transaction={tx}
                      personAName={settings.personA.name}
                      personBName={settings.personB.name}
                      personAColor={settings.personA.avatarColor}
                      personBColor={settings.personB.avatarColor}
                    />
                    {idx < recentTx.length - 1 && (
                      <View style={[styles.txDivider, { backgroundColor: theme.borderLight }]} />
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>
        </FadeIn>

      </ScrollView>

      {/* FAB with pulse animation when empty */}
      <Animated.View style={[styles.fabWrap, { transform: [{ scale: fabPulse }] }]}>
        <TouchableOpacity
          style={[styles.fab, { backgroundColor: Colors.primary }]}
          onPress={() => openModal('expense')}
          activeOpacity={0.85}
        >
          <Plus size={24} color="#FFF" strokeWidth={2.5} />
        </TouchableOpacity>
      </Animated.View>

      <AddTransactionModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        defaultType={modalType}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { maxWidth: 800, width: '100%', alignSelf: 'center', paddingBottom: 110 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  greeting: { fontSize: 12, fontWeight: '500', textTransform: 'capitalize' },
  appName: { fontSize: 22, fontWeight: '600', letterSpacing: -0.5 },
  notifBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { marginTop: 20 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '600' },
  sectionLink: { fontSize: 13, fontWeight: '500' },
  txList: { borderRadius: 12, marginHorizontal: 16, overflow: 'hidden' },
  txDivider: { height: 1, marginLeft: 70 },
  emptyState: {
    borderRadius: 12,
    padding: 32,
    marginHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  emptySubtitle: { fontSize: 13, textAlign: 'center' },
  fabWrap: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
});
