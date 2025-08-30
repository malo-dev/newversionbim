import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Colors, Typography, Spacing } from '../constants/theme';
import { VectorIcon } from '../components';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const sparkleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    StatusBar.setHidden(true);
    
    // Séquence d'animations sophistiquées
    const animationSequence = Animated.sequence([
      // Phase 1: Apparition du logo avec effet de scale et fade
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      
      // Phase 2: Animation de rotation et pulsation
      Animated.parallel([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.1,
              duration: 800,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 800,
              useNativeDriver: true,
            }),
          ]),
          { iterations: 2 }
        ),
      ]),
      
      // Phase 3: Animation du texte
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      
      // Phase 4: Effet sparkle final
      Animated.timing(sparkleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]);

    animationSequence.start(() => {
      setTimeout(() => {
        StatusBar.setHidden(false);
        onFinish();
      }, 500);
    });

    return () => {
      StatusBar.setHidden(false);
    };
  }, [fadeAnim, scaleAnim, rotateAnim, slideAnim, pulseAnim, sparkleAnim, onFinish]);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const sparkleOpacity = sparkleAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1, 0],
  });

  return (
    <View style={styles.container}>
      {/* Background gradient nocturne */}
      <LinearGradient
        colors={Colors.gradients.primary}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Éléments de background animés */}
      <Animated.View 
        style={[
          styles.backgroundCircle1,
          { transform: [{ rotate: rotateInterpolate }] }
        ]}
      >
        <LinearGradient
          colors={Colors.gradients.glass}
          style={styles.circle}
        />
      </Animated.View>
      
      <Animated.View 
        style={[
          styles.backgroundCircle2,
          { transform: [{ rotate: rotateInterpolate }] }
        ]}
      >
        <LinearGradient
          colors={Colors.gradients.surface}
          style={styles.circle}
        />
      </Animated.View>

      {/* Particules sparkle */}
      <Animated.View style={[styles.sparkle1, { opacity: sparkleOpacity }]}>
        <Text style={styles.sparkleText}>✨</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle2, { opacity: sparkleOpacity }]}>
        <Text style={styles.sparkleText}>⭐</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle3, { opacity: sparkleOpacity }]}>
        <Text style={styles.sparkleText}>💫</Text>
      </Animated.View>
      <Animated.View style={[styles.sparkle4, { opacity: sparkleOpacity }]}>
        <Text style={styles.sparkleText}>✨</Text>
      </Animated.View>

      {/* Contenu principal */}
      <View style={styles.content}>
        {/* Logo animé */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: fadeAnim,
              transform: [
                { scale: Animated.multiply(scaleAnim, pulseAnim) },
                { rotate: rotateInterpolate },
              ],
            },
          ]}
        >
          <BlurView intensity={20} tint="light" style={styles.logoBlur}>
            <LinearGradient
              colors={Colors.gradients.accent}
              style={styles.logoBackground}
            >
              <VectorIcon 
                name="diamond" 
                size={60} 
                color="rgba(255,255,255,0.9)" 
                gradient={true}
              />
            </LinearGradient>
          </BlurView>
        </Animated.View>

        {/* Texte du logo */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.appName}>BimApp</Text>
          <Text style={styles.tagline}>Votre avenir financier commence ici</Text>
        </Animated.View>

        {/* Indicateur de chargement */}
        <Animated.View
          style={[
            styles.loadingContainer,
            {
              opacity: sparkleAnim,
            },
          ]}
        >
          <View style={styles.loadingBar}>
            <Animated.View
              style={[
                styles.loadingProgress,
                {
                  width: sparkleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            >
              <LinearGradient
                colors={Colors.gradients.accent}
                style={StyleSheet.absoluteFillObject}
              />
            </Animated.View>
          </View>
          <Text style={styles.loadingText}>Chargement...</Text>
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  
  backgroundCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
  },
  
  backgroundCircle2: {
    position: 'absolute',
    bottom: -150,
    left: -150,
    width: 400,
    height: 400,
  },
  
  circle: {
    flex: 1,
    borderRadius: 200,
  },
  
  sparkle1: {
    position: 'absolute',
    top: height * 0.2,
    left: width * 0.1,
  },
  
  sparkle2: {
    position: 'absolute',
    top: height * 0.3,
    right: width * 0.15,
  },
  
  sparkle3: {
    position: 'absolute',
    bottom: height * 0.3,
    left: width * 0.2,
  },
  
  sparkle4: {
    position: 'absolute',
    bottom: height * 0.2,
    right: width * 0.1,
  },
  
  sparkleText: {
    fontSize: 24,
    color: Colors.primary[300],
  },
  
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  
  logoContainer: {
    marginBottom: Spacing.xl,
  },
  
  logoBlur: {
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 15,
  },
  
  logoBackground: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  
  logoIcon: {
    fontSize: 48,
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
  },
  
  textContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  
  appName: {
    fontSize: 42,
    fontWeight: '900',
    color: Colors.text.primary,
    letterSpacing: 3,
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 12,
    marginBottom: Spacing.sm,
  },
  
  tagline: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 1,
    lineHeight: 24,
  },
  
  loadingContainer: {
    alignItems: 'center',
    width: '100%',
  },
  
  loadingBar: {
    width: '60%',
    height: 4,
    backgroundColor: Colors.night.surface,
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  
  loadingProgress: {
    height: '100%',
    borderRadius: 2,
  },
  
  loadingText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.tertiary,
    fontWeight: '500',
    letterSpacing: 1,
  },
});

export default SplashScreen;