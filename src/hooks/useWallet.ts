import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Transaction, PaymentRequest } from '../types';
import { dataService } from '../services/dataService';
import { useAuth } from './useAuth';

export const useWallet = () => {
  const { authState } = useAuth();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userId = authState.user?.id;

  // Get wallet balance
  const {
    data: balance = 0,
    isLoading: balanceLoading,
    error: balanceError,
    refetch: refetchBalance,
  } = useQuery({
    queryKey: ['wallet', 'balance', userId],
    queryFn: () => dataService.getWalletBalance(userId!),
    enabled: !!userId,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Get transactions
  const {
    data: transactions = [],
    isLoading: transactionsLoading,
    error: transactionsError,
    refetch: refetchTransactions,
  } = useQuery({
    queryKey: ['wallet', 'transactions', userId],
    queryFn: () => dataService.getTransactionsByUser(userId!),
    enabled: !!userId,
  });

  // Recharge wallet mutation
  const rechargeMutation = useMutation({
    mutationFn: async ({ amount, method }: { amount: number; method: 'office' | 'remote' }) => {
      if (!userId) throw new Error('User not authenticated');
      
      if (method === 'office') {
        // Create a pending recharge request
        return await dataService.createTransaction({
          userId,
          type: 'recharge',
          amount,
          description: 'Demande de recharge au bureau',
          status: 'pending',
        });
      } else {
        // For remote recharge, simulate immediate success
        const transaction = await dataService.createTransaction({
          userId,
          type: 'recharge',
          amount,
          description: 'Recharge à distance',
          status: 'completed',
        });
        
        // Update balance
        await dataService.updateWalletBalance(userId, amount);
        return transaction;
      }
    },
    onSuccess: () => {
      // Invalidate and refetch wallet data
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (error: any) => {
      setError(error.message || 'Erreur lors de la recharge');
    },
  });

  // Transfer money mutation
  const transferMutation = useMutation({
    mutationFn: async ({
      recipientId,
      amount,
      description,
    }: {
      recipientId: string;
      amount: number;
      description?: string;
    }) => {
      if (!userId) throw new Error('User not authenticated');
      
      // Check if user has sufficient balance
      if (balance < amount) {
        throw new Error('Solde insuffisant');
      }
      
      // Create outgoing transaction
      const outgoingTransaction = await dataService.createTransaction({
        userId,
        type: 'transfer',
        amount: -amount,
        description: description || `Transfert vers ${recipientId}`,
        status: 'completed',
      });
      
      // Update sender balance
      await dataService.updateWalletBalance(userId, -amount);
      
      // In a real app, you would also create an incoming transaction for the recipient
      // and update their balance
      
      return outgoingTransaction;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (error: any) => {
      setError(error.message || 'Erreur lors du transfert');
    },
  });

  // Payment mutation
  const paymentMutation = useMutation({
    mutationFn: async ({
      amount,
      description,
      merchantId,
    }: {
      amount: number;
      description: string;
      merchantId?: string;
    }) => {
      if (!userId) throw new Error('User not authenticated');
      
      // Check if user has sufficient balance
      if (balance < amount) {
        throw new Error('Solde insuffisant');
      }
      
      // Create payment transaction
      const paymentTransaction = await dataService.createTransaction({
        userId,
        type: 'payment',
        amount: -amount,
        description,
        status: 'completed',
      });
      
      // Update balance
      await dataService.updateWalletBalance(userId, -amount);
      
      return paymentTransaction;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (error: any) => {
      setError(error.message || 'Erreur lors du paiement');
    },
  });

  // Fuel tracking mutation
  const fuelTrackingMutation = useMutation({
    mutationFn: async ({
      liters,
      stationId,
    }: {
      liters: number;
      stationId: string;
    }) => {
      if (!userId) throw new Error('User not authenticated');
      
      return await dataService.recordFuelConsumption(userId, liters, stationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
    onError: (error: any) => {
      setError(error.message || 'Erreur lors de l\'enregistrement du carburant');
    },
  });

  // Helper functions
  const recharge = async (amount: number, method: 'office' | 'remote') => {
    setError(null);
    return rechargeMutation.mutateAsync({ amount, method });
  };

  const transfer = async (recipientId: string, amount: number, description?: string) => {
    setError(null);
    return transferMutation.mutateAsync({ recipientId, amount, description });
  };

  const pay = async (amount: number, description: string, merchantId?: string) => {
    setError(null);
    return paymentMutation.mutateAsync({ amount, description, merchantId });
  };

  const recordFuel = async (liters: number, stationId: string) => {
    setError(null);
    return fuelTrackingMutation.mutateAsync({ liters, stationId });
  };

  const formatBalance = (amount: number): string => {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }).format(amount);
  };

  const getTransactionsByType = (type: Transaction['type']): Transaction[] => {
    return transactions.filter(tx => tx.type === type);
  };

  const getTotalSpent = (): number => {
    return transactions
      .filter(tx => tx.amount < 0 && tx.status === 'completed')
      .reduce((total, tx) => total + Math.abs(tx.amount), 0);
  };

  const getTotalReceived = (): number => {
    return transactions
      .filter(tx => tx.amount > 0 && tx.status === 'completed')
      .reduce((total, tx) => total + tx.amount, 0);
  };

  // Combined refetch function
  const refetch = async () => {
    await Promise.all([
      refetchBalance(),
      refetchTransactions(),
    ]);
  };

  return {
    // Data
    balance,
    transactions,
    
    // Loading states
    isLoading: balanceLoading || transactionsLoading || isLoading,
    isRecharging: rechargeMutation.isPending,
    isTransferring: transferMutation.isPending,
    isPaying: paymentMutation.isPending,
    isRecordingFuel: fuelTrackingMutation.isPending,
    
    // Error states
    error: error || balanceError?.message || transactionsError?.message,
    
    // Actions
    recharge,
    transfer,
    pay,
    recordFuel,
    refetch,
    
    // Helpers
    formatBalance,
    getTransactionsByType,
    getTotalSpent,
    getTotalReceived,
    
    // Clear error
    clearError: () => setError(null),
  };
};