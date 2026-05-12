import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getInitials } from '../../lib/formatting';

interface AvatarProps {
  name: string;
  color: string;
  emoji?: string;
  size?: number;
  showName?: boolean;
}

export const Avatar = ({ name, color, emoji, size = 40, showName = false }: AvatarProps) => {
  const fontSize = size * 0.38;
  const emojiFontSize = size * 0.44;

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.circle,
          { width: size, height: size, borderRadius: size / 3.5, backgroundColor: color + '22' },
        ]}
      >
        <Text style={[styles.initials, { fontSize, color }]}>{getInitials(name)}</Text>
      </View>
      {showName && (
        <Text style={[styles.name, { color }]} numberOfLines={1}>
          {name}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 4 },
  circle: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '600' },
  name: { fontSize: 11, fontWeight: '500' },
});
