import React from 'react';
import {
  View,
  ViewStyle,
  StyleSheet,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Shadows, GlassEffect } from '../constants/theme';

interface GlassCardProps extends TouchableOpacityProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  gradient?: string[];
  pressable?: boolean;
  borderRadius?: number;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = 20,
  tint = 'light',
  gradient,
  pressable = false,
  borderRadius = BorderRadius.lg,
  ...props
}) => {
  const cardStyle = [
    styles.container,
    {
      borderRadius,
      overflow: 'hidden',
    },
    style,
  ];

  const content = (
    <View style={cardStyle}>
      {gradient ? (
        <LinearGradient
          colors={gradient}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      ) : (
        <BlurView
          intensity={intensity}
          tint={tint}
          style={StyleSheet.absoluteFillObject}
        />
      )}
      
      <View style={styles.overlay} />
      
      <View style={styles.content}>
        {children}
      </View>
    </View>
  );

  if (pressable) {
    return (
      <TouchableOpacity activeOpacity={0.8} {...props}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.glass.background,
    borderWidth: 1,
    borderColor: Colors.glass.border,
    ...Shadows.md,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
});