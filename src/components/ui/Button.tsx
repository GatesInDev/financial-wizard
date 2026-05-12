import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Colors } from '../../constants/colors';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, { bg: string; text: string }> = {
  primary: { bg: Colors.primary, text: '#FFFFFF' },
  secondary: { bg: Colors.primaryLight, text: '#FFFFFF' },
  ghost: { bg: 'transparent', text: Colors.primary },
  danger: { bg: Colors.expense, text: '#FFFFFF' },
  success: { bg: Colors.income, text: '#FFFFFF' },
};

const sizeStyles: Record<ButtonSize, { padding: number; fontSize: number; height: number }> = {
  sm: { padding: 10, fontSize: 13, height: 36 },
  md: { padding: 14, fontSize: 15, height: 48 },
  lg: { padding: 18, fontSize: 17, height: 56 },
};

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  isLoading,
  disabled,
  icon,
  style,
  textStyle,
  fullWidth,
}: ButtonProps) => {
  const vs = variantStyles[variant];
  const ss = sizeStyles[size];
  const opacity = disabled || isLoading ? 0.5 : 1;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || isLoading}
      activeOpacity={0.8}
      style={[
        styles.base,
        {
          backgroundColor: vs.bg,
          height: ss.height,
          paddingHorizontal: ss.padding,
          opacity,
          width: fullWidth ? '100%' : undefined,
        },
        variant === 'ghost' && styles.ghost,
        style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={vs.text} size="small" />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, { color: vs.text, fontSize: ss.fontSize }, textStyle]}>
            {label}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ghost: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  label: {
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
