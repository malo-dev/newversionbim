import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useForm, Controller } from 'react-hook-form';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';

import { GlassCard, Button, Input, Avatar, VectorIcon } from '../../components';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { useAuth } from '../../hooks';
import { AuthStackParamList } from '../../types';

type LoginScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Login'>;

interface LoginFormData {
  email: string;
  password: string;
}

const loginSchema = yup.object().shape({
  email: yup
    .string()
    .email('Email invalide')
    .required('Email requis'),
  password: yup
    .string()
    .min(6, 'Mot de passe trop court')
    .required('Mot de passe requis'),
});

const { width, height } = Dimensions.get('window');

export const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { login, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: 'sam.smith@example.com',
      password: 'password',
    },
  });

  useEffect(() => {
    // Start animations on mount
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous rotation animation for background elements
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data.email, data.password);
    } catch (error: any) {
      Alert.alert('Erreur de connexion', error.message);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate('Register');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Night Theme Multi-layer Background */}
      <LinearGradient
        colors={Colors.gradients.primary}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Animated Background Elements */}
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
      
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Animated Header */}
          <Animated.View 
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [
                  { translateY: slideAnim },
                  { scale: scaleAnim }
                ]
              }
            ]}
          >
            <View style={styles.logoContainer}>
              <LinearGradient
                colors={['#ffffff', '#f8f9ff']}
                style={styles.logoGradient}
              >
                <Text style={styles.logoText}>B</Text>
              </LinearGradient>
              <View style={styles.logoShadow} />
            </View>
            
            <Text style={styles.title}>BIM APP</Text>
            <Text style={styles.subtitle}>
              ✨ Votre portefeuille numérique premium ✨
            </Text>
          </Animated.View>

          {/* Premium Login Form */}
          <Animated.View
            style={[
              { opacity: fadeAnim },
              { transform: [{ translateY: slideAnim }] }
            ]}
          >
            <BlurView intensity={20} tint="light" style={styles.formBlur}>
              <LinearGradient
                colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.1)']}
                style={styles.formCard}
              >
                <View style={styles.formHeader}>
                  <Text style={styles.formTitle}>Connexion</Text>
                  <Text style={styles.formSubtitle}>Accédez à votre compte</Text>
                </View>
                
                <View style={styles.inputContainer}>
                  <Controller
                    control={control}
                    name="email"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View style={styles.inputWrapper}>
                        <BlurView intensity={10} tint="light" style={styles.inputBlur}>
                          <View style={styles.inputContent}>
                            <View style={styles.vectorIconContainer}>
                              <VectorIcon 
                              name="email"
                              size={24}
                              color={Colors.primary[400]}
                            />
                            </View>
                            <Input
                              placeholder="Votre email"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              error={errors.email?.message}
                              keyboardType="email-address"
                              autoCapitalize="none"
                              variant="glass"
                              style={styles.premiumInput}
                            />
                          </View>
                        </BlurView>
                      </View>
                    )}
                  />

                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View style={styles.inputWrapper}>
                        <BlurView intensity={10} tint="light" style={styles.inputBlur}>
                          <View style={styles.inputContent}>
                            <View style={styles.vectorIconContainer}>
                              <VectorIcon 
                                name="lock"
                                size={24}
                                color={Colors.primary[400]}
                              />
                            </View>
                            <Input
                              placeholder="Votre mot de passe"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              error={errors.password?.message}
                              secureTextEntry={!showPassword}
                              variant="glass"
                              style={styles.premiumInput}
                            />
                            <TouchableOpacity 
                              onPress={() => setShowPassword(!showPassword)}
                              style={styles.eyeButton}
                            >
                              <VectorIcon 
                                name={showPassword ? 'eye-off' : 'eye'}
                                size={24}
                                color={Colors.primary[400]}
                              />
                            </TouchableOpacity>
                          </View>
                        </BlurView>
                      </View>
                    )}
                  />
                </View>

                <TouchableOpacity
                  onPress={handleSubmit(onSubmit)}
                  disabled={isLoading}
                  style={styles.loginButtonContainer}
                >
                  <LinearGradient
                    colors={Colors.gradients.accent}
                    style={styles.loginButton}
                  >
                    <Text style={styles.loginButtonText}>
                      {isLoading ? '⏳ Connexion...' : '🚀 Se connecter'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity 
                  onPress={() => Alert.alert('Info', 'Fonctionnalité à venir')}
                  style={styles.forgotButton}
                >
                  <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
                </TouchableOpacity>
              </LinearGradient>
            </BlurView>
          </Animated.View>

          {/* Register Section */}
          <Animated.View
            style={[
              { opacity: fadeAnim },
              { transform: [{ translateY: slideAnim }] }
            ]}
          >
            <BlurView intensity={15} tint="light" style={styles.registerBlur}>
              <LinearGradient
                colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
                style={styles.registerCard}
              >
                <Text style={styles.registerText}>
                  Nouveau sur BIM APP ?
                </Text>
                <TouchableOpacity
                  onPress={navigateToRegister}
                  style={styles.registerButtonContainer}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                    style={styles.registerButton}
                  >
                    <Text style={styles.registerButtonText}>✨ Créer un compte</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </LinearGradient>
            </BlurView>
          </Animated.View>

          {/* Demo Info */}
          <Animated.View
            style={[
              { opacity: fadeAnim },
              { transform: [{ translateY: slideAnim }] }
            ]}
          >
            <BlurView intensity={10} tint="light" style={styles.demoBlur}>
              <LinearGradient
                colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.05)']}
                style={styles.demoCard}
              >
                <Text style={styles.demoTitle}>🎯 Compte de démonstration</Text>
                <Text style={styles.demoText}>
                  📧 sam.smith@example.com{"\n"}
                  🔑 password
                </Text>
              </LinearGradient>
            </BlurView>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  
  keyboardView: {
    flex: 1,
  },
  
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.xl,
    paddingTop: Spacing.xxl * 2,
    justifyContent: 'center',
  },
  
  // Background Elements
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
  
  // Header Styles
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl * 1.5,
  },
  
  logoContainer: {
    position: 'relative',
    marginBottom: Spacing.lg,
  },
  
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  
  logoText: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.primary[500],
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  
  logoShadow: {
    position: 'absolute',
    top: 5,
    left: 5,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.1)',
    zIndex: -1,
  },
  
  title: {
    fontSize: 42,
    fontWeight: '900',
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 10,
    letterSpacing: 2,
  },
  
  subtitle: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    textAlign: 'center',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  
  // Form Styles
  formBlur: {
    borderRadius: 25,
    overflow: 'hidden',
    marginBottom: Spacing.xl,
  },
  
  formCard: {
    padding: Spacing.xxl,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  
  formHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  
  formTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  
  formSubtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  
  inputContainer: {
    marginBottom: Spacing.xl,
  },
  
  inputWrapper: {
    marginBottom: Spacing.lg,
  },
  
  inputBlur: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  
  inputContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.xl,
    paddingVertical: Spacing.xxl,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(255,255,255,0.1)',
    minHeight: 80,
  },
  
  inputIcon: {
    fontSize: 20,
    marginRight: Spacing.md,
  },
  
  vectorIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  
  premiumInput: {
    flex: 1,
    backgroundColor: 'transparent',
    borderWidth: 0,
    fontSize: 20,
    color: Colors.text.primary,
    fontWeight: '500',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    minHeight: 50,
  },
  
  eyeButton: {
    padding: Spacing.md,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  
  // Button Styles
  loginButtonContainer: {
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  
  loginButton: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  loginButtonText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: 1,
  },
  
  forgotButton: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  
  forgotText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  
  // Register Section
  registerBlur: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  
  registerCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  
  registerText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    fontWeight: '600',
  },
  
  registerButtonContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  
  registerButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  
  registerButtonText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  
  // Demo Section
  demoBlur: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  
  demoCard: {
    padding: Spacing.lg,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  
  demoTitle: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  
  demoText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    lineHeight: 18,
    fontWeight: '500',
  },
});