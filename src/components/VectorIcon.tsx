import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, LinearGradient, Defs, Stop } from 'react-native-svg';
import { Colors } from '../constants/theme';

interface VectorIconProps {
  name: string;
  size?: number;
  color?: string;
  gradient?: boolean;
}

export const VectorIcon: React.FC<VectorIconProps> = ({ 
  name, 
  size = 24, 
  color = Colors.primary.main,
  gradient = false 
}) => {
  const renderIcon = () => {
    switch (name) {
      case 'diamond':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            {gradient && (
              <Defs>
                <LinearGradient id="diamondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#FF6B9D" />
                  <Stop offset="50%" stopColor="#C44569" />
                  <Stop offset="100%" stopColor="#8B2635" />
                </LinearGradient>
              </Defs>
            )}
            <Path
              d="M12 2L4 8L12 22L20 8L12 2Z"
              fill={gradient ? 'url(#diamondGrad)' : color}
              stroke={color}
              strokeWidth="0.5"
            />
            <Path
              d="M4 8L12 10L20 8"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1"
              fill="none"
            />
          </Svg>
        );

      case 'building':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            {gradient && (
              <Defs>
                <LinearGradient id="buildingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#667eea" />
                  <Stop offset="100%" stopColor="#764ba2" />
                </LinearGradient>
              </Defs>
            )}
            <Rect x="3" y="4" width="18" height="17" rx="2" fill={gradient ? 'url(#buildingGrad)' : color} />
            <Rect x="6" y="7" width="2" height="2" fill="rgba(255,255,255,0.8)" />
            <Rect x="10" y="7" width="2" height="2" fill="rgba(255,255,255,0.8)" />
            <Rect x="14" y="7" width="2" height="2" fill="rgba(255,255,255,0.8)" />
            <Rect x="6" y="11" width="2" height="2" fill="rgba(255,255,255,0.8)" />
            <Rect x="10" y="11" width="2" height="2" fill="rgba(255,255,255,0.8)" />
            <Rect x="14" y="11" width="2" height="2" fill="rgba(255,255,255,0.8)" />
            <Rect x="9" y="16" width="6" height="5" fill="rgba(255,255,255,0.9)" />
          </Svg>
        );

      case 'shield':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            {gradient && (
              <Defs>
                <LinearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#f093fb" />
                  <Stop offset="100%" stopColor="#f5576c" />
                </LinearGradient>
              </Defs>
            )}
            <Path
              d="M12 2L4 6V12C4 16.55 7.84 20.74 12 22C16.16 20.74 20 16.55 20 12V6L12 2Z"
              fill={gradient ? 'url(#shieldGrad)' : color}
            />
            <Path
              d="M9 12L11 14L15 10"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        );

      case 'gift':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            {gradient && (
              <Defs>
                <LinearGradient id="giftGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#ffecd2" />
                  <Stop offset="100%" stopColor="#fcb69f" />
                </LinearGradient>
              </Defs>
            )}
            <Rect x="3" y="8" width="18" height="4" rx="1" fill={gradient ? 'url(#giftGrad)' : color} />
            <Rect x="4" y="12" width="16" height="8" rx="1" fill={gradient ? 'url(#giftGrad)' : color} />
            <Path
              d="M12 8V20"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
            />
            <Path
              d="M8 8C8 6 9 4 11 4C12 4 12 6 12 8"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
              fill="none"
            />
            <Path
              d="M16 8C16 6 15 4 13 4C12 4 12 6 12 8"
              stroke="rgba(255,255,255,0.8)"
              strokeWidth="2"
              fill="none"
            />
          </Svg>
        );

      case 'wallet':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            {gradient && (
              <Defs>
                <LinearGradient id="walletGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#4facfe" />
                  <Stop offset="100%" stopColor="#00f2fe" />
                </LinearGradient>
              </Defs>
            )}
            <Rect x="2" y="6" width="20" height="12" rx="3" fill={gradient ? 'url(#walletGrad)' : color} />
            <Rect x="17" y="10" width="3" height="4" rx="1" fill="rgba(255,255,255,0.8)" />
            <Circle cx="18.5" cy="12" r="0.5" fill={color} />
            <Path d="M6 6V4C6 3 7 2 8 2H16C17 2 18 3 18 4V6" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" fill="none" />
          </Svg>
        );

      case 'email':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            {gradient && (
              <Defs>
                <LinearGradient id="emailGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#667eea" />
                  <Stop offset="100%" stopColor="#764ba2" />
                </LinearGradient>
              </Defs>
            )}
            <Rect x="2" y="6" width="20" height="12" rx="2" fill={gradient ? 'url(#emailGrad)' : color} />
            <Path d="M2 8L12 14L22 8" stroke="rgba(255,255,255,0.8)" strokeWidth="2" fill="none" />
          </Svg>
        );

      case 'phone':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            {gradient && (
              <Defs>
                <LinearGradient id="phoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#667eea" />
                  <Stop offset="100%" stopColor="#764ba2" />
                </LinearGradient>
              </Defs>
            )}
            <Path
              d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
              stroke={gradient ? 'url(#phoneGrad)' : color}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        );

      case 'lock':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            {gradient && (
              <Defs>
                <LinearGradient id="lockGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#f093fb" />
                  <Stop offset="100%" stopColor="#f5576c" />
                </LinearGradient>
              </Defs>
            )}
            <Rect x="5" y="11" width="14" height="9" rx="2" fill={gradient ? 'url(#lockGrad)' : color} />
            <Path d="M8 11V7C8 4.79 9.79 3 12 3S16 4.79 16 7V11" stroke={gradient ? 'url(#lockGrad)' : color} strokeWidth="2" fill="none" />
            <Circle cx="12" cy="15.5" r="1.5" fill="rgba(255,255,255,0.8)" />
          </Svg>
        );

      case 'eye':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            <Path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke={color} strokeWidth="2" fill="none" />
            <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" fill="none" />
          </Svg>
        );

      case 'eye-off':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            <Path d="M17.94 17.94A10.07 10.07 0 0 1 12 20C5 20 1 12 1 12A18.45 18.45 0 0 1 5.06 5.06L17.94 17.94Z" stroke={color} strokeWidth="2" fill="none" />
            <Path d="M9.9 4.24A9.12 9.12 0 0 1 12 4C19 4 23 12 23 12A18.5 18.5 0 0 1 19.42 16.42" stroke={color} strokeWidth="2" fill="none" />
            <Path d="M1 1L23 23" stroke={color} strokeWidth="2" />
            <Path d="M8.21 8.21A3 3 0 1 0 15.79 15.79" stroke={color} strokeWidth="2" fill="none" />
          </Svg>
        );

      default:
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24">
            <Circle cx="12" cy="12" r="10" fill={color} />
          </Svg>
        );
    }
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {renderIcon()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});