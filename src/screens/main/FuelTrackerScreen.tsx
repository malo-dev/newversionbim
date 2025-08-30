import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import DateTimePicker from '@react-native-community/datetimepicker';

import {
  GlassCard,
  Button,
  Input,
  Modal,
  ConfirmModal,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth } from '../../hooks';
import { RootStackParamList } from '../../types';
import { dataService } from '../../services/dataService';

type FuelTrackerScreenNavigationProp = StackNavigationProp<RootStackParamList, 'FuelTracker'>;

interface FuelEntry {
  id: string;
  date: string;
  stationName: string;
  fuelType: 'essence' | 'diesel' | 'gpl' | 'electrique';
  quantity: number;
  pricePerLiter: number;
  totalAmount: number;
  odometer: number;
  notes?: string;
}

interface FuelStats {
  totalSpent: number;
  totalLiters: number;
  averagePrice: number;
  averageConsumption: number;
  distanceTraveled: number;
}

const FUEL_TYPES = [
  { value: 'essence', label: 'Essence', icon: '⛽' },
  { value: 'diesel', label: 'Diesel', icon: '🚛' },
  { value: 'gpl', label: 'GPL', icon: '🔥' },
  { value: 'electrique', label: 'Électrique', icon: '⚡' },
];

export const FuelTrackerScreen: React.FC = () => {
  const navigation = useNavigation<FuelTrackerScreenNavigationProp>();
  const { user } = useAuth();
  
  const [entries, setEntries] = useState<FuelEntry[]>([]);
  const [stats, setStats] = useState<FuelStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<FuelEntry | null>(null);
  const [activeTab, setActiveTab] = useState<'entries' | 'stats'>('entries');
  
  // Form state
  const [formData, setFormData] = useState({
    date: new Date(),
    stationName: '',
    fuelType: 'essence' as FuelEntry['fuelType'],
    quantity: '',
    pricePerLiter: '',
    odometer: '',
    notes: '',
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadFuelData();
  }, []);

  const loadFuelData = async () => {
    try {
      setLoading(true);
      
      // Mock data - in a real app, this would come from your API
      const mockEntries: FuelEntry[] = [
        {
          id: '1',
          date: '2024-01-15',
          stationName: 'Total Access',
          fuelType: 'essence',
          quantity: 45.5,
          pricePerLiter: 1.65,
          totalAmount: 75.08,
          odometer: 125000,
          notes: 'Plein complet',
        },
        {
          id: '2',
          date: '2024-01-08',
          stationName: 'Shell',
          fuelType: 'essence',
          quantity: 38.2,
          pricePerLiter: 1.68,
          totalAmount: 64.18,
          odometer: 124500,
        },
        {
          id: '3',
          date: '2024-01-01',
          stationName: 'Esso',
          fuelType: 'essence',
          quantity: 42.1,
          pricePerLiter: 1.62,
          totalAmount: 68.20,
          odometer: 124000,
        },
      ];
      
      setEntries(mockEntries);
      calculateStats(mockEntries);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger les données de carburant');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (entriesData: FuelEntry[]) => {
    if (entriesData.length === 0) {
      setStats(null);
      return;
    }

    const totalSpent = entriesData.reduce((sum, entry) => sum + entry.totalAmount, 0);
    const totalLiters = entriesData.reduce((sum, entry) => sum + entry.quantity, 0);
    const averagePrice = totalSpent / totalLiters;
    
    // Calculate distance and consumption
    const sortedEntries = [...entriesData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const distanceTraveled = sortedEntries.length > 1 
      ? sortedEntries[sortedEntries.length - 1].odometer - sortedEntries[0].odometer
      : 0;
    
    const averageConsumption = distanceTraveled > 0 ? (totalLiters / distanceTraveled) * 100 : 0;

    setStats({
      totalSpent,
      totalLiters,
      averagePrice,
      averageConsumption,
      distanceTraveled,
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.stationName.trim()) {
      newErrors.stationName = 'Nom de la station requis';
    }
    
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      newErrors.quantity = 'Quantité invalide';
    }
    
    if (!formData.pricePerLiter || parseFloat(formData.pricePerLiter) <= 0) {
      newErrors.pricePerLiter = 'Prix invalide';
    }
    
    if (!formData.odometer || parseInt(formData.odometer) <= 0) {
      newErrors.odometer = 'Kilométrage invalide';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddEntry = async () => {
    if (!validateForm()) return;
    
    try {
      const quantity = parseFloat(formData.quantity);
      const pricePerLiter = parseFloat(formData.pricePerLiter);
      const totalAmount = quantity * pricePerLiter;
      
      const newEntry: FuelEntry = {
        id: Date.now().toString(),
        date: formData.date.toISOString().split('T')[0],
        stationName: formData.stationName.trim(),
        fuelType: formData.fuelType,
        quantity,
        pricePerLiter,
        totalAmount,
        odometer: parseInt(formData.odometer),
        notes: formData.notes.trim() || undefined,
      };
      
      const updatedEntries = [newEntry, ...entries];
      setEntries(updatedEntries);
      calculateStats(updatedEntries);
      
      // Reset form
      setFormData({
        date: new Date(),
        stationName: '',
        fuelType: 'essence',
        quantity: '',
        pricePerLiter: '',
        odometer: '',
        notes: '',
      });
      setErrors({});
      setShowAddModal(false);
      
      Alert.alert('Succès', 'Entrée ajoutée avec succès!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const handleDeleteEntry = async () => {
    if (!selectedEntry) return;
    
    try {
      const updatedEntries = entries.filter(entry => entry.id !== selectedEntry.id);
      setEntries(updatedEntries);
      calculateStats(updatedEntries);
      
      setShowDeleteModal(false);
      setSelectedEntry(null);
      
      Alert.alert('Succès', 'Entrée supprimée avec succès!');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const renderTabBar = () => (
    <View style={styles.tabBar}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'entries' && styles.activeTab]}
        onPress={() => setActiveTab('entries')}
      >
        <Text style={[styles.tabText, activeTab === 'entries' && styles.activeTabText]}>
          Entrées
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.tab, activeTab === 'stats' && styles.activeTab]}
        onPress={() => setActiveTab('stats')}
      >
        <Text style={[styles.tabText, activeTab === 'stats' && styles.activeTabText]}>
          Statistiques
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderStatsCard = (title: string, value: string, icon: string, subtitle?: string) => (
    <GlassCard style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </GlassCard>
  );

  const renderStats = () => {
    if (!stats) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Aucune donnée disponible</Text>
          <Text style={styles.emptySubtext}>Ajoutez des entrées pour voir les statistiques</Text>
        </View>
      );
    }

    return (
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          {renderStatsCard(
            'Total dépensé',
            `${stats.totalSpent.toFixed(2)} €`,
            '💰'
          )}
          {renderStatsCard(
            'Total litres',
            `${stats.totalLiters.toFixed(1)} L`,
            '⛽'
          )}
        </View>
        
        <View style={styles.statsRow}>
          {renderStatsCard(
            'Prix moyen',
            `${stats.averagePrice.toFixed(3)} €/L`,
            '📊'
          )}
          {renderStatsCard(
            'Consommation',
            `${stats.averageConsumption.toFixed(1)} L/100km`,
            '🚗'
          )}
        </View>
        
        <GlassCard style={styles.distanceCard}>
          <Text style={styles.distanceIcon}>🛣️</Text>
          <Text style={styles.distanceTitle}>Distance parcourue</Text>
          <Text style={styles.distanceValue}>{stats.distanceTraveled.toLocaleString()} km</Text>
        </GlassCard>
      </View>
    );
  };

  const renderEntryItem = ({ item }: { item: FuelEntry }) => {
    const fuelType = FUEL_TYPES.find(type => type.value === item.fuelType);
    
    return (
      <GlassCard style={styles.entryCard}>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => {
            setSelectedEntry(item);
            setShowDeleteModal(true);
          }}
        >
          <Text style={styles.deleteIcon}>🗑️</Text>
        </TouchableOpacity>
        
        <View style={styles.entryHeader}>
          <View style={styles.entryInfo}>
            <Text style={styles.entryStation}>{item.stationName}</Text>
            <Text style={styles.entryDate}>{item.date}</Text>
          </View>
          
          <View style={styles.entryAmount}>
            <Text style={styles.entryPrice}>{item.totalAmount.toFixed(2)} €</Text>
            <Text style={styles.entryFuel}>{fuelType?.icon} {fuelType?.label}</Text>
          </View>
        </View>
        
        <View style={styles.entryDetails}>
          <View style={styles.entryDetail}>
            <Text style={styles.entryDetailLabel}>Quantité:</Text>
            <Text style={styles.entryDetailValue}>{item.quantity.toFixed(1)} L</Text>
          </View>
          
          <View style={styles.entryDetail}>
            <Text style={styles.entryDetailLabel}>Prix/L:</Text>
            <Text style={styles.entryDetailValue}>{item.pricePerLiter.toFixed(3)} €</Text>
          </View>
          
          <View style={styles.entryDetail}>
            <Text style={styles.entryDetailLabel}>Kilométrage:</Text>
            <Text style={styles.entryDetailValue}>{item.odometer.toLocaleString()} km</Text>
          </View>
        </View>
        
        {item.notes && (
          <View style={styles.entryNotes}>
            <Text style={styles.entryNotesText}>{item.notes}</Text>
          </View>
        )}
      </GlassCard>
    );
  };

  const renderEntries = () => {
    if (entries.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>Aucune entrée</Text>
          <Text style={styles.emptySubtext}>Ajoutez votre première entrée de carburant</Text>
        </View>
      );
    }

    return (
      <FlatList
        data={entries}
        renderItem={renderEntryItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.entriesList}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  const renderAddModal = () => (
    <Modal
      visible={showAddModal}
      onClose={() => setShowAddModal(false)}
      title="Ajouter une entrée"
    >
      <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowDatePicker(true)}
        >
          <Text style={styles.dateButtonText}>
            📅 {formData.date.toLocaleDateString('fr-FR')}
          </Text>
        </TouchableOpacity>
        
        {showDatePicker && (
          <DateTimePicker
            value={formData.date}
            mode="date"
            display="default"
            onChange={(event, selectedDate) => {
              setShowDatePicker(false);
              if (selectedDate) {
                setFormData({ ...formData, date: selectedDate });
              }
            }}
          />
        )}
        
        <Input
          label="Station"
          value={formData.stationName}
          onChangeText={(text) => setFormData({ ...formData, stationName: text })}
          placeholder="Nom de la station"
          error={errors.stationName}
        />
        
        <View style={styles.fuelTypeContainer}>
          <Text style={styles.fuelTypeLabel}>Type de carburant</Text>
          <View style={styles.fuelTypeButtons}>
            {FUEL_TYPES.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.fuelTypeButton,
                  formData.fuelType === type.value && styles.selectedFuelType,
                ]}
                onPress={() => setFormData({ ...formData, fuelType: type.value as FuelEntry['fuelType'] })}
              >
                <Text style={styles.fuelTypeIcon}>{type.icon}</Text>
                <Text style={[
                  styles.fuelTypeText,
                  formData.fuelType === type.value && styles.selectedFuelTypeText,
                ]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.inputRow}>
          <Input
            label="Quantité (L)"
            value={formData.quantity}
            onChangeText={(text) => setFormData({ ...formData, quantity: text })}
            placeholder="0.0"
            keyboardType="numeric"
            error={errors.quantity}
            style={styles.halfInput}
          />
          
          <Input
            label="Prix/L (€)"
            value={formData.pricePerLiter}
            onChangeText={(text) => setFormData({ ...formData, pricePerLiter: text })}
            placeholder="0.000"
            keyboardType="numeric"
            error={errors.pricePerLiter}
            style={styles.halfInput}
          />
        </View>
        
        <Input
          label="Kilométrage"
          value={formData.odometer}
          onChangeText={(text) => setFormData({ ...formData, odometer: text })}
          placeholder="123456"
          keyboardType="numeric"
          error={errors.odometer}
        />
        
        <Input
          label="Notes (optionnel)"
          value={formData.notes}
          onChangeText={(text) => setFormData({ ...formData, notes: text })}
          placeholder="Commentaires..."
          multiline
          numberOfLines={3}
        />
        
        {formData.quantity && formData.pricePerLiter && (
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>
              {(parseFloat(formData.quantity || '0') * parseFloat(formData.pricePerLiter || '0')).toFixed(2)} €
            </Text>
          </View>
        )}
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowAddModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title="Ajouter"
            onPress={handleAddEntry}
            gradient={Colors.gradients.primary}
            style={styles.modalAction}
          />
        </View>
      </ScrollView>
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
      
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Suivi Carburant</Text>
        <Button
          title="+ Ajouter"
          onPress={() => setShowAddModal(true)}
          variant="outline"
          style={styles.addButton}
        />
      </View>
      
      {renderTabBar()}
      
      <View style={styles.content}>
        {activeTab === 'entries' ? renderEntries() : renderStats()}
      </View>
      
      {renderAddModal()}
      
      <ConfirmModal
        visible={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteEntry}
        title="Supprimer l'entrée"
        message="Êtes-vous sûr de vouloir supprimer cette entrée de carburant ?"
        confirmText="Supprimer"
        cancelText="Annuler"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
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
  
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
  },
  
  addButton: {
    paddingHorizontal: Spacing.lg,
  },
  
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: Spacing.xs,
  },
  
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: 8,
  },
  
  activeTab: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  
  tabText: {
    fontSize: Typography.fontSize.md,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: Typography.fontWeight.medium,
  },
  
  activeTabText: {
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.semibold,
  },
  
  content: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  emptyText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.inverse,
    marginBottom: Spacing.sm,
  },
  
  emptySubtext: {
    fontSize: Typography.fontSize.md,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
  },
  
  // Stats styles
  statsContainer: {
    paddingBottom: Spacing.xl,
  },
  
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  
  statCard: {
    flex: 1,
    marginHorizontal: Spacing.xs,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  
  statIcon: {
    fontSize: 24,
    marginBottom: Spacing.sm,
  },
  
  statTitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  
  statValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    textAlign: 'center',
  },
  
  statSubtitle: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  
  distanceCard: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  
  distanceIcon: {
    fontSize: 32,
    marginBottom: Spacing.sm,
  },
  
  distanceTitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  
  distanceValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary.main,
  },
  
  // Entries styles
  entriesList: {
    paddingBottom: Spacing.xl,
  },
  
  entryCard: {
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    position: 'relative',
  },
  
  deleteButton: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    zIndex: 1,
  },
  
  deleteIcon: {
    fontSize: 18,
  },
  
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    paddingRight: Spacing.xl,
  },
  
  entryInfo: {
    flex: 1,
  },
  
  entryStation: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  entryDate: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  entryAmount: {
    alignItems: 'flex-end',
  },
  
  entryPrice: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary.main,
    marginBottom: Spacing.xs,
  },
  
  entryFuel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  entryDetails: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: Spacing.md,
  },
  
  entryDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  
  entryDetailLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  entryDetailValue: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  entryNotes: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  entryNotesText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontStyle: 'italic',
  },
  
  // Modal styles
  modalContent: {
    maxHeight: 600,
  },
  
  dateButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: Spacing.md,
    borderRadius: 8,
    marginBottom: Spacing.lg,
    alignItems: 'center',
  },
  
  dateButtonText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  fuelTypeContainer: {
    marginBottom: Spacing.lg,
  },
  
  fuelTypeLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
    marginBottom: Spacing.sm,
  },
  
  fuelTypeButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  
  fuelTypeButton: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: Spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  
  selectedFuelType: {
    backgroundColor: Colors.primary.main,
  },
  
  fuelTypeIcon: {
    fontSize: 20,
    marginBottom: Spacing.xs,
  },
  
  fuelTypeText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  selectedFuelTypeText: {
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.medium,
  },
  
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  
  halfInput: {
    width: '48%',
  },
  
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: Spacing.md,
    borderRadius: 8,
    marginBottom: Spacing.lg,
  },
  
  totalLabel: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  totalValue: {
    fontSize: Typography.fontSize.lg,
    color: Colors.primary.main,
    fontWeight: Typography.fontWeight.bold,
  },
  
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.lg,
  },
  
  modalAction: {
    flex: 1,
    marginHorizontal: Spacing.xs,
  },
});