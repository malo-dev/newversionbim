import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import {
  GlassCard,
  Button,
  Avatar,
  Modal,
  Input,
  VectorIcon,
} from '../../components';

import { Colors, Typography, Spacing } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { useWallet } from '../../hooks/useWallet';
import { RootStackParamList } from '../../types';

type PaymentsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Payments'>;

const { width } = Dimensions.get('window');

export const PaymentsScreen: React.FC = () => {
  const navigation = useNavigation<PaymentsScreenNavigationProp>();
  const { user } = useAuth();
  const { balance, transactions } = useWallet();
  
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentRecipient, setPaymentRecipient] = useState('');
  const [transferInstructions, setTransferInstructions] = useState('');
  const [activePaymentMethod, setActivePaymentMethod] = useState<'qr' | 'transfer'>('qr');

  const handleQRPayment = () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }
    
    if (parseFloat(paymentAmount) > balance) {
      Alert.alert('Erreur', 'Solde insuffisant');
      return;
    }
    
    // Navigate to QR generator with payment data
    navigation.navigate('QRGenerator', {
      type: 'payment',
      amount: parseFloat(paymentAmount),
      recipient: paymentRecipient,
    });
    
    setShowPaymentModal(false);
    setPaymentAmount('');
    setPaymentRecipient('');
  };

  const handleTransferPayment = () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }
    
    if (parseFloat(paymentAmount) > balance) {
      Alert.alert('Erreur', 'Solde insuffisant');
      return;
    }
    
    // Show transfer instructions
    setTransferInstructions(
      `Pour effectuer ce paiement de ${paymentAmount} BIM:\n\n` +
      `1. Ouvrez votre application bancaire\n` +
      `2. Effectuez un virement vers le compte BIM\n` +
      `3. Utilisez la référence: PAY-${Date.now()}\n` +
      `4. Le montant sera débité automatiquement après confirmation`
    );
    
    setShowTransferModal(true);
    setShowPaymentModal(false);
  };

  const handleScanQR = () => {
    navigation.navigate('QRScanner');
  };

  const handleGenerateQR = () => {
    navigation.navigate('QRGenerator', {
      type: 'receive',
      amount: 0,
    });
  };

  const recentPayments = transactions
    .filter(t => t.type === 'payment')
    .slice(0, 5);

  const renderPaymentModal = () => (
    <Modal
      visible={showPaymentModal}
      onClose={() => setShowPaymentModal(false)}
      title="Effectuer un paiement"
    >
      <View style={styles.modalContent}>
        <Text style={styles.modalLabel}>Méthode de paiement</Text>
        <View style={styles.methodButtons}>
          <TouchableOpacity
            style={[
              styles.methodButton,
              activePaymentMethod === 'qr' && styles.methodButtonActive,
            ]}
            onPress={() => setActivePaymentMethod('qr')}
          >
            <Text style={styles.methodButtonText}>📱 QR Code</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.methodButton,
              activePaymentMethod === 'transfer' && styles.methodButtonActive,
            ]}
            onPress={() => setActivePaymentMethod('transfer')}
          >
            <Text style={styles.methodButtonText}>🏦 Virement</Text>
          </TouchableOpacity>
        </View>
        
        <Input
          label="Destinataire (optionnel)"
          placeholder="Nom ou description"
          value={paymentRecipient}
          onChangeText={setPaymentRecipient}
          variant="glass"
        />
        
        <Input
          label="Montant (BIM)"
          placeholder="Entrez le montant"
          value={paymentAmount}
          onChangeText={setPaymentAmount}
          keyboardType="numeric"
          variant="glass"
        />
        
        <View style={styles.balanceInfo}>
          <Text style={styles.balanceText}>Solde disponible: {balance.toFixed(2)} BIM</Text>
        </View>
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowPaymentModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title={activePaymentMethod === 'qr' ? 'Générer QR' : 'Voir instructions'}
            onPress={activePaymentMethod === 'qr' ? handleQRPayment : handleTransferPayment}
            gradient={Colors.gradients.primary}
            style={styles.modalAction}
          />
        </View>
      </View>
    </Modal>
  );

  const renderTransferModal = () => (
    <Modal
      visible={showTransferModal}
      onClose={() => setShowTransferModal(false)}
      title="Instructions de virement"
    >
      <View style={styles.modalContent}>
        <Text style={styles.instructionsText}>{transferInstructions}</Text>
        
        <View style={styles.modalActions}>
          <Button
            title="Fermer"
            onPress={() => setShowTransferModal(false)}
            gradient={Colors.gradients.primary}
            style={styles.fullWidthButton}
          />
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={Colors.gradients.primary}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Avatar
            source={user?.avatar}
            name={user?.name || 'User'}
            size="medium"
          />
          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>Paiements & QR</Text>
            <Text style={styles.headerSubtitle}>
              Solde: {balance.toFixed(2)} BIM
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions rapides</Text>
          
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setShowPaymentModal(true)}
            >
              <GlassCard style={styles.actionCardInner}>
                <Text style={styles.actionIcon}>💳</Text>
                <Text style={styles.actionTitle}>Payer</Text>
                <Text style={styles.actionSubtitle}>QR ou virement</Text>
              </GlassCard>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionCard}
              onPress={handleScanQR}
            >
              <GlassCard style={styles.actionCardInner}>
                <Text style={styles.actionIcon}>📷</Text>
                <Text style={styles.actionTitle}>Scanner</Text>
                <Text style={styles.actionSubtitle}>QR Code</Text>
              </GlassCard>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionCard}
              onPress={handleGenerateQR}
            >
              <GlassCard style={styles.actionCardInner}>
                <Text style={styles.actionIcon}>📱</Text>
                <Text style={styles.actionTitle}>Recevoir</Text>
                <Text style={styles.actionSubtitle}>Générer QR</Text>
              </GlassCard>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('Wallet')}
            >
              <GlassCard style={styles.actionCardInner}>
                <Text style={styles.actionIcon}>💰</Text>
                <Text style={styles.actionTitle}>Portefeuille</Text>
                <Text style={styles.actionSubtitle}>Gérer solde</Text>
              </GlassCard>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent Payments */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Paiements récents</Text>
          
          {recentPayments.length > 0 ? (
            recentPayments.map((payment) => (
              <GlassCard key={payment.id} style={styles.paymentCard}>
                <View style={styles.paymentLeft}>
                  <Text style={styles.paymentIcon}>💳</Text>
                  <View style={styles.paymentInfo}>
                    <Text style={styles.paymentTitle}>
                      {payment.description || 'Paiement'}
                    </Text>
                    <Text style={styles.paymentDate}>
                      {new Date(payment.date).toLocaleDateString('fr-FR')}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.paymentRight}>
                  <Text style={[styles.paymentAmount, { color: Colors.status.error }]}>
                    -{payment.amount.toFixed(2)} BIM
                  </Text>
                  <Text style={[styles.paymentStatus, { color: Colors.status.success }]}>
                    Confirmé
                  </Text>
                </View>
              </GlassCard>
            ))
          ) : (
            <GlassCard style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>💳</Text>
              <Text style={styles.emptyTitle}>Aucun paiement</Text>
              <Text style={styles.emptyText}>
                Vos paiements apparaîtront ici
              </Text>
            </GlassCard>
          )}
        </View>

        {/* Payment Methods Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Méthodes de paiement</Text>
          
          <GlassCard style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>📱</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>QR Code</Text>
                <Text style={styles.infoText}>
                  Paiement instantané par scan de QR code
                </Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <Text style={styles.infoIcon}>🏦</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>Virement bancaire</Text>
                <Text style={styles.infoText}>
                  Paiement par virement externe avec instructions
                </Text>
              </View>
            </View>
          </GlassCard>
        </View>
      </ScrollView>

      {renderPaymentModal()}
      {renderTransferModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  headerInfo: {
    marginLeft: Spacing.md,
  },
  
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
  },
  
  headerSubtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  
  section: {
    marginBottom: Spacing.xl,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  
  actionCard: {
    width: (width - Spacing.lg * 2 - Spacing.md) / 2,
    marginBottom: Spacing.md,
  },
  
  actionCardInner: {
    padding: Spacing.lg,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  
  actionIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  
  actionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  actionSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  paymentIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  paymentInfo: {
    flex: 1,
  },
  
  paymentTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  paymentDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  paymentRight: {
    alignItems: 'flex-end',
  },
  
  paymentAmount: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  
  paymentStatus: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
  },
  
  emptyCard: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
  },
  
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  
  emptyText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  
  infoCard: {
    padding: Spacing.lg,
  },
  
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  
  infoIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  infoContent: {
    flex: 1,
  },
  
  infoTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  infoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  modalContent: {
    padding: Spacing.lg,
  },
  
  modalLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  
  methodButtons: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  
  methodButton: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginRight: Spacing.sm,
    alignItems: 'center',
  },
  
  methodButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  methodButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
  },
  
  balanceInfo: {
    marginVertical: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  
  balanceText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  
  modalActions: {
    flexDirection: 'row',
    marginTop: Spacing.lg,
  },
  
  modalAction: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  
  fullWidthButton: {
    width: '100%',
  },
  
  instructionsText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    lineHeight: 24,
    marginBottom: Spacing.lg,
  },
});