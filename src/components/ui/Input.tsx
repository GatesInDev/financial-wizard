import React, { useRef, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  prefix?: string;
  suffix?: React.ReactNode;
  containerStyle?: object;
}

export const Input = ({
  label,
  error,
  prefix,
  suffix,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...props
}: InputProps) => {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = (e: any) => {
    setIsFocused(true);
    Animated.spring(borderAnim, { toValue: 1, useNativeDriver: false }).start();
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    Animated.spring(borderAnim, { toValue: 0, useNativeDriver: false }).start();
    onBlur?.(e);
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? Colors.expense : theme.border, error ? Colors.expense : Colors.primary],
  });

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, { color: theme.textSecondary }]}>{label}</Text>
      )}
      <Animated.View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: theme.inputBackground,
            borderColor,
            borderWidth: isFocused ? 2 : 1.5,
          },
        ]}
      >
        {prefix && (
          <Text style={[styles.prefix, { color: theme.textSecondary }]}>{prefix}</Text>
        )}
        <TextInput
          style={[styles.input, { color: theme.text }, style]}
          placeholderTextColor={theme.textTertiary}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />
        {suffix && <View style={styles.suffix}>{suffix}</View>}
      </Animated.View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontSize: 13, fontWeight: '500', letterSpacing: 0.2 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  prefix: { fontSize: 16, fontWeight: '500', marginRight: 4 },
  input: { flex: 1, fontSize: 16, fontWeight: '400', paddingVertical: 8 },
  suffix: { marginLeft: 8 },
  error: { fontSize: 12, color: Colors.expense, fontWeight: '500' },
});
