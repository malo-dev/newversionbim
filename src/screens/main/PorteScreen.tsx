import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  RefreshControl,
  Dimensions,
  TouchableOpacity,
  Animated,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import {
  GlassCard,
  Button,
  Avatar,
  VectorIcon,
  Modal,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth } from '../../hooks';
import { RootStackParamList } from '../../types';

type PorteScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Porte'>;

interface Door {
  id: string;
  name: string;
  location: string;
  status: 'locked' | 'unlocked' | 'maintenance';
  lastAccess?: string;
  accessLevel: 'public' | 'restricted' | 'private';
  batteryLevel?: number;
}

interface AccessLog {
  id: string;
  doorName: string;
  action: 'unlock' | 'lock' | 'access_denied';
  timestamp: string;
  user: string;
}

const { width } = Dimensions.get('window');

export const PorteScreen: React.FC = () => {
  const navigation = useNavigation<PorteScreenNavigationProp>();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [doors, setDoors] = useState<Door[]>([]);
  const [accessLogs, setAccessLogs] = useState<AccessLog[]>([]);
  const [selectedDoor, setSelectedDoor] = useState<Door | null>(null);
  const [showDoorModal, setShowDoorModal] = useState(false);
  const [autoLockEnabled, setAutoLockEnabled] = useState(true);
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
    startAnimations();
    
    // Rotation continue pour les éléments de fond
    const rotateAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    );
    rotateAnimation.start();

    return () => rotateAnimation.stop();
  }, []);

  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const loadData = async () => {
    try {
      // Simulation de données de portes
      const mockDoors: Door[] = [
        {
          id: '1',
          name: 'Entrée Principale',
          location: 'Hall d\'accueil',
          status: 'locked',
          lastAccess: '2024-01-15 14:30',
          accessLevel: 'public',
          batteryLevel: 85,
        },
        {
          id: '2',
          name: 'Bureau Direction',
          location: 'Étage 2',
          status: 'locked',
          lastAccess: '2024-01-15 09:15',
          accessLevel: 'private',
          batteryLevel: 92,
        },
        {
          id: '3',
          name: 'Salle de Réunion A',
          location: 'Étage 1',
          status: 'unlocked',
          lastAccess: '2024-01-15 16:45',
          accessLevel: 'restricted',
          batteryLevel: 78,
        },
        {
          id: '4',
          name: 'Garage',
          location: 'Sous-sol',
          status: 'maintenance',
          lastAccess: '2024-01-14 18:00',
          accessLevel: 'restricted',
          batteryLevel: 45,
        },
      ];

      const mockAccessLogs: AccessLog[] = [
        {
          id: '1',
          doorName: 'Entrée Principale',
          action: 'unlock',
          timestamp: '2024-01-15 14:30',
          user: 'Jean Dupont',
        },
        {
          id: '2',
          doorName: 'Bureau Direction',
          action: 'unlock',
          timestamp: '2024-01-15 09:15',
          user: 'Marie Martin',
        },
        {
          id: '3',
          doorName: 'Salle de Réunion A',
          action: 'unlock',
          timestamp: '2024-01-15 16:45',
          user: 'Pierre Durand',
        },
      ];

      setDoors(mockDoors);
      setAccessLogs(mockAccessLogs);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getStatusColor = (status: Door['status']) => {
    switch (status) {
      case 'locked':
        return '#ef4444';
      case 'unlocked':
        return '#22c55e';
      case 'maintenance':
        return '#f59e0b';
      default:
        return Colors.text.secondary;
    }
  };

  const getStatusIcon = (status: Door['status']) => {
    switch (status) {
      case 'locked':
        return 'lock';
      case 'unlocked':
        return 'unlock';
      case 'maintenance':
        return 'tool';
      default:
        return 'help-circle';
    }
  };

  const getAccessLevelColor = (level: Door['accessLevel']) => {
    switch (level) {
      case 'public':
        return '#22c55e';
      case 'restricted':
        return '#f59e0b';
      case 'private':
        return '#ef4444';
      default:
        return Colors.text.secondary;
    }
  };

  const handleDoorAction = (door: Door, action: 'lock' | 'unlock') => {
    Alert.alert(
      'Confirmation',
      `Voulez-vous ${action === 'lock' ? 'verrouiller' : 'déverrouiller'} ${door.name} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: () => {
            // Simulation de l'action
            const updatedDoors = doors.map(d => 
              d.id === door.id 
                ? { ...d, status: action === 'lock' ? 'locked' : 'unlocked' as Door['status'] }
                : d
            );
            setDoors(updatedDoors);
            
            // Ajouter au log
            const newLog: AccessLog = {
              id: Date.now().toString(),
              doorName: door.name,
              action: action === 'lock' ? 'lock' : 'unlock',
              timestamp: new Date().toLocaleString('fr-FR'),
              user: user?.name || 'Utilisateur',
            };
            setAccessLogs([newLog, ...accessLogs]);
            
            Alert.alert('Succès', `${door.name} ${action === 'lock' ? 'verrouillée' : 'déverrouillée'} avec succès`);
          },
        },
      ]
    );
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const renderDoorCard = (door: Door) => (
    <TouchableOpacity
      key={door.id}
      onPress={() => {
        setSelectedDoor(door);
        setShowDoorModal(true);
      }}
      style={styles.doorCardContainer}
    >
      <BlurView intensity={15} tint="light" style={styles.doorCardBlur}>
        <LinearGradient
          colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
          style={styles.doorCard}
        >
          <View style={styles.doorHeader}>
            <View style={styles.doorIconContainer}>
              <VectorIcon
                name={getStatusIcon(door.status)}
                size={24}
                color={getStatusColor(door.status)}
              />
            </View>
            <View style={styles.doorInfo}>
              <Text style={styles.doorName}>{door.name}</Text>
              <Text style={styles.doorLocation}>{door.location}</Text>
            </View>
            <View style={styles.doorActions}>
              {door.status !== 'maintenance' && (
                <TouchableOpacity
                  onPress={() => handleDoorAction(door, door.status === 'locked' ? 'unlock' : 'lock')}
                  style={[styles.actionButton, { backgroundColor: getStatusColor(door.status) }]}
                >
                  <VectorIcon
                    name={door.status === 'locked' ? 'unlock' : 'lock'}
                    size={16}
                    color="white"
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
          
          <View style={styles.doorDetails}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Statut:</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(door.status) }]}>
                <Text style={styles.statusText}>
                  {door.status === 'locked' ? 'Verrouillée' : 
                   door.status === 'unlocked' ? 'Déverrouillée' : 'Maintenance'}
                </Text>
              </View>
            </View>
            
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Niveau d'accès:</Text>
              <View style={[styles.accessBadge, { backgroundColor: getAccessLevelColor(door.accessLevel) }]}>
                <Text style={styles.accessText}>
                  {door.accessLevel === 'public' ? 'Public' :
                   door.accessLevel === 'restricted' ? 'Restreint' : 'Privé'}
                </Text>
              </View>
            </View>
            
            {door.batteryLevel && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Batterie:</Text>
                <View style={styles.batteryContainer}>
                  <View style={styles.batteryBar}>
                    <View 
                      style={[
                        styles.batteryFill, 
                        { 
                          width: `${door.batteryLevel}%`,
                          backgroundColor: door.batteryLevel > 50 ? '#22c55e' : 
                                         door.batteryLevel > 20 ? '#f59e0b' : '#ef4444'
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.batteryText}>{door.batteryLevel}%</Text>
                </View>
              </View>
            )}
            
            {door.lastAccess && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Dernier accès:</Text>
                <Text style={styles.detailValue}>{door.lastAccess}</Text>
              </View>
            )}
          </View>
        </LinearGradient>
      </BlurView>
    </TouchableOpacity>
  );

  const renderAccessLog = (log: AccessLog) => (
    <View key={log.id} style={styles.logItem}>
      <View style={styles.logIcon}>
        <VectorIcon
          name={log.action === 'unlock' ? 'unlock' : log.action === 'lock' ? 'lock' : 'x-circle'}
          size={16}
          color={log.action === 'unlock' ? '#22c55e' : log.action === 'lock' ? '#ef4444' : '#f59e0b'}
        />
      </View>
      <View style={styles.logContent}>
        <Text style={styles.logDoor}>{log.doorName}</Text>
        <Text style={styles.logAction}>
          {log.action === 'unlock' ? 'Déverrouillée' : 
           log.action === 'lock' ? 'Verrouillée' : 'Accès refusé'} par {log.user}
        </Text>
        <Text style={styles.logTime}>{log.timestamp}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={Colors.gradients.primary}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Animated Background Elements */}
      <Animated.View 
        style={[
          styles.backgroundCircle1,
          { transform: [{ rotate: rotateInterpolate }] }
        ]}
      >
        <LinearGradient
          colors={Colors.gradients.glass}
          style={styles.circle}
        />
      </Animated.View>
      
      <Animated.View 
        style={[
          styles.backgroundCircle2,
          { transform: [{ rotate: rotateInterpolate }] }
        ]}
      >
        <LinearGradient
          colors={Colors.gradients.surface}
          style={styles.circle}
        />
      </Animated.View>
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <Animated.View 
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [
                { translateY: slideAnim },
                { scale: scaleAnim }
              ]
            }
          ]}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerTitle}>🚪 Gestion des Portes</Text>
              <Text style={styles.headerSubtitle}>Contrôlez l'accès à vos espaces</Text>
            </View>
            <TouchableOpacity style={styles.settingsButton}>
              <VectorIcon name="settings" size={24} color={Colors.text.primary} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Quick Stats */}
        <Animated.View style={[{ opacity: fadeAnim }]}>
          <BlurView intensity={15} tint="light" style={styles.statsBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
              style={styles.statsCard}
            >
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{doors.filter(d => d.status === 'locked').length}</Text>
                  <Text style={styles.statLabel}>Verrouillées</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{doors.filter(d => d.status === 'unlocked').length}</Text>
                  <Text style={styles.statLabel}>Déverrouillées</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{doors.filter(d => d.status === 'maintenance').length}</Text>
                  <Text style={styles.statLabel}>Maintenance</Text>
                </View>
              </View>
              
              <View style={styles.autoLockContainer}>
                <Text style={styles.autoLockLabel}>Verrouillage automatique</Text>
                <Switch
                  value={autoLockEnabled}
                  onValueChange={setAutoLockEnabled}
                  trackColor={{ false: '#767577', true: Colors.primary[400] }}
                  thumbColor={autoLockEnabled ? Colors.primary[500] : '#f4f3f4'}
                />
              </View>
            </LinearGradient>
          </BlurView>
        </Animated.View>

        {/* Doors List */}
        <Animated.View style={[{ opacity: fadeAnim }]}>
          <Text style={styles.sectionTitle}>Portes disponibles</Text>
          {doors.map(renderDoorCard)}
        </Animated.View>

        {/* Access Logs */}
        <Animated.View style={[{ opacity: fadeAnim }]}>
          <BlurView intensity={15} tint="light" style={styles.logsBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.05)']}
              style={styles.logsCard}
            >
              <Text style={styles.logsTitle}>Historique des accès</Text>
              {accessLogs.slice(0, 5).map(renderAccessLog)}
              <TouchableOpacity style={styles.viewAllButton}>
                <Text style={styles.viewAllText}>Voir tout l'historique</Text>
                <VectorIcon name="arrow-right" size={16} color={Colors.primary[400]} />
              </TouchableOpacity>
            </LinearGradient>
          </BlurView>
        </Animated.View>
      </ScrollView>

      {/* Door Detail Modal */}
      <Modal
        visible={showDoorModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDoorModal(false)}
      >
        <View style={styles.modalOverlay}>
          <BlurView intensity={20} tint="dark" style={styles.modalBlur}>
            <LinearGradient
              colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.1)']}
              style={styles.modalContent}
            >
              {selectedDoor && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{selectedDoor.name}</Text>
                    <TouchableOpacity
                      onPress={() => setShowDoorModal(false)}
                      style={styles.closeButton}
                    >
                      <VectorIcon name="x" size={24} color={Colors.text.primary} />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.modalBody}>
                    <Text style={styles.modalLocation}>{selectedDoor.location}</Text>
                    
                    <View style={styles.modalActions}>
                      {selectedDoor.status !== 'maintenance' && (
                        <>
                          <Button
                            title={selectedDoor.status === 'locked' ? '🔓 Déverrouiller' : '🔒 Verrouiller'}
                            onPress={() => {
                              handleDoorAction(selectedDoor, selectedDoor.status === 'locked' ? 'unlock' : 'lock');
                              setShowDoorModal(false);
                            }}
                            variant="primary"
                            style={styles.modalButton}
                          />
                          <Button
                            title="📊 Voir l'historique"
                            onPress={() => Alert.alert('Info', 'Fonctionnalité à venir')}
                            variant="outline"
                            style={styles.modalButton}
                          />
                        </>
                      )}
                      <Button
                        title="⚙️ Paramètres"
                        onPress={() => Alert.alert('Info', 'Paramètres de la porte')}
                        variant="outline"
                        style={styles.modalButton}
                      />
                    </View>
                  </View>
                </>
              )}
            </LinearGradient>
          </BlurView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  
  // Background Elements
  backgroundCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
  },
  
  backgroundCircle2: {
    position: 'absolute',
    bottom: -150,
    left: -150,
    width: 400,
    height: 400,
  },
  
  circle: {
    flex: 1,
    borderRadius: 200,
  },
  
  // Header
  header: {
    marginBottom: Spacing.xl,
  },
  
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  headerLeft: {
    flex: 1,
  },
  
  headerTitle: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: '800',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  headerSubtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
  },
  
  settingsButton: {
    padding: Spacing.md,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  
  // Stats
  statsBlur: {
    borderRadius: 20,
    marginBottom: Spacing.xl,
    overflow: 'hidden',
  },
  
  statsCard: {
    padding: Spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.lg,
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  statLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  autoLockContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  
  autoLockLabel: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  
  // Section Title
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
    marginLeft: Spacing.sm,
  },
  
  // Door Cards
  doorCardContainer: {
    marginBottom: Spacing.lg,
  },
  
  doorCardBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  
  doorCard: {
    padding: Spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  
  doorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  
  doorIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  
  doorInfo: {
    flex: 1,
  },
  
  doorName: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  doorLocation: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  doorActions: {
    flexDirection: 'row',
  },
  
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  doorDetails: {
    gap: Spacing.md,
  },
  
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  detailLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  
  detailValue: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  
  statusText: {
    fontSize: Typography.fontSize.xs,
    color: 'white',
    fontWeight: '600',
  },
  
  accessBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  
  accessText: {
    fontSize: Typography.fontSize.xs,
    color: 'white',
    fontWeight: '600',
  },
  
  batteryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  
  batteryBar: {
    width: 60,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  
  batteryFill: {
    height: '100%',
    borderRadius: 4,
  },
  
  batteryText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.primary,
    fontWeight: '600',
  },
  
  // Access Logs
  logsBlur: {
    borderRadius: 20,
    marginTop: Spacing.xl,
    overflow: 'hidden',
  },
  
  logsCard: {
    padding: Spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  
  logsTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
  },
  
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  
  logIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  
  logContent: {
    flex: 1,
  },
  
  logDoor: {
    fontSize: Typography.fontSize.md,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  logAction: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  
  logTime: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    marginTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    gap: Spacing.sm,
  },
  
  viewAllText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[400],
    fontWeight: '600',
  },
  
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  
  modalBlur: {
    width: width * 0.9,
    borderRadius: 20,
    overflow: 'hidden',
  },
  
  modalContent: {
    padding: Spacing.xl,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  modalTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.text.primary,
  },
  
  closeButton: {
    padding: Spacing.sm,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  
  modalBody: {
    alignItems: 'center',
  },
  
  modalLocation: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    marginBottom: Spacing.xl,
  },
  
  modalActions: {
    width: '100%',
    gap: Spacing.md,
  },
  
  modalButton: {
    width: '100%',
  },
});