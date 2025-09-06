import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../providers/ThemeProvider';

interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outline' | 'gradient';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onPress?: () => void;
  style?: ViewStyle;
  disabled?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  onPress,
  style,
  disabled = false,
}) => {
  const { theme } = useTheme();

  const getPaddingStyles = () => {
    switch (padding) {
      case 'none':
        return { padding: 0 };
      case 'sm':
        return { padding: theme.spacing[3] };
      case 'lg':
        return { padding: theme.spacing[6] };
      default:
        return { padding: theme.spacing[4] };
    }
  };

  const getVariantStyles = () => {
    switch (variant) {
      case 'elevated':
        return {
          backgroundColor: theme.colors.card,
          borderRadius: theme.radii.xl,
          ...theme.shadows.md,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderRadius: theme.radii.xl,
          borderWidth: 1,
          borderColor: theme.colors.border,
        };
      case 'gradient':
        return {
          borderRadius: theme.radii.xl,
          ...theme.shadows.sm,
        };
      default:
        return {
          backgroundColor: theme.colors.card,
          borderRadius: theme.radii.xl,
          ...theme.shadows.sm,
        };
    }
  };

  const paddingStyles = getPaddingStyles();
  const variantStyles = getVariantStyles();

  const cardStyle: ViewStyle = {
    ...variantStyles,
    ...paddingStyles,
    opacity: disabled ? 0.6 : 1,
    ...style,
  };

  if (variant === 'gradient') {
    if (onPress) {
      return (
        <TouchableOpacity
          onPress={onPress}
          disabled={disabled}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={['#8B5CF6', '#7C3AED']}
            style={cardStyle}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {children}
          </LinearGradient>
        </TouchableOpacity>
      );
    }
    
    return (
      <LinearGradient
        colors={['#8B5CF6', '#7C3AED']}
        style={cardStyle}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {children}
      </LinearGradient>
    );
  }

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.9}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
};

export default Card;
