import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../src/context/ThemeContext';
import { useSettingsStore } from '../src/store/useSettingsStore';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { Colors } from '../src/constants/colors';
import { getInitials } from '../src/lib/formatting';
import { Wand2, Users, CheckCircle2, Zap, Handshake, Target, BarChart2, Globe } from 'lucide-react-native';

const STEPS = [
  {
    icon: Wand2,
    title: 'Bem-vindos ao\nFinancial Wizard',
    subtitle: 'Controle financeiro compartilhado para dois. Rápido, simples e bonito.',
  },
  {
    icon: Users,
    title: 'Quem vai usar o app?',
    subtitle: 'Configure os perfis das duas pessoas que vão compartilhar a conta.',
  },
  {
    icon: CheckCircle2,
    title: 'Tudo pronto!',
    subtitle: 'Vocês estão prontos para começar a gerenciar as finanças juntos.',
  },
];

const PERSON_A_COLORS = [Colors.primary, '#8B5CF6', '#06B6D4', '#F59E0B'];
const PERSON_B_COLORS = [Colors.personB, Colors.expense, Colors.income, '#10B981'];

export default function OnboardingScreen() {
  const { theme } = useTheme();
  const { completeOnboarding, updateSettings } = useSettingsStore();

  const [step, setStep] = useState(0);
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [colorA, setColorA] = useState(Colors.primary);
  const [colorB, setColorB] = useState(Colors.personB);
  const [isLoading, setIsLoading] = useState(false);

  const goNext = () => setStep((s) => s + 1);
  const goBack = () => setStep((s) => s - 1);

  const handleFinish = async () => {
    if (!nameA.trim() || !nameB.trim()) return;
    setIsLoading(true);
    await completeOnboarding(nameA.trim(), nameB.trim());
    await updateSettings({
      personA: { id: 'person_a', name: nameA.trim(), avatarColor: colorA, avatarEmoji: '' },
      personB: { id: 'person_b', name: nameB.trim(), avatarColor: colorB, avatarEmoji: '' },
    });
    setIsLoading(false);
  };

  const currentStep = STEPS[step];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      {/* Step dots */}
      <View style={styles.dots}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i === step ? Colors.primary : theme.border },
              i === step && styles.dotActive,
            ]}
          />
        ))}
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={{ flex: 1, maxWidth: 800, width: '100%', alignSelf: 'center' }}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Step header */}
          <View style={styles.stepIconWrap}>
            <currentStep.icon size={56} color={Colors.primary} strokeWidth={1.5} />
          </View>
          <Text style={[styles.stepTitle, { color: theme.text }]}>{currentStep.title}</Text>
          <Text style={[styles.stepSubtitle, { color: theme.textSecondary }]}>{currentStep.subtitle}</Text>

          {/* Step 1: Person setup */}
          {step === 1 && (
            <View style={styles.formContainer}>
              {/* Person A */}
              <View style={[styles.personCard, { backgroundColor: theme.surface }]}>
                <View style={styles.personCardHeader}>
                  <View style={[styles.bigEmoji, { backgroundColor: colorA + '22' }]}>
                    <Text style={[styles.bigEmojiText, { color: colorA }]}>{getInitials(nameA || 'A')}</Text>
                  </View>
                  <View>
                    <Text style={[styles.personCardTitle, { color: theme.text }]}>Pessoa A</Text>
                    <Text style={[styles.personCardSub, { color: theme.textSecondary }]}>Primeiro perfil</Text>
                  </View>
                </View>
                <Input
                  label="Nome"
                  placeholder="Ex: Vitor"
                  value={nameA}
                  onChangeText={setNameA}
                />
                <View style={styles.colorRow}>
                  {PERSON_A_COLORS.map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.colorDot, { backgroundColor: c }, colorA === c && styles.colorSelected]}
                      onPress={() => setColorA(c)}
                    />
                  ))}
                </View>
              </View>

              {/* Person B */}
              <View style={[styles.personCard, { backgroundColor: theme.surface }]}>
                <View style={styles.personCardHeader}>
                  <View style={[styles.bigEmoji, { backgroundColor: colorB + '22' }]}>
                    <Text style={[styles.bigEmojiText, { color: colorB }]}>{getInitials(nameB || 'B')}</Text>
                  </View>
                  <View>
                    <Text style={[styles.personCardTitle, { color: theme.text }]}>Pessoa B</Text>
                    <Text style={[styles.personCardSub, { color: theme.textSecondary }]}>Segundo perfil</Text>
                  </View>
                </View>
                <Input
                  label="Nome"
                  placeholder="Ex: Ana"
                  value={nameB}
                  onChangeText={setNameB}
                />
                <View style={styles.colorRow}>
                  {PERSON_B_COLORS.map((c) => (
                    <TouchableOpacity
                      key={c}
                      style={[styles.colorDot, { backgroundColor: c }, colorB === c && styles.colorSelected]}
                      onPress={() => setColorB(c)}
                    />
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Step 2: Ready */}
          {step === 2 && (
            <View style={styles.readyContainer}>
              <View style={styles.readyPersons}>
                <View style={[styles.readyAvatar, { backgroundColor: colorA + '22' }]}>
                  <Text style={[styles.readyAvatarEmoji, { color: colorA, fontWeight: '700' }]}>{getInitials(nameA || 'A')}</Text>
                  <Text style={[styles.readyAvatarName, { color: colorA }]}>{nameA || 'Pessoa A'}</Text>
                </View>
                <Text style={[styles.readyAnd, { color: theme.textSecondary }]}>+</Text>
                <View style={[styles.readyAvatar, { backgroundColor: colorB + '22' }]}>
                  <Text style={[styles.readyAvatarEmoji, { color: colorB, fontWeight: '700' }]}>{getInitials(nameB || 'B')}</Text>
                  <Text style={[styles.readyAvatarName, { color: colorB }]}>{nameB || 'Pessoa B'}</Text>
                </View>
              </View>
              <View style={[styles.featureList, { backgroundColor: theme.surface }]}>
                {[
                  { icon: Zap, text: 'Registro de gastos em segundos' },
                  { icon: Handshake, text: 'Divisão inteligente entre 2 pessoas' },
                  { icon: Target, text: 'Metas e wishlist com progresso visual' },
                  { icon: BarChart2, text: 'Dashboard com insights financeiros' },
                  { icon: Globe, text: 'Suporte a BRL e USD' },
                ].map((f, i) => (
                  <View key={i} style={styles.featureItem}>
                    <f.icon size={20} color={theme.textTertiary} strokeWidth={2.5} />
                    <Text style={[styles.featureText, { color: theme.text }]}>{f.text}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Actions */}
        <View style={styles.actions}>
          {step > 0 && (
            <TouchableOpacity onPress={goBack} style={styles.backBtn}>
              <Text style={[styles.backBtnText, { color: theme.textSecondary }]}>← Voltar</Text>
            </TouchableOpacity>
          )}

          {step < STEPS.length - 1 ? (
            <Button
              label={step === 0 ? 'Começar' : 'Continuar'}
              onPress={goNext}
              variant="primary"
              size="lg"
              style={{ flex: 1 }}
              disabled={step === 1 && (!nameA.trim() || !nameB.trim())}
            />
          ) : (
            <Button
              label="Entrar no app"
              onPress={handleFinish}
              variant="primary"
              size="lg"
              isLoading={isLoading}
              style={{ flex: 1 }}
            />
          )}
        </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', paddingTop: 20 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 24 },
  content: { padding: 24, gap: 16, flexGrow: 1 },
  stepIconWrap: { alignItems: 'center', marginTop: 20 },
  stepTitle: { fontSize: 28, fontWeight: '600', textAlign: 'center', letterSpacing: -0.5, lineHeight: 36 },
  stepSubtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  formContainer: { gap: 16, marginTop: 8 },
  personCard: { borderRadius: 12, padding: 18, gap: 14 },
  personCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bigEmoji: { width: 52, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  bigEmojiText: { fontSize: 26 },
  personCardTitle: { fontSize: 15, fontWeight: '600' },
  personCardSub: { fontSize: 12, fontWeight: '500' },
  colorRow: { flexDirection: 'row', gap: 10 },
  colorDot: { width: 32, height: 32, borderRadius: 16 },
  colorSelected: { borderWidth: 3, borderColor: '#FFF', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 4, elevation: 4 },
  readyContainer: { gap: 24, marginTop: 8 },
  readyPersons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  readyAvatar: { alignItems: 'center', gap: 8, padding: 20, borderRadius: 12 },
  readyAvatarEmoji: { fontSize: 40 },
  readyAvatarName: { fontSize: 16, fontWeight: '600' },
  readyAnd: { fontSize: 28, fontWeight: '600' },
  featureList: { borderRadius: 12, overflow: 'hidden', padding: 4 },
  featureItem: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  featureText: { fontSize: 14, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: 12, padding: 20, paddingBottom: 32 },
  backBtn: { paddingHorizontal: 4, justifyContent: 'center' },
  backBtnText: { fontSize: 15, fontWeight: '500' },
});
