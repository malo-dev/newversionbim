import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import {
  GlassCard,
  Button,
  Input,
  Modal,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth } from '../../hooks';
import { RootStackParamList } from '../../types';
import { storageService } from '../../services/storageService';

type SecurityScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Security'>;

interface SecuritySettings {
  biometricEnabled: boolean;
  pinEnabled: boolean;
  autoLockEnabled: boolean;
  autoLockTime: number;
  twoFactorEnabled: boolean;
  loginNotifications: boolean;
}

export const SecurityScreen: React.FC = () => {
  const navigation = useNavigation<SecurityScreenNavigationProp>();
  const { user } = useAuth();
  
  const [settings, setSettings] = useState<SecuritySettings>({
    biometricEnabled: false,
    pinEnabled: false,
    autoLockEnabled: false,
    autoLockTime: 5,
    twoFactorEnabled: false,
    loginNotifications: true,
  });
  
  const [showPinModal, setShowPinModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSecuritySettings();
  }, []);

  const loadSecuritySettings = async () => {
    try {
      const savedSettings = await storageService.getSecuritySettings();
      if (savedSettings) {
        setSettings(savedSettings);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des paramètres de sécurité:', error);
    }
  };

  const saveSecuritySettings = async (newSettings: SecuritySettings) => {
    try {
      await storageService.setSecuritySettings(newSettings);
      setSettings(newSettings);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des paramètres de sécurité:', error);
      Alert.alert('Erreur', 'Impossible de sauvegarder les paramètres');
    }
  };

  const handleToggleSetting = (key: keyof SecuritySettings, value: boolean | number) => {
    const newSettings = { ...settings, [key]: value };
    saveSecuritySettings(newSettings);
  };

  const handleSetupPin = async () => {
    if (pin.length !== 4) {
      Alert.alert('Erreur', 'Le code PIN doit contenir 4 chiffres');
      return;
    }
    
    if (pin !== confirmPin) {
      Alert.alert('Erreur', 'Les codes PIN ne correspondent pas');
      return;
    }
    
    try {
      setLoading(true);
      // Ici vous pourriez sauvegarder le PIN de manière sécurisée
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulation
      
      handleToggleSetting('pinEnabled', true);
      setShowPinModal(false);
      setPin('');
      setConfirmPin('');
      Alert.alert('Succès', 'Code PIN configuré avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de configurer le code PIN');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      Alert.alert('Erreur', 'Les nouveaux mots de passe ne correspondent pas');
      return;
    }
    
    if (newPassword.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    
    try {
      setLoading(true);
      // Ici vous appelleriez votre API pour changer le mot de passe
      await new Promise(resolve => setTimeout(resolve, 1500)); // Simulation
      
      setShowChangePasswordModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Succès', 'Mot de passe modifié avec succès');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de modifier le mot de passe');
    } finally {
      setLoading(false);
    }
  };

  const autoLockOptions = [
    { label: '1 minute', value: 1 },
    { label: '5 minutes', value: 5 },
    { label: '15 minutes', value: 15 },
    { label: '30 minutes', value: 30 },
    { label: '1 heure', value: 60 },
  ];

  const renderPinModal = () => (
    <Modal
      visible={showPinModal}
      onClose={() => setShowPinModal(false)}
      title="Configurer le code PIN"
    >
      <View style={styles.modalContent}>
        <Input
          label="Code PIN (4 chiffres)"
          value={pin}
          onChangeText={setPin}
          placeholder="0000"
          keyboardType="numeric"
          maxLength={4}
          secureTextEntry
        />
        
        <Input
          label="Confirmer le code PIN"
          value={confirmPin}
          onChangeText={setConfirmPin}
          placeholder="0000"
          keyboardType="numeric"
          maxLength={4}
          secureTextEntry
        />
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowPinModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title="Configurer"
            onPress={handleSetupPin}
            loading={loading}
            gradient={Colors.gradients.primary}
            style={styles.modalAction}
          />
        </View>
      </View>
    </Modal>
  );

  const renderChangePasswordModal = () => (
    <Modal
      visible={showChangePasswordModal}
      onClose={() => setShowChangePasswordModal(false)}
      title="Changer le mot de passe"
    >
      <View style={styles.modalContent}>
        <Input
          label="Mot de passe actuel"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Entrez votre mot de passe actuel"
          secureTextEntry
        />
        
        <Input
          label="Nouveau mot de passe"
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Entrez le nouveau mot de passe"
          secureTextEntry
        />
        
        <Input
          label="Confirmer le nouveau mot de passe"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Confirmez le nouveau mot de passe"
          secureTextEntry
        />
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowChangePasswordModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title="Modifier"
            onPress={handleChangePassword}
            loading={loading}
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
      
      {/* Header avec bouton retour */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Sécurité</Text>
        <View style={styles.headerSpacer} />
      </View>
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Authentification */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Authentification</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Authentification biométrique</Text>
              <Text style={styles.settingDescription}>
                Utilisez votre empreinte digitale ou Face ID
              </Text>
            </View>
            <Switch
              value={settings.biometricEnabled}
              onValueChange={(value) => handleToggleSetting('biometricEnabled', value)}
              trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: Colors.primary.main }}
              thumbColor={settings.biometricEnabled ? Colors.primary.light : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Code PIN</Text>
              <Text style={styles.settingDescription}>
                {settings.pinEnabled ? 'Code PIN activé' : 'Configurez un code PIN à 4 chiffres'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                if (settings.pinEnabled) {
                  handleToggleSetting('pinEnabled', false);
                } else {
                  setShowPinModal(true);
                }
              }}
            >
              <Text style={styles.actionButtonText}>
                {settings.pinEnabled ? 'Désactiver' : 'Configurer'}
              </Text>
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => setShowChangePasswordModal(true)}
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Changer le mot de passe</Text>
              <Text style={styles.settingDescription}>
                Modifiez votre mot de passe de connexion
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </GlassCard>
        
        {/* Verrouillage automatique */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Verrouillage automatique</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Verrouillage automatique</Text>
              <Text style={styles.settingDescription}>
                Verrouillez l'application automatiquement
              </Text>
            </View>
            <Switch
              value={settings.autoLockEnabled}
              onValueChange={(value) => handleToggleSetting('autoLockEnabled', value)}
              trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: Colors.primary.main }}
              thumbColor={settings.autoLockEnabled ? Colors.primary.light : '#f4f3f4'}
            />
          </View>
          
          {settings.autoLockEnabled && (
            <View style={styles.settingItem}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Délai de verrouillage</Text>
                <Text style={styles.settingDescription}>
                  Actuellement: {autoLockOptions.find(opt => opt.value === settings.autoLockTime)?.label}
                </Text>
              </View>
            </View>
          )}
          
          {settings.autoLockEnabled && (
            <View style={styles.timeOptions}>
              {autoLockOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.timeOption,
                    settings.autoLockTime === option.value && styles.selectedTimeOption,
                  ]}
                  onPress={() => handleToggleSetting('autoLockTime', option.value)}
                >
                  <Text
                    style={[
                      styles.timeOptionText,
                      settings.autoLockTime === option.value && styles.selectedTimeOptionText,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </GlassCard>
        
        {/* Sécurité avancée */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Sécurité avancée</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Authentification à deux facteurs</Text>
              <Text style={styles.settingDescription}>
                Sécurité renforcée avec un code de vérification
              </Text>
            </View>
            <Switch
              value={settings.twoFactorEnabled}
              onValueChange={(value) => handleToggleSetting('twoFactorEnabled', value)}
              trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: Colors.primary.main }}
              thumbColor={settings.twoFactorEnabled ? Colors.primary.light : '#f4f3f4'}
            />
          </View>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Notifications de connexion</Text>
              <Text style={styles.settingDescription}>
                Recevez une notification lors de chaque connexion
              </Text>
            </View>
            <Switch
              value={settings.loginNotifications}
              onValueChange={(value) => handleToggleSetting('loginNotifications', value)}
              trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: Colors.primary.main }}
              thumbColor={settings.loginNotifications ? Colors.primary.light : '#f4f3f4'}
            />
          </View>
        </GlassCard>
        
        {/* Actions de sécurité */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>Actions de sécurité</Text>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => {
              Alert.alert(
                'Déconnecter tous les appareils',
                'Cette action déconnectera votre compte de tous les autres appareils. Continuer ?',
                [
                  { text: 'Annuler', style: 'cancel' },
                  {
                    text: 'Déconnecter',
                    style: 'destructive',
                    onPress: () => {
                      Alert.alert('Succès', 'Tous les appareils ont été déconnectés');
                    },
                  },
                ]
              );
            }}
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Déconnecter tous les appareils</Text>
              <Text style={styles.settingDescription}>
                Déconnectez votre compte de tous les autres appareils
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.settingItem}
            onPress={() => {
              Alert.alert(
                'Historique de sécurité',
                'Consultez l\'historique des connexions et des actions de sécurité.',
                [{ text: 'OK' }]
              );
            }}
          >
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Historique de sécurité</Text>
              <Text style={styles.settingDescription}>
                Consultez l'historique des connexions
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </GlassCard>
      </ScrollView>
      
      {renderPinModal()}
      {renderChangePasswordModal()}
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
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  
  section: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.lg,
  },
  
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  settingInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  
  settingLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  settingDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  actionButton: {
    backgroundColor: Colors.primary.main,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
  },
  
  actionButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
    color: Colors.text.inverse,
  },
  
  chevron: {
    fontSize: 20,
    color: Colors.text.secondary,
  },
  
  timeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.md,
  },
  
  timeOption: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
    marginRight: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  
  selectedTimeOption: {
    backgroundColor: Colors.primary.main,
  },
  
  timeOptionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  selectedTimeOptionText: {
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.medium,
  },
  
  modalContent: {
    paddingVertical: Spacing.md,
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