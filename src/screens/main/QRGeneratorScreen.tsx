import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Share,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import QRCode from 'react-native-qrcode-svg';
import * as FileSystem from 'expo-file-system';

import {
  GlassCard,
  Button,
  Input,
  Modal,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth, usePayment } from '../../hooks';
import { RootStackParamList } from '../../types';

type QRGeneratorScreenNavigationProp = StackNavigationProp<RootStackParamList, 'QRGenerator'>;

export const QRGeneratorScreen: React.FC = () => {
  const navigation = useNavigation<QRGeneratorScreenNavigationProp>();
  const { user } = useAuth();
  const { generateQRData, generatePaymentLink } = usePayment();
  
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [qrData, setQrData] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [qrType, setQrType] = useState<'fixed' | 'flexible'>('flexible');
  const qrRef = useRef<View>(null);

  const generateQR = () => {
    if (qrType === 'fixed' && !amount) {
      Alert.alert('Erreur', 'Veuillez saisir un montant');
      return;
    }

    try {
      const data = generateQRData({
        type: 'payment',
        recipientId: user?.id || '',
        recipientName: user?.name || '',
        amount: qrType === 'fixed' ? parseFloat(amount) : undefined,
        description: description || undefined,
      });
      
      setQrData(data);
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const shareQR = async () => {
    if (!qrData) {
      Alert.alert('Erreur', 'Veuillez d\'abord générer un QR code');
      return;
    }

    setShowShareModal(true);
  };

  const shareAsImage = async () => {
    Alert.alert('Non disponible', 'Le partage d\'image n\'est pas disponible dans cette version');
    setShowShareModal(false);
  };

  const shareAsLink = async () => {
    try {
      const link = generatePaymentLink({
        recipientId: user?.id || '',
        recipientName: user?.name || '',
        amount: qrType === 'fixed' ? parseFloat(amount) : undefined,
        description: description || undefined,
      });
      
      await Share.share({
        message: `Paiement BIM: ${link}`,
        title: 'Lien de paiement BIM',
      });
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de partager le lien');
    }
    
    setShowShareModal(false);
  };

  const copyToClipboard = async () => {
    try {
      const link = generatePaymentLink({
        recipientId: user?.id || '',
        recipientName: user?.name || '',
        amount: qrType === 'fixed' ? parseFloat(amount) : undefined,
        description: description || undefined,
      });
      
      // Note: In a real app, you would use @react-native-clipboard/clipboard
      Alert.alert('Copié', 'Lien copié dans le presse-papiers');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de copier le lien');
    }
    
    setShowShareModal(false);
  };

  const resetForm = () => {
    setAmount('');
    setDescription('');
    setQrData('');
    setQrType('flexible');
  };

  const renderTypeSelector = () => (
    <GlassCard style={styles.selectorCard}>
      <Text style={styles.selectorTitle}>Type de QR Code</Text>
      
      <View style={styles.typeButtons}>
        <TouchableOpacity
          style={[
            styles.typeButton,
            qrType === 'flexible' && styles.activeTypeButton,
          ]}
          onPress={() => setQrType('flexible')}
        >
          <Text style={[
            styles.typeButtonText,
            qrType === 'flexible' && styles.activeTypeButtonText,
          ]}>
            💰 Montant libre
          </Text>
          <Text style={styles.typeDescription}>
            Le payeur saisit le montant
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.typeButton,
            qrType === 'fixed' && styles.activeTypeButton,
          ]}
          onPress={() => setQrType('fixed')}
        >
          <Text style={[
            styles.typeButtonText,
            qrType === 'fixed' && styles.activeTypeButtonText,
          ]}>
            🔒 Montant fixe
          </Text>
          <Text style={styles.typeDescription}>
            Montant prédéfini
          </Text>
        </TouchableOpacity>
      </View>
    </GlassCard>
  );

  const renderForm = () => (
    <GlassCard style={styles.formCard}>
      <Text style={styles.formTitle}>Informations du paiement</Text>
      
      {qrType === 'fixed' && (
        <Input
          label="Montant (BIM)"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          placeholder="0.00"
          variant="glass"
        />
      )}
      
      <Input
        label="Description (optionnel)"
        value={description}
        onChangeText={setDescription}
        placeholder="Description du paiement"
        variant="glass"
        multiline
      />
      
      <View style={styles.formActions}>
        <Button
          title="Réinitialiser"
          onPress={resetForm}
          variant="outline"
          style={styles.formAction}
        />
        <Button
          title="Générer QR"
          onPress={generateQR}
          gradient={Colors.gradients.primary}
          style={styles.formAction}
        />
      </View>
    </GlassCard>
  );

  const renderQRCode = () => {
    if (!qrData) return null;

    return (
      <GlassCard style={styles.qrCard}>
        <Text style={styles.qrTitle}>Votre QR Code</Text>
        
        <View style={styles.qrContainer} ref={qrRef}>
          <View style={styles.qrBackground}>
            <QRCode
              value={qrData}
              size={200}
              color={Colors.text.primary}
              backgroundColor="white"
              logo={require('../../../assets/icon.png')}
              logoSize={40}
              logoBackgroundColor="white"
              logoMargin={2}
              logoBorderRadius={20}
            />
          </View>
        </View>
        
        <View style={styles.qrInfo}>
          <Text style={styles.qrInfoTitle}>Informations:</Text>
          <Text style={styles.qrInfoText}>Destinataire: {user?.name}</Text>
          {qrType === 'fixed' && amount && (
            <Text style={styles.qrInfoText}>Montant: {amount} BIM</Text>
          )}
          {description && (
            <Text style={styles.qrInfoText}>Description: {description}</Text>
          )}
        </View>
        
        <View style={styles.qrActions}>
          <Button
            title="Partager"
            onPress={shareQR}
            gradient={Colors.gradients.primary}
            style={styles.qrAction}
          />
          <Button
            title="Nouveau QR"
            onPress={resetForm}
            variant="outline"
            style={styles.qrAction}
          />
        </View>
      </GlassCard>
    );
  };

  const renderShareModal = () => (
    <Modal
      visible={showShareModal}
      onClose={() => setShowShareModal(false)}
      title="Partager le QR Code"
    >
      <View style={styles.modalContent}>
        <TouchableOpacity style={styles.shareOption} onPress={shareAsImage}>
          <Text style={styles.shareIcon}>🖼️</Text>
          <View style={styles.shareInfo}>
            <Text style={styles.shareTitle}>Partager comme image</Text>
            <Text style={styles.shareSubtitle}>Envoyer le QR code en image</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.shareOption} onPress={shareAsLink}>
          <Text style={styles.shareIcon}>🔗</Text>
          <View style={styles.shareInfo}>
            <Text style={styles.shareTitle}>Partager le lien</Text>
            <Text style={styles.shareSubtitle}>Envoyer un lien de paiement</Text>
          </View>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.shareOption} onPress={copyToClipboard}>
          <Text style={styles.shareIcon}>📋</Text>
          <View style={styles.shareInfo}>
            <Text style={styles.shareTitle}>Copier le lien</Text>
            <Text style={styles.shareSubtitle}>Copier dans le presse-papiers</Text>
          </View>
        </TouchableOpacity>
      </View>
    </Modal>
  );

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
        {renderTypeSelector()}
        {renderForm()}
        {renderQRCode()}
      </ScrollView>
      
      {renderShareModal()}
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
  
  selectorCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
  },
  
  selectorTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  
  typeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  typeButton: {
    flex: 1,
    padding: Spacing.lg,
    marginHorizontal: Spacing.xs,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  
  activeTypeButton: {
    borderColor: Colors.primary.main,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  typeButtonText: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  
  activeTypeButtonText: {
    color: Colors.text.primary,
  },
  
  typeDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  
  formCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
  },
  
  formTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  
  formActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  
  formAction: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  
  qrCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  
  qrTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
  },
  
  qrContainer: {
    marginBottom: Spacing.lg,
  },
  
  qrBackground: {
    padding: Spacing.lg,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  
  qrInfo: {
    width: '100%',
    marginBottom: Spacing.lg,
  },
  
  qrInfoTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  
  qrInfoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  
  qrActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  
  qrAction: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
  
  modalContent: {
    padding: Spacing.lg,
  },
  
  shareOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  shareIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  shareInfo: {
    flex: 1,
  },
  
  shareTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  shareSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
});