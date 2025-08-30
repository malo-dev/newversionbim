import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Alert,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Camera, CameraType } from 'expo-camera';
// Conditional import for BarCodeScanner to avoid web errors
let BarCodeScanner: any;
try {
  if (Platform.OS !== 'web') {
    BarCodeScanner = require('expo-barcode-scanner').BarCodeScanner;
  }
} catch (error) {
  console.warn('BarCodeScanner not available on this platform');
  BarCodeScanner = null;
}

import {
  GlassCard,
  Button,
  Modal,
  Input,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth, usePayment } from '../../hooks';
import { RootStackParamList } from '../../types';

type QRScannerScreenNavigationProp = StackNavigationProp<RootStackParamList, 'QRScanner'>;

const { width, height } = Dimensions.get('window');
const scanAreaSize = width * 0.7;

export const QRScannerScreen: React.FC = () => {
  const navigation = useNavigation<QRScannerScreenNavigationProp>();
  const { user } = useAuth();
  const { processQRPayment, parseQRData } = usePayment();
  
  // Check if platform supports camera
  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={Colors.gradients.primary}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.centerContainer}>
          <GlassCard style={styles.permissionCard}>
            <Text style={styles.permissionTitle}>Scanner non disponible</Text>
            <Text style={styles.permissionText}>
              Le scanner QR n'est pas disponible sur le web. Veuillez utiliser l'application mobile.
            </Text>
            <Button
              title="Retour"
              onPress={() => navigation.goBack()}
              gradient={Colors.gradients.primary}
              style={styles.permissionButton}
            />
          </GlassCard>
        </View>
      </SafeAreaView>
    );
  }
  
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [paymentData, setPaymentData] = useState<any>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [flashOn, setFlashOn] = useState(false);
  const [cameraType, setCameraType] = useState(CameraType.back);

  useEffect(() => {
    getCameraPermissions();
  }, []);

  const getCameraPermissions = async () => {
    const { status } = await Camera.requestCameraPermissionsAsync();
    setHasPermission(status === 'granted');
  };

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned) return;
    
    setScanned(true);
    
    try {
      const qrData = parseQRData(data);
      
      if (qrData.type === 'payment') {
        setPaymentData(qrData);
        setShowConfirmModal(true);
      } else {
        Alert.alert(
          'QR Code non supporté',
          'Ce QR code n\'est pas un code de paiement BIM valide.',
          [{ text: 'OK', onPress: () => setScanned(false) }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Erreur de scan',
        'Impossible de lire ce QR code. Veuillez réessayer.',
        [{ text: 'OK', onPress: () => setScanned(false) }]
      );
    }
  };

  const handleConfirmPayment = async () => {
    if (!paymentData) return;

    try {
      const amount = customAmount ? parseFloat(customAmount) : paymentData.amount;
      
      await processQRPayment({
        ...paymentData,
        amount,
      });
      
      setShowConfirmModal(false);
      setPaymentData(null);
      setCustomAmount('');
      
      Alert.alert(
        'Paiement réussi',
        `Paiement de ${amount} BIM effectué avec succès.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
      setScanned(false);
    }
  };

  const handleCancel = () => {
    setShowConfirmModal(false);
    setPaymentData(null);
    setCustomAmount('');
    setScanned(false);
  };

  const toggleFlash = () => {
    setFlashOn(!flashOn);
  };

  const switchCamera = () => {
    setCameraType(
      cameraType === CameraType.back ? CameraType.front : CameraType.back
    );
  };

  const renderScanOverlay = () => (
    <View style={styles.overlay}>
      <View style={styles.topOverlay} />
      
      <View style={styles.middleRow}>
        <View style={styles.sideOverlay} />
        
        <View style={styles.scanArea}>
          <View style={styles.scanFrame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          
          <View style={styles.scanLine} />
        </View>
        
        <View style={styles.sideOverlay} />
      </View>
      
      <View style={styles.bottomOverlay}>
        <GlassCard style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>Scanner un QR Code</Text>
          <Text style={styles.instructionText}>
            Positionnez le QR code dans le cadre pour effectuer un paiement
          </Text>
        </GlassCard>
      </View>
    </View>
  );

  const renderControls = () => (
    <View style={styles.controlsContainer}>
      <TouchableOpacity style={styles.controlButton} onPress={toggleFlash}>
        <Text style={styles.controlIcon}>{flashOn ? '🔦' : '💡'}</Text>
        <Text style={styles.controlText}>Flash</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.controlButton} onPress={switchCamera}>
        <Text style={styles.controlIcon}>🔄</Text>
        <Text style={styles.controlText}>Retourner</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={styles.controlButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.controlIcon}>❌</Text>
        <Text style={styles.controlText}>Fermer</Text>
      </TouchableOpacity>
    </View>
  );

  const renderConfirmModal = () => {
    if (!paymentData) return null;

    return (
      <Modal
        visible={showConfirmModal}
        onClose={handleCancel}
        title="Confirmer le paiement"
      >
        <View style={styles.modalContent}>
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentLabel}>Destinataire:</Text>
            <Text style={styles.paymentValue}>{paymentData.recipientName || 'Inconnu'}</Text>
          </View>
          
          <View style={styles.paymentInfo}>
            <Text style={styles.paymentLabel}>Montant:</Text>
            <Text style={styles.paymentValue}>
              {paymentData.amount ? `${paymentData.amount} BIM` : 'Montant libre'}
            </Text>
          </View>
          
          {paymentData.description && (
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentLabel}>Description:</Text>
              <Text style={styles.paymentValue}>{paymentData.description}</Text>
            </View>
          )}
          
          {!paymentData.amount && (
            <Input
              label="Montant à payer (BIM)"
              value={customAmount}
              onChangeText={setCustomAmount}
              keyboardType="numeric"
              placeholder="0.00"
              variant="glass"
            />
          )}
          
          <View style={styles.modalActions}>
            <Button
              title="Annuler"
              onPress={handleCancel}
              variant="outline"
              style={styles.modalAction}
            />
            <Button
              title="Confirmer"
              onPress={handleConfirmPayment}
              gradient={Colors.gradients.primary}
              style={styles.modalAction}
              disabled={!paymentData.amount && !customAmount}
            />
          </View>
        </View>
      </Modal>
    );
  };

  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={Colors.gradients.primary}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.centerContainer}>
          <Text style={styles.permissionText}>Demande d'autorisation caméra...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={Colors.gradients.primary}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.centerContainer}>
          <GlassCard style={styles.permissionCard}>
            <Text style={styles.permissionTitle}>Accès caméra requis</Text>
            <Text style={styles.permissionText}>
              L'accès à la caméra est nécessaire pour scanner les QR codes.
            </Text>
            <Button
              title="Autoriser l'accès"
              onPress={getCameraPermissions}
              gradient={Colors.gradients.primary}
              style={styles.permissionButton}
            />
            <Button
              title="Retour"
              onPress={() => navigation.goBack()}
              variant="outline"
              style={styles.permissionButton}
            />
          </GlassCard>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Camera
        style={styles.camera}
        type={cameraType}
        flashMode={flashOn ? 'torch' : 'off'}
        onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
        barCodeScannerSettings={{
          barCodeTypes: BarCodeScanner ? [BarCodeScanner.Constants.BarCodeType.qr] : [],
        }}
      >
        {renderScanOverlay()}
        {renderControls()}
      </Camera>
      
      {renderConfirmModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  camera: {
    flex: 1,
  },
  
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  
  topOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  
  middleRow: {
    flexDirection: 'row',
    height: scanAreaSize,
  },
  
  sideOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  
  scanArea: {
    width: scanAreaSize,
    height: scanAreaSize,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  scanFrame: {
    width: scanAreaSize - 40,
    height: scanAreaSize - 40,
    position: 'relative',
  },
  
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: Colors.primary.main,
    borderWidth: 3,
  },
  
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  
  scanLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: Colors.primary.main,
    opacity: 0.8,
  },
  
  bottomOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-start',
    paddingTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  
  instructionCard: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  
  instructionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  
  instructionText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  
  controlsContainer: {
    position: 'absolute',
    bottom: Spacing.xxl,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: Spacing.xl,
  },
  
  controlButton: {
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 12,
    minWidth: 60,
  },
  
  controlIcon: {
    fontSize: 24,
    marginBottom: Spacing.xs,
  },
  
  controlText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.medium,
  },
  
  permissionCard: {
    padding: Spacing.xl,
    alignItems: 'center',
    maxWidth: 300,
  },
  
  permissionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  
  permissionText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  
  permissionButton: {
    width: '100%',
    marginBottom: Spacing.md,
  },
  
  modalContent: {
    padding: Spacing.lg,
  },
  
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  paymentLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    flex: 1,
  },
  
  paymentValue: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.semibold,
    flex: 1,
    textAlign: 'right',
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