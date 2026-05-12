import React from 'react';
import { Appearance } from 'react-native';
import { requestWidgetUpdate, WidgetTaskHandlerProps } from 'react-native-android-widget';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WidgetComponent } from './WidgetComponent';
import { Transaction } from '../types/transaction';
import { AppSettings } from '../types/user';
import { calculateMonthlyBalance, getCurrentMonthTransactions } from '../lib/calculations';

const TRANSACTIONS_KEY = '@financial_wizard:transactions';
const SETTINGS_KEY = '@financial_wizard:settings';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  try {
    // 1. Fetch data from AsyncStorage
    const transactionsRaw = await AsyncStorage.getItem(TRANSACTIONS_KEY);
    const transactions: Transaction[] = transactionsRaw ? JSON.parse(transactionsRaw) : [];

    const settingsRaw = await AsyncStorage.getItem(SETTINGS_KEY);
    const settings: AppSettings = settingsRaw ? JSON.parse(settingsRaw) : {} as AppSettings;

    // 2. Determine theme
    const systemTheme = Appearance.getColorScheme() || 'light';
    const isDark = settings.theme === 'system' ? systemTheme === 'dark' : settings.theme === 'dark';

    // 3. Calculate balances
    const currentMonthTx = getCurrentMonthTransactions(transactions);
    const { balance, personABalance, personBBalance } = calculateMonthlyBalance(currentMonthTx);

    // 4. Render widget
    props.renderWidget(
      React.createElement(WidgetComponent, {
        balance,
        personABalance,
        personBBalance,
        personAName: settings.personA?.name || 'Pessoa A',
        personBName: settings.personB?.name || 'Pessoa B',
        isDark,
      })
    );
  } catch (error) {
    console.error('Widget render error:', error);
  }
}

// Helper to trigger update from app
export function triggerWidgetUpdate() {
  requestWidgetUpdate({
    widgetName: 'FinancialWizardWidget',
    renderWidget: () => null,
    taskHandler: widgetTaskHandler,
  });
}
