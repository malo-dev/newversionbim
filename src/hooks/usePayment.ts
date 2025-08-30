import { useState } from 'react';
import { Alert } from 'react-native';
import { useWallet } from './useWallet';
import { useAuth } from './useAuth';

interface QRPaymentData {
  amount: number;
  recipientId?: string;
  merchantId?: string;
  description: string;
  type: 'payment' | 'transfer';
}

interface PaymentResult {
  success: boolean;
  transactionId?: string;
  error?: string;
}

export const usePayment = () => {
  const { authState } = useAuth();
  const { balance, pay, transfer } = useWallet();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate QR code data for receiving payments
  const generateQRData = (amount: number, description?: string): string => {
    if (!authState.user) {
      throw new Error('User not authenticated');
    }

    const qrData = {
      type: 'bim_payment',
      version: '1.0',
      recipientId: authState.user.id,
      recipientName: authState.user.name,
      amount,
      description: description || 'Paiement BIM',
      timestamp: Date.now(),
    };

    return JSON.stringify(qrData);
  };

  // Parse QR code data
  const parseQRData = (qrString: string): QRPaymentData | null => {
    try {
      const data = JSON.parse(qrString);
      
      if (data.type !== 'bim_payment' || !data.version) {
        throw new Error('Invalid QR code format');
      }

      return {
        amount: data.amount,
        recipientId: data.recipientId,
        merchantId: data.merchantId,
        description: data.description || 'Paiement QR',
        type: data.merchantId ? 'payment' : 'transfer',
      };
    } catch (error) {
      console.error('Error parsing QR data:', error);
      return null;
    }
  };

  // Process QR payment
  const processQRPayment = async (qrString: string): Promise<PaymentResult> => {
    try {
      setIsProcessing(true);
      setError(null);

      const paymentData = parseQRData(qrString);
      if (!paymentData) {
        throw new Error('QR code invalide');
      }

      // Check if user has sufficient balance
      if (balance < paymentData.amount) {
        throw new Error('Solde insuffisant');
      }

      // Confirm payment with user
      const confirmed = await new Promise<boolean>((resolve) => {
        Alert.alert(
          'Confirmer le paiement',
          `Montant: ${paymentData.amount} BIM\nDescription: ${paymentData.description}`,
          [
            {
              text: 'Annuler',
              style: 'cancel',
              onPress: () => resolve(false),
            },
            {
              text: 'Confirmer',
              onPress: () => resolve(true),
            },
          ]
        );
      });

      if (!confirmed) {
        return { success: false, error: 'Paiement annulé' };
      }

      let transaction;
      if (paymentData.type === 'payment' && paymentData.merchantId) {
        transaction = await pay(
          paymentData.amount,
          paymentData.description,
          paymentData.merchantId
        );
      } else if (paymentData.recipientId) {
        transaction = await transfer(
          paymentData.recipientId,
          paymentData.amount,
          paymentData.description
        );
      } else {
        throw new Error('Données de paiement invalides');
      }

      return {
        success: true,
        transactionId: transaction.id,
      };
    } catch (error: any) {
      const errorMessage = error.message || 'Erreur lors du paiement';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsProcessing(false);
    }
  };

  // Process manual payment (without QR)
  const processManualPayment = async ({
    amount,
    recipientId,
    description,
    type = 'transfer',
  }: {
    amount: number;
    recipientId: string;
    description: string;
    type?: 'payment' | 'transfer';
  }): Promise<PaymentResult> => {
    try {
      setIsProcessing(true);
      setError(null);

      // Check if user has sufficient balance
      if (balance < amount) {
        throw new Error('Solde insuffisant');
      }

      let transaction;
      if (type === 'payment') {
        transaction = await pay(amount, description, recipientId);
      } else {
        transaction = await transfer(recipientId, amount, description);
      }

      return {
        success: true,
        transactionId: transaction.id,
      };
    } catch (error: any) {
      const errorMessage = error.message || 'Erreur lors du paiement';
      setError(errorMessage);
      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setIsProcessing(false);
    }
  };

  // Validate payment amount
  const validateAmount = (amount: number): { isValid: boolean; error?: string } => {
    if (amount <= 0) {
      return { isValid: false, error: 'Le montant doit être supérieur à 0' };
    }

    if (amount > balance) {
      return { isValid: false, error: 'Solde insuffisant' };
    }

    if (amount > 10000) {
      return { isValid: false, error: 'Montant maximum dépassé (10,000 BIM)' };
    }

    return { isValid: true };
  };

  // Format amount for display
  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 3,
    }).format(amount);
  };

  // Generate payment link (for sharing)
  const generatePaymentLink = (amount: number, description?: string): string => {
    const qrData = generateQRData(amount, description);
    const encodedData = encodeURIComponent(qrData);
    return `bimapp://payment?data=${encodedData}`;
  };

  // Parse payment link
  const parsePaymentLink = (link: string): QRPaymentData | null => {
    try {
      const url = new URL(link);
      if (url.protocol !== 'bimapp:' || url.pathname !== '//payment') {
        return null;
      }

      const data = url.searchParams.get('data');
      if (!data) {
        return null;
      }

      const decodedData = decodeURIComponent(data);
      return parseQRData(decodedData);
    } catch (error) {
      console.error('Error parsing payment link:', error);
      return null;
    }
  };

  return {
    // State
    isProcessing,
    error,
    balance,

    // QR Code functions
    generateQRData,
    parseQRData,
    processQRPayment,

    // Manual payment
    processManualPayment,

    // Payment links
    generatePaymentLink,
    parsePaymentLink,

    // Validation and formatting
    validateAmount,
    formatAmount,

    // Clear error
    clearError: () => setError(null),
  };
};