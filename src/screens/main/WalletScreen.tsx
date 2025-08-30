import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  FlatList,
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
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth, useWallet } from '../../hooks';
import { RootStackParamList, Transaction } from '../../types';

type WalletScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Wallet'>;

type TabType = 'overview' | 'transactions' | 'recharge';

export const WalletScreen: React.FC = () => {
  const navigation = useNavigation<WalletScreenNavigationProp>();
  const { user } = useAuth();
  const {
    balance,
    transactions,
    isLoading,
    rechargeWallet,
    transferMoney,
    refetch,
  } = useWallet();
  
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferRecipient, setTransferRecipient] = useState('');
  const [rechargeMethod, setRechargeMethod] = useState<'office' | 'remote'>('office');

  useEffect(() => {
    refetch();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleRecharge = async () => {
    if (!rechargeAmount || parseFloat(rechargeAmount) <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }

    try {
      await rechargeWallet(parseFloat(rechargeAmount), rechargeMethod);
      setShowRechargeModal(false);
      setRechargeAmount('');
      Alert.alert('Succès', 'Demande de rechargement envoyée');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const handleTransfer = async () => {
    if (!transferAmount || parseFloat(transferAmount) <= 0) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }

    if (!transferRecipient.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un destinataire');
      return;
    }

    try {
      await transferMoney(transferRecipient, parseFloat(transferAmount));
      setShowTransferModal(false);
      setTransferAmount('');
      setTransferRecipient('');
      Alert.alert('Succès', 'Transfert effectué avec succès');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const navigateToQRScanner = () => {
    navigation.navigate('QRScanner');
  };

  const navigateToQRGenerator = () => {
    navigation.navigate('QRGenerator');
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'recharge': return '💰';
      case 'payment': return '💳';
      case 'transfer_in': return '📥';
      case 'transfer_out': return '📤';
      case 'subscription': return '📋';
      default: return '💸';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'recharge':
      case 'transfer_in':
        return Colors.semantic.success;
      case 'payment':
      case 'transfer_out':
      case 'subscription':
        return Colors.semantic.error;
      default:
        return Colors.text.secondary;
    }
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <GlassCard style={styles.transactionCard}>
      <View style={styles.transactionContent}>
        <View style={styles.transactionLeft}>
          <Text style={styles.transactionIcon}>
            {getTransactionIcon(item.type)}
          </Text>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionTitle}>{item.description}</Text>
            <Text style={styles.transactionDate}>
              {formatDate(item.createdAt)}
            </Text>
            {item.reference && (
              <Text style={styles.transactionReference}>
                Réf: {item.reference}
              </Text>
            )}
          </View>
        </View>
        
        <View style={styles.transactionRight}>
          <Text style={[
            styles.transactionAmount,
            { color: getTransactionColor(item.type) }
          ]}>
            {item.type === 'recharge' || item.type === 'transfer_in' ? '+' : '-'}
            {formatBalance(item.amount)} BIM
          </Text>
          <Text style={[
            styles.transactionStatus,
            { color: item.status === 'completed' ? Colors.semantic.success : Colors.semantic.warning }
          ]}>
            {item.status === 'completed' ? 'Terminé' : 'En attente'}
          </Text>
        </View>
      </View>
    </GlassCard>
  );

  const renderOverviewTab = () => (
    <ScrollView
      style={styles.tabContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Balance Card */}
      <GlassCard style={styles.balanceCard}>
        <View style={styles.balanceHeader}>
          <TouchableOpacity onPress={() => setBalanceVisible(!balanceVisible)}>
            <Text style={styles.balanceToggle}>
              {balanceVisible ? '👁️' : '👁️‍🗨️'}
            </Text>
          </TouchableOpacity>
          <Text style={styles.balanceLabel}>Solde BIM</Text>
          <View />
        </View>
        
        <View style={styles.balanceContent}>
          <Text style={styles.balanceAmount}>
            {balanceVisible ? `${formatBalance(balance)}` : '••••••'}
          </Text>
          <Text style={styles.balanceCurrency}>BIM</Text>
        </View>
        
        <View style={styles.balanceActions}>
          <Button
            title="Recharger"
            onPress={() => setShowRechargeModal(true)}
            variant="glass"
            size="small"
            style={styles.balanceAction}
          />
          <Button
            title="Transférer"
            onPress={() => setShowTransferModal(true)}
            variant="glass"
            size="small"
            style={styles.balanceAction}
          />
          <Button
            title="Scanner QR"
            onPress={navigateToQRScanner}
            variant="outline"
            size="small"
            style={styles.balanceAction}
          />
        </View>
      </GlassCard>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.quickAction}
          onPress={navigateToQRGenerator}
        >
          <GlassCard style={styles.quickActionCard}>
            <Text style={styles.quickActionIcon}>📱</Text>
            <Text style={styles.quickActionTitle}>Générer QR</Text>
            <Text style={styles.quickActionSubtitle}>Pour recevoir</Text>
          </GlassCard>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.quickAction}
          onPress={navigateToQRScanner}
        >
          <GlassCard style={styles.quickActionCard}>
            <Text style={styles.quickActionIcon}>📷</Text>
            <Text style={styles.quickActionTitle}>Scanner QR</Text>
            <Text style={styles.quickActionSubtitle}>Pour payer</Text>
          </GlassCard>
        </TouchableOpacity>
      </View>

      {/* Recent Transactions */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transactions récentes</Text>
          <TouchableOpacity onPress={() => setActiveTab('transactions')}>
            <Text style={styles.seeAllText}>Voir tout</Text>
          </TouchableOpacity>
        </View>
        
        {(transactions || []).slice(0, 3).map((transaction) => (
          <View key={transaction.id} style={styles.recentTransaction}>
            {renderTransaction({ item: transaction })}
          </View>
        ))}
      </View>

      {/* Subscription Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Abonnement</Text>
        
        <GlassCard style={styles.subscriptionCard}>
          <View style={styles.subscriptionHeader}>
            <Text style={styles.subscriptionIcon}>👑</Text>
            <View style={styles.subscriptionInfo}>
              <Text style={styles.subscriptionTitle}>
                {user?.isSubscribed ? 'Premium Actif' : 'Gratuit'}
              </Text>
              <Text style={styles.subscriptionStatus}>
                {user?.isSubscribed 
                  ? `Expire le ${new Date(user.subscriptionExpiry || '').toLocaleDateString('fr-FR')}`
                  : 'Débloquez toutes les fonctionnalités'
                }
              </Text>
            </View>
          </View>
          
          <Button
            title={user?.isSubscribed ? 'Gérer l\'abonnement' : 'S\'abonner - 5 USD/an'}
            onPress={() => navigation.navigate('Subscription')}
            variant={user?.isSubscribed ? 'outline' : 'primary'}
            size="small"
            style={styles.subscriptionButton}
          />
        </GlassCard>
      </View>

      {/* Statistics */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Statistiques</Text>
        
        <View style={styles.statsRow}>
          <GlassCard style={styles.statCard}>
            <Text style={styles.statIcon}>📊</Text>
            <Text style={styles.statValue}>
              {transactions.filter(t => t.type === 'payment').length}
            </Text>
            <Text style={styles.statLabel}>Paiements</Text>
          </GlassCard>
          
          <GlassCard style={styles.statCard}>
            <Text style={styles.statIcon}>💰</Text>
            <Text style={styles.statValue}>
              {transactions.filter(t => t.type === 'recharge').length}
            </Text>
            <Text style={styles.statLabel}>Rechargements</Text>
          </GlassCard>
          
          <GlassCard style={styles.statCard}>
            <Text style={styles.statIcon}>📤</Text>
            <Text style={styles.statValue}>
              {transactions.filter(t => t.type === 'transfer_out').length}
            </Text>
            <Text style={styles.statLabel}>Transferts</Text>
          </GlassCard>
        </View>
      </View>
    </ScrollView>
  );

  const renderTransactionsTab = () => (
    <FlatList
      data={transactions}
      renderItem={renderTransaction}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.transactionsList}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
      ListEmptyComponent={
        <GlassCard style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>💳</Text>
          <Text style={styles.emptyTitle}>Aucune transaction</Text>
          <Text style={styles.emptyText}>
            Vos transactions apparaîtront ici
          </Text>
        </GlassCard>
      }
    />
  );

  const renderRechargeModal = () => (
    <Modal
      visible={showRechargeModal}
      onClose={() => setShowRechargeModal(false)}
      title="Recharger le portefeuille"
    >
      <View style={styles.modalContent}>
        <Text style={styles.modalLabel}>Méthode de rechargement</Text>
        <View style={styles.methodButtons}>
          <TouchableOpacity
            style={[
              styles.methodButton,
              rechargeMethod === 'office' && styles.methodButtonActive,
            ]}
            onPress={() => setRechargeMethod('office')}
          >
            <Text style={styles.methodButtonText}>🏢 Au bureau</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.methodButton,
              rechargeMethod === 'remote' && styles.methodButtonActive,
            ]}
            onPress={() => setRechargeMethod('remote')}
          >
            <Text style={styles.methodButtonText}>📱 À distance</Text>
          </TouchableOpacity>
        </View>
        
        <Input
          label="Montant (BIM)"
          placeholder="Entrez le montant"
          value={rechargeAmount}
          onChangeText={setRechargeAmount}
          keyboardType="numeric"
          variant="glass"
        />
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowRechargeModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title="Recharger"
            onPress={handleRecharge}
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
      title="Transférer de l'argent"
    >
      <View style={styles.modalContent}>
        <Input
          label="Destinataire"
          placeholder="Email ou ID utilisateur"
          value={transferRecipient}
          onChangeText={setTransferRecipient}
          variant="glass"
        />
        
        <Input
          label="Montant (BIM)"
          placeholder="Entrez le montant"
          value={transferAmount}
          onChangeText={setTransferAmount}
          keyboardType="numeric"
          variant="glass"
        />
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowTransferModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title="Transférer"
            onPress={handleTransfer}
            gradient={Colors.gradients.primary}
            style={styles.modalAction}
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
            <Text style={styles.headerTitle}>Portefeuille BIM</Text>
            <Text style={styles.headerSubtitle}>
              {user?.name || 'Utilisateur'}
            </Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => navigation.navigate('Profile')}
        >
          <Text style={styles.settingsIcon}>👤</Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'overview' && styles.tabActive,
          ]}
          onPress={() => setActiveTab('overview')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'overview' && styles.tabTextActive,
          ]}>
            Vue d'ensemble
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'transactions' && styles.tabActive,
          ]}
          onPress={() => setActiveTab('transactions')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'transactions' && styles.tabTextActive,
          ]}>
            Transactions
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'transactions' && renderTransactionsTab()}
      
      {/* Modals */}
      {renderRechargeModal()}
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
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  headerInfo: {
    marginLeft: Spacing.md,
  },
  
  headerTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
  },
  
  headerSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
    opacity: 0.8,
  },
  
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  settingsIcon: {
    fontSize: 20,
  },
  
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  
  tab: {
    flex: 1,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: 25,
    marginHorizontal: Spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  tabActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  tabText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
    textAlign: 'center',
    opacity: 0.7,
  },
  
  tabTextActive: {
    opacity: 1,
    fontWeight: Typography.fontWeight.semibold,
  },
  
  tabContent: {
    flex: 1,
  },
  
  balanceCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    padding: Spacing.xl,
  },
  
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  balanceToggle: {
    fontSize: 16,
  },
  
  balanceLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  balanceContent: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  
  balanceAmount: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
  },
  
  balanceCurrency: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    marginLeft: Spacing.sm,
  },
  
  balanceActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  balanceAction: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  
  quickAction: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  
  quickActionCard: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  
  quickActionIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  
  quickActionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  quickActionSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  section: {
    marginBottom: Spacing.xl,
  },
  
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  
  seeAllText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
    opacity: 0.7,
  },
  
  recentTransaction: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
  },
  
  statCard: {
    flex: 1,
    padding: Spacing.lg,
    marginHorizontal: Spacing.xs,
    alignItems: 'center',
  },
  
  statIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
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
    textAlign: 'center',
  },
  
  transactionsList: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  
  transactionCard: {
    marginBottom: Spacing.md,
    padding: Spacing.lg,
  },
  
  transactionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  transactionIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  transactionInfo: {
    flex: 1,
  },
  
  transactionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  transactionDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  transactionReference: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    opacity: 0.7,
  },
  
  transactionRight: {
    alignItems: 'flex-end',
  },
  
  transactionAmount: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    marginBottom: Spacing.xs,
  },
  
  transactionStatus: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.semibold,
  },
  
  emptyCard: {
    margin: Spacing.lg,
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
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: Spacing.xs,
  },
  
  methodButtonActive: {
    backgroundColor: Colors.primary.main,
  },
  
  methodButtonText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    textAlign: 'center',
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
  
  // Subscription styles
  subscriptionCard: {
    padding: Spacing.lg,
  },
  
  subscriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  
  subscriptionIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  subscriptionInfo: {
    flex: 1,
  },
  
  subscriptionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  subscriptionStatus: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  subscriptionButton: {
    marginTop: Spacing.sm,
  },
});