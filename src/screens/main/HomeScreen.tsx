import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  Dimensions,
  TouchableOpacity,
  Animated,
  Modal,
  Linking,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import {
  GlassCard,
  Button,
  Avatar,
  BannerAd,
  CompanyCard,
  ProductCard,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth, useWallet } from '../../hooks';
import { RootStackParamList, Company, Product, Ad } from '../../types';
import { dataService } from '../../services/dataService';
import { storageService } from '../../services/storageService';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const { width } = Dimensions.get('window');

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { user, logout } = useAuth();
  const { balance, isLoading: walletLoading } = useWallet();
  
  const [refreshing, setRefreshing] = useState(false);
  const [ads, setAds] = useState<Ad[]>([]);
  const [featuredCompanies, setFeaturedCompanies] = useState<Company[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [balanceVisible, setBalanceVisible] = useState(true);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  
  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  useEffect(() => {
    loadData();
    
    // Start animations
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
    
    // Continuous rotation animation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const loadData = async () => {
    try {
      const [adsData, companiesData] = await Promise.all([
        dataService.getActiveAds(),
        dataService.getCompanies({ limit: 5 }),
      ]);
      
      // Get trending products from featured companies
      const productsData = companiesData?.data?.flatMap(company => 
        (company.products || []).slice(0, 2)
      ).slice(0, 6) || [];
      
      setAds(adsData || []);
      setFeaturedCompanies(companiesData?.data || []);
      setTrendingProducts(productsData || []);
    } catch (error) {
      console.error('Error loading home data:', error);
      // Set default empty arrays on error
      setAds([]);
      setFeaturedCompanies([]);
      setTrendingProducts([]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const navigateToWallet = () => {
    navigation.navigate('Wallet');
  };

  const navigateToQRScanner = () => {
    navigation.navigate('QRScanner');
  };

  const navigateToQRGenerator = () => {
    navigation.navigate('QRGenerator');
  };

  const navigateToCompany = (companyId: string) => {
    navigation.navigate('CompanyDetail', { companyId });
  };

  const navigateToProduct = (productId: string) => {
    navigation.navigate('ProductDetail', { productId });
  };

  const navigateToNetwork = () => {
    navigation.navigate('Network');
  };

  const navigateToCategories = () => {
    navigation.navigate('Categories');
  };

  const navigateToPorte = () => {
    navigation.navigate('Porte');
  };

  const navigateToProfile = () => {
    navigation.navigate('Profile');
  };

  const navigateToSettings = () => {
    navigation.navigate('Settings');
  };

  const handleResetApp = async () => {
    try {
      await storageService.resetAppState();
      // Forcer la déconnexion pour déclencher la navigation vers Auth
      await logout();
    } catch (error) {
      console.error('Erreur lors de la réinitialisation:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Premium Night Theme Multi-layer Background */}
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
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Premium Header */}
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
          <TouchableOpacity style={styles.headerLeft} onPress={navigateToProfile}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={['#ffffff', '#f8f9ff']}
                style={styles.avatarGradient}
              >
                <Avatar
                  source={user?.avatar}
                  name={user?.name || 'User'}
                  size="medium"
                />
              </LinearGradient>
              <View style={styles.avatarShadow} />
            </View>
            
            <View style={styles.greetingContainer}>
              <Text style={styles.greeting}>
                {getGreeting()} 👋
              </Text>
              <Text style={styles.userName}>
                {'MUSHIO LEADER'}
              </Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingsButton} onPress={navigateToSettings}>
            <BlurView intensity={20} tint="light" style={styles.settingsBlur}>
              <Text style={styles.settingsIcon}>⚙️</Text>
            </BlurView>
          </TouchableOpacity>
        </Animated.View>

        {/* Carte d'Introduction BimApp */}
        <Animated.View
          style={[
            { opacity: fadeAnim },
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <BlurView intensity={25} tint="light" style={styles.introBlur}>
            <LinearGradient
              colors={['rgba(102, 126, 234, 0.3)', 'rgba(102, 126, 234, 0.15)']}
              style={styles.introCard}
            >
              <View style={styles.introHeader}>
                <View style={styles.logoContainer}>
                  <LinearGradient
                    colors={['#667eea', '#764ba2']}
                    style={styles.logoGradient}
                  >
                    <Text style={styles.logoText}>B</Text>
                  </LinearGradient>
                </View>
                <View style={styles.introTextContainer}>
                  <Text style={styles.introTitle}>Bienvenue sur BimApp</Text>
                  <Text style={styles.introSubtitle}>Votre plateforme eCoin révolutionnaire</Text>
                </View>
              </View>
              
              <Text style={styles.introDescription}>
                BimApp transforme votre expérience financière avec les eCoin. 
                Scannez, générez, échangez et gérez vos actifs numériques en toute sécurité.
              </Text>
              
              <TouchableOpacity 
                style={styles.videoButton}
                onPress={() => {
                  Alert.alert(
                    '🎥 Vidéo BimApp',
                    'Voulez-vous regarder la présentation de BimApp ?',
                    [
                      { text: 'Annuler', style: 'cancel' },
                      { 
                        text: 'Regarder', 
                        onPress: () => Linking.openURL('https://www.youtube.com/watch?v=sgq9lYTG6rQ')
                      }
                    ]
                  );
                }}
              >
                <LinearGradient
                  colors={['rgba(255, 59, 48, 0.8)', 'rgba(255, 59, 48, 0.6)']}
                  style={styles.videoGradient}
                >
                  <Text style={styles.playIcon}>▶️</Text>
                  <Text style={styles.videoText}>Regarder la présentation</Text>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </BlurView>
        </Animated.View>

        {/* Carte Premium Balance Améliorée */}
        <Animated.View
          style={[
            { opacity: fadeAnim },
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <BlurView intensity={30} tint="light" style={styles.balanceBlur}>
            <LinearGradient
              colors={['rgba(102, 126, 234, 0.8)', 'rgba(118, 75, 162, 0.8)']}
              style={styles.balanceCard}
            >
              <View style={styles.balanceHeader}>
                <View style={styles.balanceLabelContainer}>
                  <Text style={styles.balanceLabel}>💳 BimApp Portfolio</Text>
                  <View style={styles.balanceIndicator}>
                    <View style={styles.balanceIndicatorDot} />
                    <Text style={styles.balanceStatus}>Actif</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  onPress={() => setBalanceVisible(!balanceVisible)}
                  style={styles.balanceToggleButton}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
                    style={styles.toggleGradient}
                  >
                    <Text style={styles.balanceToggle}>
                      {balanceVisible ? '👁️' : '🙈'}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
              
              <View style={styles.balanceContent}>
                <View style={styles.balanceAmountContainer}>
                  <Text style={styles.balanceAmount}>
                    {balanceVisible ? formatBalance(balance) : '••••••'}
                  </Text>
                  <Text style={styles.balanceCurrency}>eCoin</Text>
                </View>
                
                <View style={styles.balanceStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>+12.5%</Text>
                    <Text style={styles.statLabel}>Ce mois</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>47</Text>
                    <Text style={styles.statLabel}>Transactions</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>★ 4.9</Text>
                    <Text style={styles.statLabel}>Score</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.balanceActions}>
                <TouchableOpacity 
                  onPress={navigateToQRScanner}
                  style={styles.actionButton}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                    style={styles.actionGradient}
                  >
                    <Text style={styles.actionIcon}>📱</Text>
                    <Text style={styles.actionText}>Scanner</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  onPress={navigateToQRGenerator}
                  style={styles.actionButton}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                    style={styles.actionGradient}
                  >
                    <Text style={styles.actionIcon}>🔗</Text>
                    <Text style={styles.actionText}>Générer</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  onPress={navigateToWallet}
                  style={styles.actionButton}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                    style={styles.actionGradient}
                  >
                    <Text style={styles.actionIcon}>💼</Text>
                    <Text style={styles.actionText}>Wallet</Text>
                  </LinearGradient>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  onPress={handleResetApp}
                  style={styles.actionButton}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
                    style={styles.actionGradient}
                  >
                    <Text style={styles.actionIcon}>🔄</Text>
                    <Text style={styles.actionText}>Reset</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </BlurView>
        </Animated.View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <GlassCard style={styles.quickAction}>
            <Text style={styles.quickActionIcon}>🏢</Text>
            <Text style={styles.quickActionTitle}>Réseau</Text>
            <Text style={styles.quickActionSubtitle}>Entreprises</Text>
            <Button
              title="Voir"
              onPress={navigateToNetwork}
              variant="glass"
              size="small"
              style={styles.quickActionButton}
            />
          </GlassCard>
          
          <GlassCard style={styles.quickAction}>
            <Text style={styles.quickActionIcon}>📂</Text>
            <Text style={styles.quickActionTitle}>Catégories</Text>
            <Text style={styles.quickActionSubtitle}>Explorer</Text>
            <Button
              title="Voir"
              onPress={navigateToCategories}
              variant="glass"
              size="small"
              style={styles.quickActionButton}
            />
          </GlassCard>
          
          <GlassCard style={styles.quickAction}>
            <Text style={styles.quickActionIcon}>🚪</Text>
            <Text style={styles.quickActionTitle}>Porte</Text>
            <Text style={styles.quickActionSubtitle}>Accès</Text>
            <Button
              title="Voir"
              onPress={navigateToPorte}
              variant="glass"
              size="small"
              style={styles.quickActionButton}
            />
          </GlassCard>
        </View>

        {/* Ads Banner */}
        {ads.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Publicités</Text>
            <BannerAd
              ads={ads}
              onAdPress={(ad) => {
                if (ad.productId) {
                  navigateToProduct(ad.productId);
                }
              }}
            />
          </View>
        )}

        {/* Graphiques de Performance */}
        <Animated.View
          style={[
            styles.section,
            { opacity: fadeAnim },
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <Text style={styles.sectionTitle}>Graphiques de Performance</Text>
          
          <BlurView intensity={20} tint="light" style={styles.chartBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.1)']}
              style={styles.chartCard}
            >
              <View style={styles.chartHeader}>
                <Text style={styles.chartTitle}>eCoin Performance</Text>
                <Text style={styles.chartPeriod}>7 jours</Text>
              </View>
              
              <View style={styles.chartContainer}>
                <View style={styles.chartLine}>
                  <View style={[styles.chartBar, { height: 40 }]} />
                  <View style={[styles.chartBar, { height: 60 }]} />
                  <View style={[styles.chartBar, { height: 45 }]} />
                  <View style={[styles.chartBar, { height: 80 }]} />
                  <View style={[styles.chartBar, { height: 70 }]} />
                  <View style={[styles.chartBar, { height: 90 }]} />
                  <View style={[styles.chartBar, { height: 85 }]} />
                </View>
                
                <View style={styles.chartStats}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Volume</Text>
                    <Text style={styles.statValue}>1.2M eCoin</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Variation</Text>
                    <Text style={styles.statValuePositive}>+15.3%</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Max 24h</Text>
                    <Text style={styles.statValue}>2.45 eCoin</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </BlurView>
        </Animated.View>

        {/* Portefeuilles Tendance */}
        <Animated.View
          style={[
            styles.section,
            { opacity: fadeAnim },
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Portefeuilles Tendance</Text>
            <TouchableOpacity onPress={navigateToNetwork}>
              <Text style={styles.seeAllText}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScroll}
          >
            {featuredCompanies?.map((company) => (
              <CompanyCard
                key={company.id}
                company={company}
                onPress={() => navigateToCompany(company.id)}
                style={styles.companyCard}
              />
            )) || []}
          </ScrollView>
        </Animated.View>

        {/* Mes Actifs Premium */}
        <Animated.View
          style={[
            styles.section,
            { opacity: fadeAnim },
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <Text style={styles.sectionTitle}>Mes Actifs</Text>
          
          <BlurView intensity={20} tint="light" style={styles.assetBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.1)']}
              style={styles.assetCard}
            >
              <View style={styles.assetRow}>
                <View style={styles.assetLeft}>
                  <View style={styles.assetIconContainer}>
                    <Text style={styles.assetIcon}>⚡</Text>
                  </View>
                  <View>
                    <Text style={styles.assetTitle}>Solde eCoin</Text>
                    <Text style={styles.assetSubtitle}>Compte Principal</Text>
                  </View>
                </View>
                <View style={styles.assetRight}>
                  <Text style={styles.assetAmount}>1,760 eCoin</Text>
                  <Text style={styles.assetChange}>+2.30%</Text>
                </View>
              </View>
            </LinearGradient>
          </BlurView>
          
          <BlurView intensity={20} tint="light" style={styles.assetBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.1)']}
              style={styles.assetCard}
            >
              <View style={styles.assetRow}>
                <View style={styles.assetLeft}>
                  <View style={styles.assetIconContainer}>
                    <Text style={styles.assetIcon}>🏆</Text>
                  </View>
                  <View>
                    <Text style={styles.assetTitle}>Fonds Mutuels</Text>
                    <Text style={styles.assetSubtitle}>BIM Index</Text>
                  </View>
                </View>
                <View style={styles.assetRight}>
                  <Text style={styles.assetAmount}>134,876 eCoin</Text>
                  <Text style={styles.assetChange}>+2.30%</Text>
                </View>
              </View>
            </LinearGradient>
          </BlurView>
          
          <BlurView intensity={20} tint="light" style={styles.assetBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.1)']}
              style={styles.assetCard}
            >
              <View style={styles.assetRow}>
                <View style={styles.assetLeft}>
                  <View style={styles.assetIconContainer}>
                    <Text style={styles.assetIcon}>💎</Text>
                  </View>
                  <View>
                    <Text style={styles.assetTitle}>Crypto</Text>
                    <Text style={styles.assetSubtitle}>4 Devises</Text>
                  </View>
                </View>
                <View style={styles.assetRight}>
                  <Text style={styles.assetAmount}>23,000 eCoin</Text>
                  <Text style={styles.assetChangeNegative}>-0.1</Text>
                </View>
              </View>
            </LinearGradient>
          </BlurView>
        </Animated.View>

        {/* Analyses */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Analyses</Text>
          
          <View style={styles.analyticsRow}>
            <GlassCard style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Transactions</Text>
              <Text style={styles.analyticsValue}>247</Text>
            </GlassCard>
            
            <GlassCard style={styles.analyticsCard}>
              <Text style={styles.analyticsTitle}>Revenus</Text>
              <Text style={styles.analyticsValue}>+12.5%</Text>
            </GlassCard>
          </View>
        </View>
      </ScrollView>
      </SafeAreaView>
    );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingBottom: 100,
  },
  
  // Background Elements
  backgroundCircle1: {
    position: 'absolute',
    top: -150,
    right: -150,
    width: 400,
    height: 400,
  },
  backgroundCircle2: {
    position: 'absolute',
    bottom: -200,
    left: -200,
    width: 500,
    height: 500,
  },
  circle: {
    flex: 1,
    borderRadius: 250,
  },
  

  
  // Header Styles
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  avatarContainer: {
    position: 'relative',
  },
  
  avatarGradient: {
    borderRadius: 30,
    padding: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  
  avatarShadow: {
    position: 'absolute',
    top: 3,
    left: 3,
    right: 3,
    bottom: 3,
    borderRadius: 27,
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
  },
  
  greetingContainer: {
    marginLeft: 15,
  },
  
  greeting: {
    fontSize: 14,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  
  userName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text.primary,
    letterSpacing: 1,
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  
  settingsButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  
  settingsBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  settingsIcon: {
    fontSize: 20,
  },
  
  // Balance Card Styles
  balanceBlur: {
    marginHorizontal: 20,
    marginBottom: 25,
    borderRadius: 25,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  
  balanceCard: {
    padding: 25,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  
  balanceLabelContainer: {
    flex: 1,
  },
  
  balanceIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  
  balanceIndicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ade80',
    marginRight: 6,
  },
  
  balanceStatus: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  
  balanceAmountContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: 20,
  },
  
  balanceCurrency: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 8,
  },
  
  balanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 15,
    paddingVertical: 12,
    marginBottom: 20,
  },
  
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  
  balanceToggleButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  
  balanceToggle: {
    fontSize: 16,
  },
  
  balanceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
  },
  
  notificationButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  
  notificationIcon: {
    fontSize: 16,
  },
  
  balanceContent: {
    alignItems: 'center',
    marginBottom: 25,
  },
  
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  
  balanceSymbol: {
    fontSize: 32,
    fontWeight: '300',
    color: Colors.text.primary,
    marginRight: 5,
  },
  
  balanceAmount: {
    fontSize: 42,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.95)',
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  
  balanceArrows: {
    flexDirection: 'row',
    marginLeft: 15,
  },
  
  arrowLeft: {
    fontSize: 24,
    color: Colors.text.tertiary,
    marginRight: 5,
  },
  
  arrowRight: {
    fontSize: 24,
    color: Colors.text.tertiary,
  },
  
  balanceSubInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 20,
  },
  
  balanceReturn: {
    fontSize: 14,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  
  balanceChange: {
    fontSize: 14,
    color: Colors.text.success,
    fontWeight: '600',
  },
  
  balanceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  actionButton: {
    flex: 1,
    marginHorizontal: 5,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  
  actionGradient: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'column',
  },
  
  actionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
  },
  
  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 25,
    gap: 15,
  },
  
  quickAction: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 12,
  },
  
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  
  quickActionSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 15,
  },
  
  quickActionButton: {
    minWidth: 80,
  },
  
  // Section Styles
  section: {
    marginBottom: 30,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text.primary,
    paddingHorizontal: 20,
    marginBottom: 15,
    letterSpacing: 0.5,
    textShadowColor: Colors.night.overlay,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  
  seeAllText: {
    fontSize: 14,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  
  horizontalScroll: {
    paddingHorizontal: 20,
  },
  
  companyCard: {
    width: width * 0.7,
    marginRight: 15,
  },
  
  // Asset Styles
  assetBlur: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 18,
    overflow: 'hidden',
  },
  
  assetCard: {
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  
  assetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  assetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  assetIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  
  assetIcon: {
    fontSize: 20,
  },
  
  assetTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  
  assetSubtitle: {
    fontSize: 14,
    color: Colors.text.tertiary,
  },
  
  assetRight: {
    alignItems: 'flex-end',
  },
  
  assetAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  
  assetChange: {
    fontSize: 14,
    color: Colors.text.success,
    fontWeight: '600',
  },
  
  assetChangeNegative: {
    fontSize: 14,
    color: Colors.text.danger,
    fontWeight: '600',
  },
  
  // Analytics Styles
  analyticsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 15,
  },
  
  analyticsCard: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  
  analyticsTitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 8,
    fontWeight: '500',
  },
  
  analyticsValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  
  // Chart Styles
  chartBlur: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  
  actionButtonText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    fontSize: 14,
  },
  
  actionButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  
  balanceGradient: {
    padding: 20,
    borderRadius: 20,
  },
  
  chartCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  
  chartPeriod: {
    fontSize: 14,
    color: Colors.text.secondary,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  
  chartContainer: {
    marginTop: 10,
  },
  
  chartLine: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 100,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  
  chartBar: {
    width: 25,
    backgroundColor: 'rgba(102, 126, 234, 0.8)',
    borderRadius: 12,
    marginHorizontal: 2,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  chartStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statLabel: {
    fontSize: 12,
    color: Colors.text.secondary,
    marginBottom: 4,
  },
  
  statValue: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.primary,
  },
  
  statValuePositive: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4ade80',
  },
  
  // Styles pour la carte d'introduction
  introBlur: {
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    overflow: 'hidden',
  },
  
  introCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  introHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  
  logoContainer: {
    marginRight: 15,
  },
  
  logoGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  
  introTextContainer: {
    flex: 1,
  },
  
  introTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 2,
  },
  
  introSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  
  introDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
    marginBottom: 15,
  },
  
  videoButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  
  videoGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  
  playIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  
  videoText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  
  // Styles pour les éléments manquants
  coinContainer: {
    marginRight: 10,
  },
  
  coinGradient: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  coinSymbol: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  
  toggleGradient: {
    padding: 8,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  actionIcon: {
    fontSize: 16,
    marginBottom: 4,
  },
});