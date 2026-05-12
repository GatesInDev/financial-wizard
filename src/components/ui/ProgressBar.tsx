import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';

interface ProgressBarProps {
  progress: number; // 0-1
  color?: string;
  height?: number;
  showLabel?: boolean;
  label?: string;
}

export const ProgressBar = ({
  progress,
  color = Colors.primary,
  height = 8,
  showLabel = false,
  label,
}: ProgressBarProps) => {
  const { theme } = useTheme();
  const clamped = Math.min(Math.max(progress, 0), 1);
  const pct = Math.round(clamped * 100);

  return (
    <View style={styles.container}>
      {(showLabel || label) && (
        <View style={styles.labelRow}>
          {label && <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>}
          {showLabel && <Text style={[styles.pct, { color }]}>{pct}%</Text>}
        </View>
      )}
      <View style={[styles.track, { height, backgroundColor: theme.surfaceSecondary }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${pct}%`,
              height,
              backgroundColor: color,
              borderRadius: 4,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 6 },
  track: { borderRadius: 4, overflow: 'hidden', width: '100%' },
  fill: {},
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 12, fontWeight: '500' },
  pct: { fontSize: 12, fontWeight: '600' },
});
