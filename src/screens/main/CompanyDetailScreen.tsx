import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import {
  GlassCard,
  Button,
  Avatar,
  ProductCard,
  Modal,
  Input,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth, useWallet } from '../../hooks';
import { RootStackParamList, Company, Product } from '../../types';
import { dataService } from '../../services/dataService';

type CompanyDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CompanyDetail'>;
type CompanyDetailScreenRouteProp = RouteProp<RootStackParamList, 'CompanyDetail'>;

const { width } = Dimensions.get('window');

export const CompanyDetailScreen: React.FC = () => {
  const navigation = useNavigation<CompanyDetailScreenNavigationProp>();
  const route = useRoute<CompanyDetailScreenRouteProp>();
  const { user } = useAuth();
  const { makePayment } = useWallet();
  
  const [company, setCompany] = useState<Company | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDescription, setPaymentDescription] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'products' | 'reviews'>('info');

  useEffect(() => {
    loadCompanyData();
  }, [route.params.companyId]);

  const loadCompanyData = async () => {
    try {
      setLoading(true);
      const [companyData, productsData] = await Promise.all([
        dataService.getCompanyById(route.params.companyId),
        dataService.getProductsByCompany(route.params.companyId),
      ]);
      
      setCompany(companyData);
      setProducts(productsData);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données de l\'entreprise');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!company || !paymentAmount) {
      Alert.alert('Erreur', 'Veuillez saisir un montant');
      return;
    }

    try {
      await makePayment({
        amount: parseFloat(paymentAmount),
        recipientId: company.id,
        description: paymentDescription || `Paiement à ${company.name}`,
        type: 'payment',
      });
      
      setShowPaymentModal(false);
      setPaymentAmount('');
      setPaymentDescription('');
      Alert.alert('Succès', 'Paiement effectué avec succès');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const handleProductPress = (product: Product) => {
    navigation.navigate('ProductDetail', { productId: product.id });
  };

  const renderHeader = () => {
    if (!company) return null;

    return (
      <GlassCard style={styles.headerCard}>
        <View style={styles.headerContent}>
          <Avatar
            source={company.logo}
            name={company.name}
            size="xlarge"
            style={styles.companyLogo}
          />
          
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>{company.name}</Text>
            <Text style={styles.companyCategory}>{company.category}</Text>
            <Text style={styles.companyLocation}>📍 {company.location}</Text>
            
            <View style={styles.ratingContainer}>
              <Text style={styles.ratingText}>⭐ {company.rating}</Text>
              <Text style={styles.reviewsText}>({company.reviewsCount} avis)</Text>
            </View>
          </View>
        </View>
        
        <Text style={styles.companyDescription}>{company.description}</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{company.productsCount}</Text>
            <Text style={styles.statLabel}>Produits</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{company.employeesCount}</Text>
            <Text style={styles.statLabel}>Employés</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{company.foundedYear}</Text>
            <Text style={styles.statLabel}>Fondée</Text>
          </View>
        </View>
        
        <View style={styles.actionButtons}>
          <Button
            title="Contacter"
            onPress={() => setShowContactModal(true)}
            variant="outline"
            style={styles.actionButton}
          />
          <Button
            title="Payer"
            onPress={() => setShowPaymentModal(true)}
            gradient={Colors.gradients.primary}
            style={styles.actionButton}
          />
        </View>
      </GlassCard>
    );
  };

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'info' && styles.activeTab]}
        onPress={() => setActiveTab('info')}
      >
        <Text style={[styles.tabText, activeTab === 'info' && styles.activeTabText]}>
          Informations
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'products' && styles.activeTab]}
        onPress={() => setActiveTab('products')}
      >
        <Text style={[styles.tabText, activeTab === 'products' && styles.activeTabText]}>
          Produits ({products.length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'reviews' && styles.activeTab]}
        onPress={() => setActiveTab('reviews')}
      >
        <Text style={[styles.tabText, activeTab === 'reviews' && styles.activeTabText]}>
          Avis
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderInfoTab = () => {
    if (!company) return null;

    return (
      <GlassCard style={styles.contentCard}>
        <Text style={styles.sectionTitle}>Informations de contact</Text>
        
        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>📧</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Email</Text>
            <Text style={styles.contactValue}>{company.email}</Text>
          </View>
        </View>
        
        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>📞</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Téléphone</Text>
            <Text style={styles.contactValue}>{company.phone}</Text>
          </View>
        </View>
        
        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>🌐</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Site web</Text>
            <Text style={styles.contactValue}>{company.website}</Text>
          </View>
        </View>
        
        <View style={styles.contactItem}>
          <Text style={styles.contactIcon}>🕒</Text>
          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>Horaires</Text>
            <Text style={styles.contactValue}>Lun-Ven: 9h-18h</Text>
          </View>
        </View>
        
        <Text style={styles.sectionTitle}>Services</Text>
        
        <View style={styles.servicesContainer}>
          {company.services?.map((service, index) => (
            <View key={index} style={styles.serviceTag}>
              <Text style={styles.serviceText}>{service}</Text>
            </View>
          ))}
        </View>
      </GlassCard>
    );
  };

  const renderProductsTab = () => (
    <View style={styles.productsContainer}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onPress={() => handleProductPress(product)}
          style={styles.productCard}
        />
      ))}
    </View>
  );

  const renderReviewsTab = () => (
    <GlassCard style={styles.contentCard}>
      <Text style={styles.sectionTitle}>Avis clients</Text>
      
      <View style={styles.reviewItem}>
        <View style={styles.reviewHeader}>
          <Avatar name="Jean Dupont" size="small" />
          <View style={styles.reviewInfo}>
            <Text style={styles.reviewerName}>Jean Dupont</Text>
            <Text style={styles.reviewDate}>Il y a 2 jours</Text>
          </View>
          <Text style={styles.reviewRating}>⭐⭐⭐⭐⭐</Text>
        </View>
        <Text style={styles.reviewText}>
          Excellent service client et produits de qualité. Je recommande vivement !
        </Text>
      </View>
      
      <View style={styles.reviewItem}>
        <View style={styles.reviewHeader}>
          <Avatar name="Marie Martin" size="small" />
          <View style={styles.reviewInfo}>
            <Text style={styles.reviewerName}>Marie Martin</Text>
            <Text style={styles.reviewDate}>Il y a 1 semaine</Text>
          </View>
          <Text style={styles.reviewRating}>⭐⭐⭐⭐</Text>
        </View>
        <Text style={styles.reviewText}>
          Très satisfaite de mon achat. Livraison rapide et produit conforme.
        </Text>
      </View>
      
      <Button
        title="Voir tous les avis"
        variant="outline"
        style={styles.viewAllButton}
      />
    </GlassCard>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'info':
        return renderInfoTab();
      case 'products':
        return renderProductsTab();
      case 'reviews':
        return renderReviewsTab();
      default:
        return renderInfoTab();
    }
  };

  const renderContactModal = () => (
    <Modal
      visible={showContactModal}
      onClose={() => setShowContactModal(false)}
      title="Contacter l'entreprise"
    >
      <View style={styles.modalContent}>
        <TouchableOpacity style={styles.contactOption}>
          <Text style={styles.contactOptionIcon}>📧</Text>
          <View style={styles.contactOptionInfo}>
            <Text style={styles.contactOptionTitle}>Email</Text>
            <Text style={styles.contactOptionSubtitle}>Envoyer un email</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.contactOption}>
          <Text style={styles.contactOptionIcon}>📞</Text>
          <View style={styles.contactOptionInfo}>
            <Text style={styles.contactOptionTitle}>Téléphone</Text>
            <Text style={styles.contactOptionSubtitle}>Appeler maintenant</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.contactOption}>
          <Text style={styles.contactOptionIcon}>💬</Text>
          <View style={styles.contactOptionInfo}>
            <Text style={styles.contactOptionTitle}>Chat</Text>
            <Text style={styles.contactOptionSubtitle}>Discussion en ligne</Text>
          </View>
        </TouchableOpacity>
      </View>
    </Modal>
  );

  const renderPaymentModal = () => (
    <Modal
      visible={showPaymentModal}
      onClose={() => setShowPaymentModal(false)}
      title="Effectuer un paiement"
    >
      <View style={styles.modalContent}>
        <Input
          label="Montant (BIM)"
          value={paymentAmount}
          onChangeText={setPaymentAmount}
          keyboardType="numeric"
          placeholder="0.00"
          variant="glass"
        />
        
        <Input
          label="Description (optionnel)"
          value={paymentDescription}
          onChangeText={setPaymentDescription}
          placeholder="Description du paiement"
          variant="glass"
          multiline
        />
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowPaymentModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title="Payer"
            onPress={handlePayment}
            gradient={Colors.gradients.primary}
            style={styles.modalAction}
          />
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={Colors.gradients.primary}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={Colors.gradients.primary}
        style={StyleSheet.absoluteFillObject}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderHeader()}
        {renderTabs()}
        {renderContent()}
      </ScrollView>
      
      {renderContactModal()}
      {renderPaymentModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  loadingText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.inverse,
  },
  
  headerCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
  },
  
  headerContent: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  
  companyLogo: {
    marginRight: Spacing.lg,
  },
  
  companyInfo: {
    flex: 1,
  },
  
  companyName: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  companyCategory: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary.main,
    marginBottom: Spacing.xs,
  },
  
  companyLocation: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.sm,
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  ratingText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    marginRight: Spacing.xs,
  },
  
  reviewsText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  companyDescription: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: Spacing.lg,
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  statLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  actionButton: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: Spacing.xs,
  },
  
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  
  activeTab: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  tabText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  activeTabText: {
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.semibold,
  },
  
  contentCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
  },
  
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  contactIcon: {
    fontSize: 20,
    marginRight: Spacing.md,
  },
  
  contactInfo: {
    flex: 1,
  },
  
  contactLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  
  contactValue: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.md,
  },
  
  serviceTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 16,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  
  serviceText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
  },
  
  productsContainer: {
    paddingHorizontal: Spacing.lg,
  },
  
  productCard: {
    marginBottom: Spacing.md,
  },
  
  reviewItem: {
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  
  reviewInfo: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  
  reviewerName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
  },
  
  reviewDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  reviewRating: {
    fontSize: Typography.fontSize.sm,
  },
  
  reviewText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  
  viewAllButton: {
    marginTop: Spacing.lg,
  },
  
  modalContent: {
    padding: Spacing.lg,
  },
  
  contactOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  contactOptionIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  contactOptionInfo: {
    flex: 1,
  },
  
  contactOptionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  contactOptionSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xl,
  },
  
  modalAction: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
});