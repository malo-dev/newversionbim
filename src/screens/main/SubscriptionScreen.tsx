import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import {
  GlassCard,
  Button,
  Modal,
  ConfirmModal,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth, useWallet } from '../../hooks';
import { RootStackParamList } from '../../types';
import { dataService } from '../../services/dataService';

type SubscriptionScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Subscription'>;

interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  duration: 'monthly' | 'yearly';
  features: string[];
  popular?: boolean;
  savings?: string;
}

interface UserSubscription {
  planId: string;
  planName: string;
  status: 'active' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
}

export const SubscriptionScreen: React.FC = () => {
  const navigation = useNavigation<SubscriptionScreenNavigationProp>();
  const { user } = useAuth();
  const { makePayment } = useWallet();
  
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    loadSubscriptionData();
  }, []);

  const loadSubscriptionData = async () => {
    try {
      setLoading(true);
      
      // Mock data - in a real app, this would come from your API
      const mockPlans: SubscriptionPlan[] = [
        {
          id: 'basic_monthly',
          name: 'Basic',
          price: 9.99,
          duration: 'monthly',
          features: [
            'Transactions illimitées',
            'Support client standard',
            'Historique 6 mois',
            'QR codes basiques',
          ],
        },
        {
          id: 'premium_monthly',
          name: 'Premium',
          price: 19.99,
          duration: 'monthly',
          features: [
            'Toutes les fonctionnalités Basic',
            'Support client prioritaire',
            'Historique illimité',
            'QR codes avancés',
            'Analytics détaillées',
            'Cashback 2%',
          ],
          popular: true,
        },
        {
          id: 'premium_yearly',
          name: 'Premium Annuel',
          price: 199.99,
          duration: 'yearly',
          features: [
            'Toutes les fonctionnalités Premium',
            'Support client VIP',
            'Cashback 5%',
            'Accès anticipé aux nouvelles fonctionnalités',
          ],
          savings: 'Économisez 17%',
        },
      ];
      
      const mockSubscription: UserSubscription = {
        planId: 'premium_monthly',
        planName: 'Premium',
        status: 'active',
        startDate: '2024-01-01',
        endDate: '2024-02-01',
        autoRenew: true,
      };
      
      setPlans(mockPlans);
      setCurrentSubscription(mockSubscription);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données d\'abonnement');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setShowUpgradeModal(true);
  };

  const confirmUpgrade = async () => {
    if (!selectedPlan) return;

    try {
      await makePayment({
        amount: selectedPlan.price,
        recipientId: 'bim_subscription',
        description: `Abonnement ${selectedPlan.name}`,
        type: 'subscription',
      });
      
      // Update subscription
      const newSubscription: UserSubscription = {
        planId: selectedPlan.id,
        planName: selectedPlan.name,
        status: 'active',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + (selectedPlan.duration === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        autoRenew: true,
      };
      
      setCurrentSubscription(newSubscription);
      setShowUpgradeModal(false);
      setSelectedPlan(null);
      
      Alert.alert('Succès', 'Abonnement mis à jour avec succès!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const handleCancelSubscription = async () => {
    try {
      if (currentSubscription) {
        setCurrentSubscription({
          ...currentSubscription,
          autoRenew: false,
        });
      }
      
      setShowCancelModal(false);
      Alert.alert('Succès', 'Abonnement annulé. Il restera actif jusqu\'à la fin de la période.');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const renderCurrentSubscription = () => {
    if (!currentSubscription) {
      return (
        <GlassCard style={styles.currentCard}>
          <Text style={styles.currentTitle}>Aucun abonnement actif</Text>
          <Text style={styles.currentSubtitle}>
            Choisissez un plan pour débloquer toutes les fonctionnalités Premium
          </Text>
        </GlassCard>
      );
    }

    const isActive = currentSubscription.status === 'active';
    const statusColor = isActive ? Colors.success.main : Colors.error.main;
    const statusText = isActive ? 'Actif' : 'Expiré';

    return (
      <GlassCard style={styles.currentCard}>
        <View style={styles.currentHeader}>
          <View>
            <Text style={styles.currentTitle}>{currentSubscription.planName}</Text>
            <View style={styles.statusContainer}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
            </View>
          </View>
          
          <Text style={styles.currentIcon}>💎</Text>
        </View>
        
        <View style={styles.currentDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Date de fin:</Text>
            <Text style={styles.detailValue}>{currentSubscription.endDate}</Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Renouvellement auto:</Text>
            <Text style={styles.detailValue}>
              {currentSubscription.autoRenew ? 'Activé' : 'Désactivé'}
            </Text>
          </View>
        </View>
        
        {isActive && currentSubscription.autoRenew && (
          <Button
            title="Annuler l'abonnement"
            onPress={() => setShowCancelModal(true)}
            variant="outline"
            style={styles.cancelButton}
          />
        )}
      </GlassCard>
    );
  };

  const renderPlanCard = (plan: SubscriptionPlan) => {
    const isCurrentPlan = currentSubscription?.planId === plan.id;
    
    return (
      <GlassCard
        key={plan.id}
        style={[
          styles.planCard,
          plan.popular && styles.popularPlan,
          isCurrentPlan && styles.currentPlan,
        ]}
      >
        {plan.popular && (
          <View style={styles.popularBadge}>
            <Text style={styles.popularText}>POPULAIRE</Text>
          </View>
        )}
        
        {plan.savings && (
          <View style={styles.savingsBadge}>
            <Text style={styles.savingsText}>{plan.savings}</Text>
          </View>
        )}
        
        <View style={styles.planHeader}>
          <Text style={styles.planName}>{plan.name}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>{plan.price} BIM</Text>
            <Text style={styles.duration}>/{plan.duration === 'monthly' ? 'mois' : 'an'}</Text>
          </View>
        </View>
        
        <View style={styles.featuresContainer}>
          {plan.features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <Text style={styles.featureIcon}>✓</Text>
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>
        
        <Button
          title={isCurrentPlan ? 'Plan actuel' : 'Choisir ce plan'}
          onPress={() => !isCurrentPlan && handleUpgrade(plan)}
          gradient={isCurrentPlan ? undefined : Colors.gradients.primary}
          variant={isCurrentPlan ? 'outline' : 'primary'}
          disabled={isCurrentPlan}
          style={styles.planButton}
        />
      </GlassCard>
    );
  };

  const renderUpgradeModal = () => {
    if (!selectedPlan) return null;

    return (
      <Modal
        visible={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title="Confirmer l'abonnement"
      >
        <View style={styles.modalContent}>
          <View style={styles.upgradeInfo}>
            <Text style={styles.upgradeTitle}>{selectedPlan.name}</Text>
            <Text style={styles.upgradePrice}>
              {selectedPlan.price} BIM/{selectedPlan.duration === 'monthly' ? 'mois' : 'an'}
            </Text>
          </View>
          
          <View style={styles.upgradeFeatures}>
            <Text style={styles.upgradeFeaturesTitle}>Fonctionnalités incluses:</Text>
            {selectedPlan.features.map((feature, index) => (
              <View key={index} style={styles.upgradeFeature}>
                <Text style={styles.upgradeFeatureIcon}>✓</Text>
                <Text style={styles.upgradeFeatureText}>{feature}</Text>
              </View>
            ))}
          </View>
          
          <View style={styles.modalActions}>
            <Button
              title="Annuler"
              onPress={() => setShowUpgradeModal(false)}
              variant="outline"
              style={styles.modalAction}
            />
            <Button
              title="Confirmer"
              onPress={confirmUpgrade}
              gradient={Colors.gradients.primary}
              style={styles.modalAction}
            />
          </View>
        </View>
      </Modal>
    );
  };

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
      
      {/* Header avec bouton retour */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Abonnement</Text>
        <View style={styles.headerSpacer} />
      </View>
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderCurrentSubscription()}
        
        <View style={styles.plansSection}>
          <Text style={styles.sectionTitle}>Plans disponibles</Text>
          {plans.map(renderPlanCard)}
        </View>
      </ScrollView>
      
      {renderUpgradeModal()}
      
      <ConfirmModal
        visible={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelSubscription}
        title="Annuler l'abonnement"
        message="Êtes-vous sûr de vouloir annuler votre abonnement ? Il restera actif jusqu'à la fin de la période."
        confirmText="Annuler l'abonnement"
        cancelText="Garder l'abonnement"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  backIcon: {
    fontSize: 20,
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.bold,
  },
  
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
  },
  
  headerSpacer: {
    width: 40,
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
  
  currentCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
  },
  
  currentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  currentTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  currentSubtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.xs,
  },
  
  statusText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  
  currentIcon: {
    fontSize: 32,
  },
  
  currentDetails: {
    marginBottom: Spacing.lg,
  },
  
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  detailLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
  },
  
  detailValue: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  cancelButton: {
    marginTop: Spacing.md,
  },
  
  plansSection: {
    paddingHorizontal: Spacing.lg,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  
  planCard: {
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  
  popularPlan: {
    borderWidth: 2,
    borderColor: Colors.primary.main,
  },
  
  currentPlan: {
    borderWidth: 2,
    borderColor: Colors.success.main,
  },
  
  popularBadge: {
    position: 'absolute',
    top: -10,
    left: '50%',
    transform: [{ translateX: -40 }],
    backgroundColor: Colors.primary.main,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  
  popularText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
  },
  
  savingsBadge: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    backgroundColor: Colors.success.main,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 8,
  },
  
  savingsText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
  },
  
  planHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  planName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  
  price: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary.main,
  },
  
  duration: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    marginLeft: Spacing.xs,
  },
  
  featuresContainer: {
    marginBottom: Spacing.xl,
  },
  
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  
  featureIcon: {
    fontSize: Typography.fontSize.md,
    color: Colors.success.main,
    marginRight: Spacing.sm,
    fontWeight: Typography.fontWeight.bold,
  },
  
  featureText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    flex: 1,
  },
  
  planButton: {
    width: '100%',
  },
  
  modalContent: {
    padding: Spacing.lg,
  },
  
  upgradeInfo: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  upgradeTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  
  upgradePrice: {
    fontSize: Typography.fontSize.lg,
    color: Colors.primary.main,
    fontWeight: Typography.fontWeight.bold,
  },
  
  upgradeFeatures: {
    marginBottom: Spacing.xl,
  },
  
  upgradeFeaturesTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  
  upgradeFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  
  upgradeFeatureIcon: {
    fontSize: Typography.fontSize.sm,
    color: Colors.success.main,
    marginRight: Spacing.sm,
    fontWeight: Typography.fontWeight.bold,
  },
  
  upgradeFeatureText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    flex: 1,
  },
  
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  modalAction: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
});