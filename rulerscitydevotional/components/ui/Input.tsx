import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  TextInputProps,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  variant?: 'default' | 'filled' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  containerStyle?: ViewStyle;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  onRightIconPress,
  variant = 'default',
  size = 'md',
  containerStyle,
  required = false,
  style,
  ...textInputProps
}) => {
  const { theme } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          height: 36,
          paddingHorizontal: theme.spacing[3],
          fontSize: theme.fontSizes.sm,
        };
      case 'lg':
        return {
          height: 56,
          paddingHorizontal: theme.spacing[4],
          fontSize: theme.fontSizes.lg,
        };
      default:
        return {
          height: 44,
          paddingHorizontal: theme.spacing[4],
          fontSize: theme.fontSizes.md,
        };
    }
  };

  const getVariantStyles = () => {
    const baseStyles = {
      borderRadius: theme.radii.lg,
      borderWidth: 1,
    };

    switch (variant) {
      case 'filled':
        return {
          ...baseStyles,
          backgroundColor: theme.colors.surfaceSecondary,
          borderColor: isFocused ? theme.colors.primary : 'transparent',
        };
      case 'outline':
        return {
          ...baseStyles,
          backgroundColor: 'transparent',
          borderColor: error
            ? theme.colors.error
            : isFocused
            ? theme.colors.primary
            : theme.colors.border,
        };
      default:
        return {
          ...baseStyles,
          backgroundColor: theme.colors.input,
          borderColor: error
            ? theme.colors.error
            : isFocused
            ? theme.colors.primary
            : theme.colors.inputBorder,
        };
    }
  };

  const sizeStyles = getSizeStyles();
  const variantStyles = getVariantStyles();

  const inputContainerStyle = {
    ...variantStyles,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: leftIcon || rightIcon ? theme.spacing[2] : sizeStyles.paddingHorizontal,
  };

  const inputStyle = {
    flex: 1,
    height: sizeStyles.height,
    fontSize: sizeStyles.fontSize,
    color: theme.colors.text,
    paddingHorizontal: leftIcon || rightIcon ? theme.spacing[2] : 0,
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <View style={styles.labelContainer}>
          <Text style={[styles.label, { color: theme.colors.text }]}>
            {label}
            {required && <Text style={{ color: theme.colors.error }}> *</Text>}
          </Text>
        </View>
      )}
      
      <View style={inputContainerStyle}>
        {leftIcon && (
          <View style={[styles.icon, { marginRight: theme.spacing[2] }]}>
            {leftIcon}
          </View>
        )}
        
        <TextInput
          style={[inputStyle, style]}
          placeholderTextColor={theme.colors.inputPlaceholder}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...textInputProps}
        />
        
        {rightIcon && (
          <TouchableOpacity
            onPress={onRightIconPress}
            style={[styles.icon, { marginLeft: theme.spacing[2] }]}
            disabled={!onRightIconPress}
          >
            {rightIcon}
          </TouchableOpacity>
        )}
      </View>
      
      {(error || hint) && (
        <View style={styles.helperContainer}>
          <Text
            style={[
              styles.helperText,
              {
                color: error ? theme.colors.error : theme.colors.textSecondary,
                fontSize: theme.fontSizes.sm,
              },
            ]}
          >
            {error || hint}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelContainer: {
    marginBottom: 8,
  },
  label: {
    fontWeight: '600',
    fontSize: 14,
  },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  helperContainer: {
    marginTop: 4,
  },
  helperText: {
    lineHeight: 16,
  },
});

export default Input;
