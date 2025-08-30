import React from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Typography, Shadows } from '../constants/theme';

interface AvatarProps {
  source?: string;
  name?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge';
  style?: ViewStyle;
  onPress?: () => void;
  showBorder?: boolean;
  gradient?: string[];
}

export const Avatar: React.FC<AvatarProps> = ({
  source,
  name,
  size = 'medium',
  style,
  onPress,
  showBorder = false,
  gradient,
}) => {
  const sizeStyle = styles[size];
  const borderStyle = showBorder ? styles.border : {};
  
  const getInitials = (fullName?: string): string => {
    if (!fullName) return '?';
    return fullName
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const avatarContent = (
    <View style={[styles.container, sizeStyle, borderStyle, style]}>
      {gradient && (
        <LinearGradient
          colors={gradient}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      )}
      
      {source ? (
        <Image
          source={{ uri: source }}
          style={[styles.image, sizeStyle]}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.placeholder, sizeStyle, !gradient && styles.placeholderBg]}>
          <Text style={[styles.initials, styles[`${size}Text`]]}>
            {getInitials(name)}
          </Text>
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {avatarContent}
      </TouchableOpacity>
    );
  }

  return avatarContent;
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  image: {
    borderRadius: BorderRadius.full,
  },
  
  placeholder: {
    borderRadius: BorderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  placeholderBg: {
    backgroundColor: Colors.primary[100],
  },
  
  initials: {
    color: Colors.primary[600],
    fontWeight: Typography.fontWeight.semibold,
    textAlign: 'center',
  },
  
  border: {
    borderWidth: 2,
    borderColor: Colors.background.primary,
    ...Shadows.sm,
  },
  
  // Sizes
  small: {
    width: 32,
    height: 32,
  },
  medium: {
    width: 48,
    height: 48,
  },
  large: {
    width: 64,
    height: 64,
  },
  xlarge: {
    width: 96,
    height: 96,
  },
  
  // Text sizes
  smallText: {
    fontSize: Typography.fontSize.xs,
  },
  mediumText: {
    fontSize: Typography.fontSize.sm,
  },
  largeText: {
    fontSize: Typography.fontSize.md,
  },
  xlargeText: {
    fontSize: Typography.fontSize.lg,
  },
});