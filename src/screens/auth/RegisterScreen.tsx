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

type RegisterScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Register'>;

interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
}

const registerSchema = yup.object().shape({
  name: yup
    .string()
    .min(2, 'Nom trop court')
    .required('Nom requis'),
  email: yup
    .string()
    .email('Email invalide')
    .required('Email requis'),
  password: yup
    .string()
    .min(6, 'Mot de passe trop court')
    .required('Mot de passe requis'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Les mots de passe ne correspondent pas')
    .required('Confirmation requise'),
  phone: yup
    .string()
    .optional(),
});

const { width, height } = Dimensions.get('window');

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const { register, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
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
        duration: 25000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await register(data.name, data.email, data.password, data.phone);
    } catch (error: any) {
      Alert.alert('Erreur d\'inscription', error.message);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login');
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
            
            <Text style={styles.title}>Créer un compte</Text>
            <Text style={styles.subtitle}>
              🌟 Rejoignez la révolution BIM 🌟
            </Text>
          </Animated.View>

          {/* Premium Register Form */}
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
                  <Text style={styles.formTitle}>Inscription</Text>
                  <Text style={styles.formSubtitle}>Créez votre compte premium</Text>
                </View>
                
                <View style={styles.inputContainer}>
                  <Controller
                    control={control}
                    name="name"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View style={styles.inputWrapper}>
                        <BlurView intensity={10} tint="light" style={styles.inputBlur}>
                          <View style={styles.inputContent}>
                            <View style={styles.vectorIconContainer}>
                              <VectorIcon 
                                name="wallet"
                                size={24}
                                color={Colors.primary[400]}
                              />
                            </View>
                            <Input
                              placeholder="Votre nom complet"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              error={errors.name?.message}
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
                    name="phone"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View style={styles.inputWrapper}>
                        <BlurView intensity={10} tint="light" style={styles.inputBlur}>
                          <View style={styles.inputContent}>
                            <View style={styles.vectorIconContainer}>
                              <VectorIcon 
                                name="phone"
                                size={24}
                                color={Colors.primary[400]}
                              />
                            </View>
                            <Input
                              placeholder="Téléphone (optionnel)"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              error={errors.phone?.message}
                              keyboardType="phone-pad"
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
                              placeholder="Mot de passe"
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

                  <Controller
                    control={control}
                    name="confirmPassword"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <View style={styles.inputWrapper}>
                        <BlurView intensity={10} tint="light" style={styles.inputBlur}>
                          <View style={styles.inputContent}>
                            <View style={styles.vectorIconContainer}>
                              <VectorIcon 
                                name="lock"
                                size={20}
                                color={Colors.primary[400]}
                              />
                            </View>
                            <Input
                              placeholder="Confirmer le mot de passe"
                              value={value}
                              onChangeText={onChange}
                              onBlur={onBlur}
                              error={errors.confirmPassword?.message}
                              secureTextEntry={!showConfirmPassword}
                              variant="glass"
                              style={styles.premiumInput}
                            />
                            <TouchableOpacity 
                              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                              style={styles.eyeButton}
                            >
                              <VectorIcon 
                                name={showConfirmPassword ? 'eye-off' : 'eye'}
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
                  style={styles.registerButtonContainer}
                >
                  <LinearGradient
                    colors={Colors.gradients.accent}
                    style={styles.registerButton}
                  >
                    <Text style={styles.registerButtonText}>
                      {isLoading ? '⏳ Création...' : '🚀 Créer mon compte'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Terms */}
                <Text style={styles.termsText}>
                  En créant un compte, vous acceptez nos{' '}
                  <Text style={styles.termsLink}>Conditions d'utilisation</Text>
                  {' '}et notre{' '}
                  <Text style={styles.termsLink}>Politique de confidentialité</Text>
                </Text>
              </LinearGradient>
            </BlurView>
          </Animated.View>

          {/* Login Section */}
          <Animated.View
            style={[
              { opacity: fadeAnim },
              { transform: [{ translateY: slideAnim }] }
            ]}
          >
            <BlurView intensity={15} tint="light" style={styles.loginBlur}>
              <LinearGradient
                colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
                style={styles.loginCard}
              >
                <Text style={styles.loginText}>
                  Déjà membre de BIM APP ?
                </Text>
                <TouchableOpacity
                  onPress={navigateToLogin}
                  style={styles.loginButtonContainer}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                    style={styles.loginButton}
                  >
                    <Text style={styles.loginButtonText}>✨ Se connecter</Text>
                  </LinearGradient>
                </TouchableOpacity>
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
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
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
    marginBottom: 40,
  },
  logoContainer: {
    position: 'relative',
    marginBottom: 20,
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
    fontWeight: 'bold',
    color: Colors.primary[500],
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  logoShadow: {
    position: 'absolute',
    top: 5,
    left: 5,
    right: 5,
    bottom: 5,
    borderRadius: 35,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: Colors.text.primary,
    textAlign: 'center',
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 24,
    fontWeight: '500',
  },
  
  // Form Styles
  formBlur: {
    borderRadius: 25,
    overflow: 'hidden',
    marginBottom: 20,
  },
  formCard: {
    padding: 30,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  formTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  formSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 5,
    fontWeight: '500',
  },
  
  // Input Styles
  inputContainer: {
    marginBottom: 25,
  },
  inputWrapper: {
    marginBottom: 20,
  },
  inputBlur: {
    borderRadius: 15,
    overflow: 'hidden',
  },
  inputContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    minHeight: 80,
  },
  inputIcon: {
    fontSize: 22,
    marginRight: 15,
  },
  
  vectorIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  premiumInput: {
    flex: 1,
    fontSize: 20,
    color: Colors.text.primary,
    fontWeight: '500',
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 50,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  eyeButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  
  // Button Styles
  registerButtonContainer: {
    marginTop: 10,
    marginBottom: 25,
  },
  registerButton: {
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#f5576c',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 8,
  },
  registerButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: 0.5,
  },
  
  // Terms Styles
  termsText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '400',
  },
  termsLink: {
    color: '#ffffff',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  
  // Login Section Styles
  loginBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  loginCard: {
    alignItems: 'center',
    paddingVertical: 25,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  loginText: {
    fontSize: 16,
    color: Colors.text.primary,
    marginBottom: 15,
    fontWeight: '500',
  },
  loginButtonContainer: {
    width: '100%',
  },
  loginButton: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    letterSpacing: 0.3,
  },
});