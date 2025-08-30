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
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import {
  GlassCard,
  Button,
  Avatar,
  Modal,
  Input,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth, useWallet } from '../../hooks';
import { RootStackParamList, Product, Company } from '../../types';
import { dataService } from '../../services/dataService';

type ProductDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ProductDetail'>;
type ProductDetailScreenRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;

const { width } = Dimensions.get('window');

export const ProductDetailScreen: React.FC = () => {
  const navigation = useNavigation<ProductDetailScreenNavigationProp>();
  const route = useRoute<ProductDetailScreenRouteProp>();
  const { user } = useAuth();
  const { makePayment } = useWallet();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [quantity, setQuantity] = useState('1');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');

  useEffect(() => {
    loadProductData();
  }, [route.params.productId]);

  const loadProductData = async () => {
    try {
      setLoading(true);
      const productData = await dataService.getProductById(route.params.productId);
      setProduct(productData);
      
      if (productData.companyId) {
        const companyData = await dataService.getCompanyById(productData.companyId);
        setCompany(companyData);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données du produit');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!product || !quantity) {
      Alert.alert('Erreur', 'Veuillez saisir une quantité');
      return;
    }

    const totalAmount = product.price * parseInt(quantity);

    try {
      await makePayment({
        amount: totalAmount,
        recipientId: product.companyId,
        description: `Achat: ${product.name} (x${quantity})`,
        type: 'payment',
      });
      
      setShowPurchaseModal(false);
      setQuantity('1');
      Alert.alert('Succès', 'Achat effectué avec succès');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const handleCompanyPress = () => {
    if (company) {
      navigation.navigate('CompanyDetail', { companyId: company.id });
    }
  };

  const renderImageGallery = () => {
    if (!product?.images || product.images.length === 0) {
      return (
        <View style={styles.placeholderImage}>
          <Text style={styles.placeholderText}>📷</Text>
        </View>
      );
    }

    return (
      <View style={styles.imageGallery}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            setSelectedImageIndex(index);
          }}
        >
          {product.images.map((image, index) => (
            <Image
              key={index}
              source={{ uri: image }}
              style={styles.productImage}
              resizeMode="cover"
            />
          ))}
        </ScrollView>
        
        <View style={styles.imageIndicators}>
          {product.images.map((_, index) => (
            <View
              key={index}
              style={[
                styles.indicator,
                selectedImageIndex === index && styles.activeIndicator,
              ]}
            />
          ))}
        </View>
      </View>
    );
  };

  const renderProductInfo = () => {
    if (!product) return null;

    return (
      <GlassCard style={styles.infoCard}>
        <View style={styles.productHeader}>
          <View style={styles.productTitleContainer}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productCategory}>{product.category}</Text>
          </View>
          
          <View style={styles.priceContainer}>
            <Text style={styles.price}>{product.price} BIM</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>{product.originalPrice} BIM</Text>
            )}
          </View>
        </View>
        
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingText}>⭐ {product.rating}</Text>
          <Text style={styles.reviewsText}>({product.reviewsCount} avis)</Text>
          <View style={styles.stockContainer}>
            <Text style={styles.stockText}>
              {product.inStock ? '✅ En stock' : '❌ Rupture'}
            </Text>
          </View>
        </View>
        
        {company && (
          <TouchableOpacity style={styles.companyInfo} onPress={handleCompanyPress}>
            <Avatar
              source={company.logo}
              name={company.name}
              size="small"
            />
            <View style={styles.companyDetails}>
              <Text style={styles.companyName}>Vendu par {company.name}</Text>
              <Text style={styles.companyRating}>⭐ {company.rating}</Text>
            </View>
            <Text style={styles.companyArrow}>→</Text>
          </TouchableOpacity>
        )}
        
        <View style={styles.actionButtons}>
          <Button
            title="Ajouter au panier"
            variant="outline"
            style={styles.actionButton}
            disabled={!product.inStock}
          />
          <Button
            title="Acheter maintenant"
            onPress={() => setShowPurchaseModal(true)}
            gradient={Colors.gradients.primary}
            style={styles.actionButton}
            disabled={!product.inStock}
          />
        </View>
      </GlassCard>
    );
  };

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'description' && styles.activeTab]}
        onPress={() => setActiveTab('description')}
      >
        <Text style={[styles.tabText, activeTab === 'description' && styles.activeTabText]}>
          Description
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'specs' && styles.activeTab]}
        onPress={() => setActiveTab('specs')}
      >
        <Text style={[styles.tabText, activeTab === 'specs' && styles.activeTabText]}>
          Caractéristiques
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

  const renderDescriptionTab = () => {
    if (!product) return null;

    return (
      <GlassCard style={styles.contentCard}>
        <Text style={styles.sectionTitle}>Description du produit</Text>
        <Text style={styles.descriptionText}>{product.description}</Text>
        
        {product.features && product.features.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Caractéristiques principales</Text>
            {product.features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Text style={styles.featureBullet}>•</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </>
        )}
      </GlassCard>
    );
  };

  const renderSpecsTab = () => {
    if (!product?.specifications) return null;

    return (
      <GlassCard style={styles.contentCard}>
        <Text style={styles.sectionTitle}>Spécifications techniques</Text>
        
        {Object.entries(product.specifications).map(([key, value]) => (
          <View key={key} style={styles.specItem}>
            <Text style={styles.specKey}>{key}</Text>
            <Text style={styles.specValue}>{value}</Text>
          </View>
        ))}
      </GlassCard>
    );
  };

  const renderReviewsTab = () => (
    <GlassCard style={styles.contentCard}>
      <Text style={styles.sectionTitle}>Avis clients</Text>
      
      <View style={styles.reviewSummary}>
        <View style={styles.ratingOverview}>
          <Text style={styles.overallRating}>{product?.rating || 0}</Text>
          <Text style={styles.ratingStars}>⭐⭐⭐⭐⭐</Text>
          <Text style={styles.totalReviews}>{product?.reviewsCount || 0} avis</Text>
        </View>
      </View>
      
      <View style={styles.reviewItem}>
        <View style={styles.reviewHeader}>
          <Avatar name="Sophie Dubois" size="small" />
          <View style={styles.reviewInfo}>
            <Text style={styles.reviewerName}>Sophie Dubois</Text>
            <Text style={styles.reviewDate}>Il y a 3 jours</Text>
          </View>
          <Text style={styles.reviewRating}>⭐⭐⭐⭐⭐</Text>
        </View>
        <Text style={styles.reviewText}>
          Produit conforme à la description. Très bonne qualité et livraison rapide.
        </Text>
      </View>
      
      <View style={styles.reviewItem}>
        <View style={styles.reviewHeader}>
          <Avatar name="Pierre Martin" size="small" />
          <View style={styles.reviewInfo}>
            <Text style={styles.reviewerName}>Pierre Martin</Text>
            <Text style={styles.reviewDate}>Il y a 1 semaine</Text>
          </View>
          <Text style={styles.reviewRating}>⭐⭐⭐⭐</Text>
        </View>
        <Text style={styles.reviewText}>
          Bon rapport qualité-prix. Je recommande ce produit.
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
      case 'description':
        return renderDescriptionTab();
      case 'specs':
        return renderSpecsTab();
      case 'reviews':
        return renderReviewsTab();
      default:
        return renderDescriptionTab();
    }
  };

  const renderPurchaseModal = () => (
    <Modal
      visible={showPurchaseModal}
      onClose={() => setShowPurchaseModal(false)}
      title="Finaliser l'achat"
    >
      <View style={styles.modalContent}>
        <View style={styles.purchaseItem}>
          <Text style={styles.purchaseItemName}>{product?.name}</Text>
          <Text style={styles.purchaseItemPrice}>{product?.price} BIM</Text>
        </View>
        
        <Input
          label="Quantité"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="numeric"
          variant="glass"
        />
        
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalAmount}>
            {product ? (product.price * parseInt(quantity || '1')).toFixed(2) : '0.00'} BIM
          </Text>
        </View>
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowPurchaseModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title="Confirmer l'achat"
            onPress={handlePurchase}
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
        {renderImageGallery()}
        {renderProductInfo()}
        {renderTabs()}
        {renderContent()}
      </ScrollView>
      
      {renderPurchaseModal()}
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
  
  imageGallery: {
    height: 300,
    position: 'relative',
  },
  
  productImage: {
    width: width,
    height: 300,
  },
  
  placeholderImage: {
    width: width,
    height: 300,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  placeholderText: {
    fontSize: 48,
    opacity: 0.5,
  },
  
  imageIndicators: {
    position: 'absolute',
    bottom: Spacing.lg,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: Spacing.xs,
  },
  
  activeIndicator: {
    backgroundColor: Colors.primary.main,
  },
  
  infoCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
  },
  
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  
  productTitleContainer: {
    flex: 1,
    marginRight: Spacing.md,
  },
  
  productName: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  productCategory: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary.main,
  },
  
  priceContainer: {
    alignItems: 'flex-end',
  },
  
  price: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary.main,
  },
  
  originalPrice: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  ratingText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    marginRight: Spacing.xs,
  },
  
  reviewsText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginRight: Spacing.md,
  },
  
  stockContainer: {
    marginLeft: 'auto',
  },
  
  stockText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  
  companyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    marginBottom: Spacing.lg,
  },
  
  companyDetails: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  
  companyName: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  companyRating: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  companyArrow: {
    fontSize: Typography.fontSize.lg,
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
  
  descriptionText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  
  featureBullet: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary.main,
    marginRight: Spacing.sm,
    marginTop: 2,
  },
  
  featureText: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  
  specItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  specKey: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    flex: 1,
  },
  
  specValue: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
    textAlign: 'right',
    flex: 1,
  },
  
  reviewSummary: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: Spacing.lg,
  },
  
  ratingOverview: {
    alignItems: 'center',
  },
  
  overallRating: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
  },
  
  ratingStars: {
    fontSize: Typography.fontSize.lg,
    marginVertical: Spacing.xs,
  },
  
  totalReviews: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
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
  
  purchaseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: Spacing.lg,
  },
  
  purchaseItemName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    flex: 1,
  },
  
  purchaseItemPrice: {
    fontSize: Typography.fontSize.md,
    color: Colors.primary.main,
    fontWeight: Typography.fontWeight.bold,
  },
  
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    marginTop: Spacing.lg,
  },
  
  totalLabel: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
  },
  
  totalAmount: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary.main,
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