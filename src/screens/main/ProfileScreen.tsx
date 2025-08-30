import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as ImagePicker from 'expo-image-picker';

import {
  GlassCard,
  Button,
  Avatar,
  Modal,
  Input,
  ConfirmModal,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { useAuth } from '../../hooks';
import { RootStackParamList } from '../../types';
import { storageService } from '../../services/storageService';

type ProfileScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Profile'>;

interface SecuritySettings {
  biometricEnabled: boolean;
  pinEnabled: boolean;
  twoFactorEnabled: boolean;
  notificationsEnabled: boolean;
}

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const { user, logout } = useAuth();
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    biometricEnabled: false,
    pinEnabled: false,
    twoFactorEnabled: false,
    notificationsEnabled: true,
  });

  const handleImagePicker = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission requise', 'Permission d\'accès à la galerie requise');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        // In a real app, you would upload the image to a server
        // For now, we'll just show a success message
        Alert.alert('Succès', 'Photo de profil mise à jour');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sélectionner l\'image');
    }
  };

  const handleCameraPicker = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission requise', 'Permission d\'accès à la caméra requise');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        Alert.alert('Succès', 'Photo de profil mise à jour');
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de prendre la photo');
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Photo de profil',
      'Choisissez une option',
      [
        { text: 'Galerie', onPress: handleImagePicker },
        { text: 'Caméra', onPress: handleCameraPicker },
        { text: 'Annuler', style: 'cancel' },
      ]
    );
  };

  const handleUpdateProfile = async () => {
    try {
      // Simulation de mise à jour du profil
      // Dans une vraie app, vous appelleriez votre API ici
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setShowEditModal(false);
      Alert.alert('Succès', 'Profil mis à jour');
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const handleSecurityToggle = async (setting: keyof SecuritySettings, value: boolean) => {
    setSecuritySettings(prev => ({ ...prev, [setting]: value }));
    
    // Save to storage - simulation
    try {
      // Dans une vraie app, vous utiliseriez storageService.setSecuritySettings
      console.log('Paramètre de sécurité mis à jour:', setting, value);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error: any) {
      Alert.alert('Erreur', error.message);
    }
  };

  const navigateToSubscription = () => {
    navigation.navigate('Subscription');
  };

  const navigateToFuelTracker = () => {
    navigation.navigate('FuelTracker');
  };

  const navigateToLanguage = () => {
    navigation.navigate('Language');
  };

  const navigateToTheme = () => {
    navigation.navigate('Theme');
  };

  const navigateToHelp = () => {
    navigation.navigate('Help');
  };

  const navigateToContact = () => {
    navigation.navigate('Contact');
  };

  const navigateToAbout = () => {
    navigation.navigate('About');
  };

  const navigateToSecurity = () => {
    navigation.navigate('Security');
  };

  const renderProfileSection = () => (
    <GlassCard style={styles.profileCard}>
      <View style={styles.profileHeader}>
        <TouchableOpacity onPress={showImageOptions}>
          <Avatar
            source={user?.avatar}
            name={user?.name || 'User'}
            size="xlarge"
            style={styles.profileAvatar}
          />
          <View style={styles.cameraIcon}>
            <Text style={styles.cameraIconText}>📷</Text>
          </View>
        </TouchableOpacity>
        
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{user?.name || 'Utilisateur'}</Text>
          <Text style={styles.profileEmail}>{user?.email || 'email@example.com'}</Text>
          {user?.phone && (
            <Text style={styles.profilePhone}>{user.phone}</Text>
          )}
        </View>
        
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setShowEditModal(true)}
        >
          <Text style={styles.editIcon}>✏️</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.profileStats}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>Premium</Text>
          <Text style={styles.statLabel}>Statut</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>2024</Text>
          <Text style={styles.statLabel}>Membre depuis</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>4.8</Text>
          <Text style={styles.statLabel}>Note</Text>
        </View>
      </View>
    </GlassCard>
  );

  const renderMenuSection = () => (
    <View style={styles.menuSection}>
      <Text style={styles.sectionTitle}>Compte</Text>
      
      <GlassCard style={styles.menuCard}>
        <TouchableOpacity style={styles.menuItem} onPress={navigateToSubscription}>
          <Text style={styles.menuIcon}>💎</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Abonnement</Text>
            <Text style={styles.menuSubtitle}>Gérer votre abonnement Premium</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem} onPress={navigateToFuelTracker}>
          <Text style={styles.menuIcon}>⛽</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Suivi carburant</Text>
            <Text style={styles.menuSubtitle}>Tracker vos économies</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('Security')}
        >
          <Text style={styles.menuIcon}>🔒</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Sécurité</Text>
            <Text style={styles.menuSubtitle}>PIN, biométrie, 2FA</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
      </GlassCard>
    </View>
  );

  const renderSettingsSection = () => (
    <View style={styles.menuSection}>
      <Text style={styles.sectionTitle}>Paramètres</Text>
      
      <GlassCard style={styles.menuCard}>
        <View style={styles.menuItem}>
          <Text style={styles.menuIcon}>🔔</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Notifications</Text>
            <Text style={styles.menuSubtitle}>Alertes et rappels</Text>
          </View>
          <Switch
            value={securitySettings.notificationsEnabled}
            onValueChange={(value) => handleSecurityToggle('notificationsEnabled', value)}
            trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: Colors.primary.main }}
            thumbColor={securitySettings.notificationsEnabled ? Colors.primary.light : '#f4f3f4'}
          />
        </View>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem} onPress={navigateToLanguage}>
          <Text style={styles.menuIcon}>🌍</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Langue</Text>
            <Text style={styles.menuSubtitle}>Français</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem} onPress={navigateToTheme}>
          <Text style={styles.menuIcon}>🎨</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Thème</Text>
            <Text style={styles.menuSubtitle}>Glassmorphism</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
      </GlassCard>
    </View>
  );

  const renderSupportSection = () => (
    <View style={styles.menuSection}>
      <Text style={styles.sectionTitle}>Support</Text>
      
      <GlassCard style={styles.menuCard}>
        <TouchableOpacity style={styles.menuItem} onPress={navigateToHelp}>
          <Text style={styles.menuIcon}>❓</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Aide</Text>
            <Text style={styles.menuSubtitle}>FAQ et support</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem} onPress={navigateToContact}>
          <Text style={styles.menuIcon}>📧</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Contact</Text>
            <Text style={styles.menuSubtitle}>Nous contacter</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
        
        <View style={styles.menuDivider} />
        
        <TouchableOpacity style={styles.menuItem} onPress={navigateToAbout}>
          <Text style={styles.menuIcon}>⭐</Text>
          <View style={styles.menuContent}>
            <Text style={styles.menuTitle}>Noter l'app</Text>
            <Text style={styles.menuSubtitle}>Donnez votre avis</Text>
          </View>
          <Text style={styles.menuArrow}>→</Text>
        </TouchableOpacity>
      </GlassCard>
    </View>
  );

  const renderLogoutSection = () => (
    <View style={styles.logoutSection}>
      <Button
        title="Se déconnecter"
        onPress={() => setShowLogoutConfirm(true)}
        variant="outline"
        style={styles.logoutButton}
      />
      
      <Text style={styles.versionText}>Version 1.0.0</Text>
    </View>
  );

  const renderEditModal = () => (
    <Modal
      visible={showEditModal}
      onClose={() => setShowEditModal(false)}
      title="Modifier le profil"
    >
      <View style={styles.modalContent}>
        <Input
          label="Nom complet"
          value={editName}
          onChangeText={setEditName}
          variant="glass"
        />
        
        <Input
          label="Email"
          value={editEmail}
          onChangeText={setEditEmail}
          keyboardType="email-address"
          variant="glass"
        />
        
        <Input
          label="Téléphone"
          value={editPhone}
          onChangeText={setEditPhone}
          keyboardType="phone-pad"
          variant="glass"
        />
        
        <View style={styles.modalActions}>
          <Button
            title="Annuler"
            onPress={() => setShowEditModal(false)}
            variant="outline"
            style={styles.modalAction}
          />
          <Button
            title="Sauvegarder"
            onPress={handleUpdateProfile}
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
        colors={Colors.gradients.primary as [string, string, ...string[]]}
        style={StyleSheet.absoluteFillObject}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderProfileSection()}
        {renderMenuSection()}
        {renderSettingsSection()}
        {renderSupportSection()}
        {renderLogoutSection()}
      </ScrollView>
      
      {renderEditModal()}
      
      <ConfirmModal
        visible={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={handleLogout}
        title="Déconnexion"
        message="Êtes-vous sûr de vouloir vous déconnecter ?"
        confirmText="Se déconnecter"
        cancelText="Annuler"
      />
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
  
  profileCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
  },
  
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  profileAvatar: {
    position: 'relative',
  },
  
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  cameraIconText: {
    fontSize: 16,
  },
  
  profileInfo: {
    flex: 1,
    marginLeft: Spacing.lg,
  },
  
  profileName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  profileEmail: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  
  profilePhone: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  editIcon: {
    fontSize: 16,
  },
  
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  statLabel: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  menuSection: {
    marginBottom: Spacing.lg,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  
  menuCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  
  menuIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  menuContent: {
    flex: 1,
  },
  
  menuTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  menuSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  menuArrow: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
  },
  
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginLeft: Spacing.lg + 24 + Spacing.md,
  },
  
  logoutSection: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  
  logoutButton: {
    width: '100%',
    marginBottom: Spacing.lg,
  },
  
  versionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
    opacity: 0.5,
  },
  
  modalContent: {
    padding: Spacing.lg,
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