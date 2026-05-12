import React from 'react';
import { View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { AddTransactionModal } from '../src/components/transactions/AddTransactionModal';
import { TransactionType } from '../src/types/transaction';

export default function AddScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type: TransactionType }>();

  return (
    <View style={{ flex: 1, backgroundColor: 'transparent' }}>
      <AddTransactionModal
        visible={true}
        onClose={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/(tabs)');
          }
        }}
        defaultType={type === 'income' ? 'income' : 'expense'}
      />
    </View>
  );
}
