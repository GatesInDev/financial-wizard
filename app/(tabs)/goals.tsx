import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../src/context/ThemeContext';
import { useGoalStore } from '../../src/store/useGoalStore';
import { GoalCard } from '../../src/components/goals/GoalCard';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Colors } from '../../src/constants/colors';
import { GoalPriority } from '../../src/types/goal';
import { getCategoryIcon } from '../../src/constants/categories';

const GOAL_ICONS = [
  'Home', 'Plane', 'Laptop', 'Smartphone', 'Car', 'Gem', 'GraduationCap',
  'Dumbbell', 'Target', 'Coins', 'Umbrella', 'Gamepad2', 'Camera', 'Music', 'Sprout'
];
const GOAL_COLORS = [Colors.primary, Colors.income, Colors.expense, Colors.warning, Colors.personB, '#06B6D4', '#8B5CF6'];

const PRIORITIES: { value: GoalPriority; label: string; icon: string }[] = [
  { value: 'low', label: 'Baixa', icon: 'ArrowDown' },
  { value: 'medium', label: 'Média', icon: 'Minus' },
  { value: 'high', label: 'Alta', icon: 'ArrowUp' },
  { value: 'dream', label: 'Sonho', icon: 'Sparkles' },
];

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

export default function GoalsScreen() {
  const { theme } = useTheme();
  const { goals, loadGoals, addGoal, addContribution, deleteGoal } = useGoalStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState<string | null>(null);
  const [contributeAmount, setContributeAmount] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currency, setCurrency] = useState<'BRL' | 'USD'>('BRL');
  const [selectedIcon, setSelectedIcon] = useState('Target');
  const [selectedColor, setSelectedColor] = useState(Colors.primary);
  const [priority, setPriority] = useState<GoalPriority>('medium');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => { loadGoals(); }, []);

  const activeGoals = goals.filter((g) => !g.isCompleted);
  const completedGoals = goals.filter((g) => g.isCompleted);

  const handleAddGoal = async () => {
    if (!name.trim()) { Alert.alert('Nome obrigatório'); return; }
    const target = parseFloat(targetAmount.replace(',', '.'));
    if (!target || target <= 0) { Alert.alert('Valor inválido'); return; }

    setIsLoading(true);
    try {
      await addGoal({
        name: name.trim(),
        description: description.trim() || undefined,
        targetAmount: target,
        currentAmount: 0,
        currency,
        icon: selectedIcon,
        color: selectedColor,
        priority,
        isCompleted: false,
      });
      setName(''); setTargetAmount(''); setDescription('');
      setSelectedIcon('Target'); setSelectedColor(Colors.primary); setPriority('medium');
      setShowAddModal(false);
    } finally { setIsLoading(false); }
  };

  const handleContribute = async () => {
    if (!showContributeModal) return;
    const amount = parseFloat(contributeAmount.replace(',', '.'));
    if (!amount || amount <= 0) { Alert.alert('Valor inválido'); return; }
    await addContribution(showContributeModal, amount);
    setContributeAmount('');
    setShowContributeModal(null);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={{ flex: 1, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Objetivos</Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: Colors.primary }]}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.addBtnText}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
        {activeGoals.length === 0 && completedGoals.length === 0 ? (
          <View style={styles.emptyState}>
            {(() => {
               const StarIcon = getCategoryIcon('Star');
               return <StarIcon size={64} color={Colors.warning} strokeWidth={1.5} />;
            })()}
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Nenhum objetivo</Text>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Defina suas metas financeiras e acompanhe o progresso!
            </Text>
            <TouchableOpacity
              style={[styles.emptyBtn, { backgroundColor: Colors.primary }]}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={styles.emptyBtnText}>Criar primeiro objetivo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {activeGoals.map((g, i) => (
              <FadeIn key={g.id} delay={i * 80}>
                <GoalCard
                  goal={g}
                  onContribute={() => setShowContributeModal(g.id)}
                  onPress={() =>
                    Alert.alert(
                      g.name,
                      g.description || 'Sem descrição',
                      [
                        { text: 'Cancelar', style: 'cancel' },
                        { text: 'Excluir', style: 'destructive', onPress: () => deleteGoal(g.id) },
                      ]
                    )
                  }
                />
              </FadeIn>
            ))}

            {completedGoals.length > 0 && (
              <FadeIn delay={activeGoals.length * 80}>
                <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Concluídos</Text>
                {completedGoals.map((g) => (
                  <GoalCard key={g.id} goal={g} />
                ))}
              </FadeIn>
            )}
          </>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Goal Modal */}
      <Modal visible={showAddModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowAddModal(false)}>
        <SafeAreaView style={[styles.modal, { backgroundColor: theme.background }]}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text style={[styles.cancelBtn, { color: theme.textSecondary }]}>Cancelar</Text>
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: theme.text }]}>Novo Objetivo</Text>
              <TouchableOpacity onPress={handleAddGoal}>
                <Text style={[styles.saveBtn, { color: Colors.primary }]}>Salvar</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ paddingHorizontal: 20 }} keyboardShouldPersistTaps="handled">
              <Input label="Nome do objetivo" placeholder="Ex: Notebook novo" value={name} onChangeText={setName} containerStyle={{ marginTop: 20 }} />

              <View style={[styles.amountRow, { marginTop: 16 }]}>
                <Input
                  label="Valor alvo"
                  placeholder="0,00"
                  keyboardType="numeric"
                  value={targetAmount}
                  onChangeText={setTargetAmount}
                  prefix={currency === 'BRL' ? 'R$' : '$'}
                  containerStyle={{ flex: 1 }}
                />
                <View style={styles.currencyToggle}>
                  {(['BRL', 'USD'] as const).map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.currencyBtn, currency === c && { backgroundColor: Colors.primary }]}
                      onPress={() => setCurrency(c)}
                    >
                      <Text style={[styles.currencyText, currency === c && { color: '#FFF' }]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <Input label="Descrição (opcional)" placeholder="Por que você quer isso?" value={description} onChangeText={setDescription} containerStyle={{ marginTop: 16 }} />

              {/* Icon picker */}
              <Text style={[styles.pickerLabel, { color: theme.textSecondary }]}>Ícone</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconRow}>
                {GOAL_ICONS.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[styles.iconBtn, selectedIcon === icon && { backgroundColor: selectedColor + '33', borderColor: selectedColor, borderWidth: 2 }]}
                    onPress={() => setSelectedIcon(icon)}
                  >
                    {(() => {
                      const IconComp = getCategoryIcon(icon);
                      return <IconComp size={24} color={selectedIcon === icon ? selectedColor : theme.textSecondary} strokeWidth={2.5} />;
                    })()}
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Color picker */}
              <Text style={[styles.pickerLabel, { color: theme.textSecondary }]}>Cor</Text>
              <View style={styles.colorRow}>
                {GOAL_COLORS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[styles.colorBtn, { backgroundColor: color }, selectedColor === color && styles.colorSelected]}
                    onPress={() => setSelectedColor(color)}
                  />
                ))}
              </View>

              {/* Priority */}
              <Text style={[styles.pickerLabel, { color: theme.textSecondary }]}>Prioridade</Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map((p) => (
                  <TouchableOpacity
                    key={p.value}
                    style={[styles.priorityBtn, { backgroundColor: priority === p.value ? Colors.primary : theme.surfaceSecondary }]}
                    onPress={() => setPriority(p.value)}
                  >
                    {(() => {
                      const PrioIcon = getCategoryIcon(p.icon);
                      return <PrioIcon size={16} color={priority === p.value ? '#FFF' : theme.textSecondary} strokeWidth={2.5} />;
                    })()}
                    <Text style={[styles.priorityBtnText, { color: priority === p.value ? '#FFF' : theme.text }]}>{p.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={{ height: 20 }} />
              <Button label={isLoading ? 'Criando...' : 'Criar Objetivo'} onPress={handleAddGoal} isLoading={isLoading} fullWidth size="lg" />
              <View style={{ height: 40 }} />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Contribute Modal */}
      <Modal visible={!!showContributeModal} animationType="slide" presentationStyle="formSheet" onRequestClose={() => setShowContributeModal(null)}>
        <SafeAreaView style={[styles.modal, { backgroundColor: theme.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={() => setShowContributeModal(null)}>
              <Text style={[styles.cancelBtn, { color: theme.textSecondary }]}>Cancelar</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Guardar dinheiro</Text>
            <View />
          </View>
          <View style={{ padding: 20, gap: 16 }}>
            <Input
              label="Quanto você quer guardar?"
              placeholder="0,00"
              keyboardType="numeric"
              value={contributeAmount}
              onChangeText={setContributeAmount}
              prefix="R$"
            />
            <Button label="Guardar" onPress={handleContribute} variant="success" size="lg" fullWidth />
          </View>
        </SafeAreaView>
      </Modal>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  title: { fontSize: 24, fontWeight: '600', letterSpacing: -0.5 },
  addBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addBtnText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  list: { paddingHorizontal: 16, gap: 12 },
  sectionLabel: { fontSize: 12, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 8 },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '600' },
  emptyText: { fontSize: 14, textAlign: 'center', maxWidth: 260 },
  emptyBtn: { marginTop: 8, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  emptyBtnText: { color: '#FFF', fontWeight: '600', fontSize: 15 },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  cancelBtn: { fontSize: 15, fontWeight: '500' },
  modalTitle: { fontSize: 16, fontWeight: '600' },
  saveBtn: { fontSize: 15, fontWeight: '600', color: Colors.primary },
  amountRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-end' },
  currencyToggle: { borderRadius: 8, overflow: 'hidden', borderWidth: 1.5, borderColor: Colors.primary + '40' },
  currencyBtn: { paddingHorizontal: 12, paddingVertical: 9 },
  currencyText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  pickerLabel: { fontSize: 13, fontWeight: '500', marginTop: 20, marginBottom: 10 },
  iconRow: { marginHorizontal: -20, paddingHorizontal: 20 },
  iconBtn: { width: 48, height: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  colorRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  colorBtn: { width: 36, height: 36, borderRadius: 18 },
  colorSelected: { borderWidth: 3, borderColor: '#FFF', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, elevation: 4 },
  priorityRow: { flexDirection: 'row', gap: 8 },
  priorityBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10, borderRadius: 8 },
  priorityBtnText: { fontSize: 12, fontWeight: '500' },
});
