import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

interface WidgetComponentProps {
  balance: number;
  personAName: string;
  personBName: string;
  personABalance: number;
  personBBalance: number;
  isDark: boolean;
}

export function WidgetComponent({
  balance,
  personAName,
  personBName,
  personABalance,
  personBBalance,
  isDark,
}: WidgetComponentProps) {
  const bg = isDark ? '#1E293B' : '#FFFFFF';
  const textPrimary = isDark ? '#FFFFFF' : '#1E293B';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const formatMoney = (val: number) => {
    return `R$ ${val.toFixed(2).replace('.', ',')}`;
  };

  return (
      <FlexWidget
        style={{
          height: 'match_parent',
          width: 'match_parent',
          backgroundColor: bg,
          borderRadius: 12,
          padding: 16,
          justifyContent: 'center',
        }}
      >
        <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <TextWidget
            text="Saldo Compartilhado"
            style={{
              fontSize: 12,
              color: textSecondary,
              fontWeight: '600',
            }}
          />
        </FlexWidget>

        <TextWidget
          text={formatMoney(balance)}
          style={{
            fontSize: 28,
            color: textPrimary,
            fontWeight: '700',
            marginBottom: 16,
          }}
        />

      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <FlexWidget style={{ flexDirection: 'column' }}>
          <TextWidget
            text={personAName || 'Pessoa A'}
            style={{
              fontSize: 10,
              color: textSecondary,
              fontWeight: '500',
            }}
          />
          <TextWidget
            text={formatMoney(personABalance)}
            style={{
              fontSize: 12,
              color: personABalance >= 0 ? '#34D399' : '#F87171',
              fontWeight: '600',
            }}
          />
        </FlexWidget>
        <FlexWidget style={{ flexDirection: 'column', alignItems: 'flex-end' }}>
          <TextWidget
            text={personBName || 'Pessoa B'}
            style={{
              fontSize: 10,
              color: textSecondary,
              fontWeight: '500',
            }}
          />
          <TextWidget
            text={formatMoney(personBBalance)}
            style={{
              fontSize: 12,
              color: personBBalance >= 0 ? '#34D399' : '#F87171',
              fontWeight: '600',
            }}
          />
        </FlexWidget>
      </FlexWidget>

      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, gap: 8 }}>
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'financial-wizard://add?type=income' }}
          style={{
            flex: 1,
            backgroundColor: '#059669', // Emerald 600
            borderRadius: 8,
            paddingVertical: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <TextWidget
            text="+ Ganho"
            style={{ fontSize: 12, color: '#FFFFFF', fontWeight: '600' }}
          />
        </FlexWidget>
        <FlexWidget
          clickAction="OPEN_URI"
          clickActionData={{ uri: 'financial-wizard://add?type=expense' }}
          style={{
            flex: 1,
            backgroundColor: '#DC2626', // Red 600
            borderRadius: 8,
            paddingVertical: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <TextWidget
            text="- Gasto"
            style={{ fontSize: 12, color: '#FFFFFF', fontWeight: '600' }}
          />
        </FlexWidget>
      </FlexWidget>
    </FlexWidget>
  );
}
