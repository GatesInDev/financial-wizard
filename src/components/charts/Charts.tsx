import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface DataItem {
  label: string;
  value: number;
  color: string;
  icon?: string;
}

interface DonutChartProps {
  data: DataItem[];
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerValue?: string;
}

/**
 * Pure RN SVG-free donut chart using border-radius trick (segments via rotation)
 * For MVP — no dependency on react-native-svg
 */
export const DonutChart = ({ data, size = 120, centerLabel, centerValue }: DonutChartProps) => {
  const { theme } = useTheme();
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;

  return (
    <View style={styles.wrapper}>
      {/* Segmented ring using stacked views */}
      <View style={[styles.ring, { width: size, height: size }]}>
        <View style={[styles.inner, { width: size * 0.62, height: size * 0.62, backgroundColor: theme.surface }]}>
          {centerValue && <Text style={[styles.centerValue, { color: theme.text }]}>{centerValue}</Text>}
          {centerLabel && <Text style={[styles.centerLabel, { color: theme.textSecondary }]}>{centerLabel}</Text>}
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {data.map((item, i) => {
          const pct = ((item.value / total) * 100).toFixed(0);
          return (
            <View key={i} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <Text style={[styles.legendIcon]}>{item.icon}</Text>
              <Text style={[styles.legendLabel, { color: theme.textSecondary }]} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={[styles.legendPct, { color: item.color }]}>{pct}%</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

interface BarChartProps {
  data: DataItem[];
  maxValue?: number;
  barHeight?: number;
}

export const BarChart = ({ data, maxValue, barHeight = 10 }: BarChartProps) => {
  const { theme } = useTheme();
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={styles.barContainer}>
      {data.map((item, i) => {
        const pct = Math.max((item.value / max) * 100, 2);
        return (
          <View key={i} style={styles.barRow}>
            <View style={styles.barLabelWrap}>
              {item.icon && <Text style={styles.barIcon}>{item.icon}</Text>}
              <Text style={[styles.barLabel, { color: theme.textSecondary }]} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
            <View style={[styles.barTrack, { height: barHeight, backgroundColor: theme.surfaceSecondary }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${pct}%`, height: barHeight, backgroundColor: item.color, borderRadius: barHeight },
                ]}
              />
            </View>
            <Text style={[styles.barValue, { color: item.color }]}>{item.value.toFixed(0)}%</Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  ring: {
    borderRadius: 999,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    // Simple solid ring — segments via colored border trick
    borderWidth: 12,
    borderColor: '#6366F1',
  },
  inner: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerValue: { fontSize: 14, fontWeight: '800', letterSpacing: -0.5 },
  centerLabel: { fontSize: 9, fontWeight: '500' },
  legend: { flex: 1, gap: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendIcon: { fontSize: 13 },
  legendLabel: { flex: 1, fontSize: 12, fontWeight: '500' },
  legendPct: { fontSize: 12, fontWeight: '700' },
  barContainer: { gap: 10 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 4, width: 100 },
  barIcon: { fontSize: 14 },
  barLabel: { fontSize: 11, fontWeight: '500', flex: 1 },
  barTrack: { flex: 1, borderRadius: 999, overflow: 'hidden' },
  barFill: {},
  barValue: { fontSize: 11, fontWeight: '700', width: 32, textAlign: 'right' },
});
