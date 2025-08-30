import React, { useState } from 'react';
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
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { GlassCard, Button } from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type SettingsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Settings'>;

interface SettingsState {
  notifications: boolean;
  biometric: boolean;
  autoLock: boolean;
  darkMode: boolean;
  analytics: boolean;
}

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<SettingsScreenNavigationProp>();
  
  const [settings, setSettings] = useState<SettingsState>({
    notifications: true,
    biometric: false,
    autoLock: true,
    darkMode: false,
    analytics: true,
  });

  const handleSettingToggle = (key: keyof SettingsState, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleResetSettings = () => {
    Alert.alert(
      'Réinitialiser les paramètres',
      'Êtes-vous sûr de vouloir réinitialiser tous les paramètres ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Réinitialiser',
          style: 'destructive',
          onPress: () => {
            setSettings({
              notifications: true,
              biometric: false,
              autoLock: true,
              darkMode: false,
              analytics: true,
            });
          },
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Paramètres</Text>
      <View style={styles.placeholder} />
    </View>
  );

  const renderSettingItem = (
    icon: string,
    title: string,
    subtitle: string,
    settingKey: keyof SettingsState,
    hasSwitch: boolean = true
  ) => (
    <View style={styles.settingItem}>
      <Text style={styles.settingIcon}>{icon}</Text>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      {hasSwitch ? (
        <Switch
          value={settings[settingKey]}
          onValueChange={(value) => handleSettingToggle(settingKey, value)}
          trackColor={{ false: Colors.background.secondary, true: Colors.primary.main }}
          thumbColor={Colors.text.inverse}
        />
      ) : (
        <Text style={styles.settingArrow}>→</Text>
      )}
    </View>
  );

  const renderDivider = () => <View style={styles.divider} />;

  return (
    <LinearGradient
      colors={['#0f172a', '#1e293b', '#334155']}
      style={styles.container}
    >
      <SafeAreaView style={styles.container}>
        {renderHeader()}
        
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Sécurité */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sécurité</Text>
            <GlassCard style={styles.settingsCard}>
              {renderSettingItem(
                '🔔',
                'Notifications',
                'Recevoir des alertes et rappels',
                'notifications'
              )}
              {renderDivider()}
              {renderSettingItem(
                '👆',
                'Authentification biométrique',
                'Utiliser empreinte ou Face ID',
                'biometric'
              )}
              {renderDivider()}
              {renderSettingItem(
                '🔒',
                'Verrouillage automatique',
                'Verrouiller après inactivité',
                'autoLock'
              )}
            </GlassCard>
          </View>

          {/* Apparence */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Apparence</Text>
            <GlassCard style={styles.settingsCard}>
              {renderSettingItem(
                '🌙',
                'Mode sombre',
                'Thème sombre pour l\'interface',
                'darkMode'
              )}
              {renderDivider()}
              {renderSettingItem(
                '🌍',
                'Langue',
                'Français',
                'notifications',
                false
              )}
            </GlassCard>
          </View>

          {/* Confidentialité */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Confidentialité</Text>
            <GlassCard style={styles.settingsCard}>
              {renderSettingItem(
                '📊',
                'Analyses et données',
                'Partager des données anonymes',
                'analytics'
              )}
              {renderDivider()}
              <TouchableOpacity style={styles.settingItem}>
                <Text style={styles.settingIcon}>🛡️</Text>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>Politique de confidentialité</Text>
                  <Text style={styles.settingSubtitle}>Voir notre politique</Text>
                </View>
                <Text style={styles.settingArrow}>→</Text>
              </TouchableOpacity>
            </GlassCard>
          </View>

          {/* Support */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Support</Text>
            <GlassCard style={styles.settingsCard}>
              <TouchableOpacity style={styles.settingItem}>
                <Text style={styles.settingIcon}>❓</Text>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>Centre d\'aide</Text>
                  <Text style={styles.settingSubtitle}>FAQ et support</Text>
                </View>
                <Text style={styles.settingArrow}>→</Text>
              </TouchableOpacity>
              {renderDivider()}
              <TouchableOpacity style={styles.settingItem}>
                <Text style={styles.settingIcon}>📧</Text>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>Nous contacter</Text>
                  <Text style={styles.settingSubtitle}>Envoyer un message</Text>
                </View>
                <Text style={styles.settingArrow}>→</Text>
              </TouchableOpacity>
              {renderDivider()}
              <TouchableOpacity style={styles.settingItem}>
                <Text style={styles.settingIcon}>⭐</Text>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>Noter l\'application</Text>
                  <Text style={styles.settingSubtitle}>Laisser un avis</Text>
                </View>
                <Text style={styles.settingArrow}>→</Text>
              </TouchableOpacity>
            </GlassCard>
          </View>

          {/* Actions */}
          <View style={styles.section}>
            <Button
              title="Réinitialiser les paramètres"
              onPress={handleResetSettings}
              variant="outline"
              style={styles.resetButton}
            />
          </View>

          {/* Version */}
          <View style={styles.versionSection}>
            <Text style={styles.versionText}>Version 1.0.0</Text>
            <Text style={styles.versionSubtext}>BimApp © 2024</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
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
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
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
    color: Colors.text.primary,
  },
  
  headerTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
  },
  
  placeholder: {
    width: 40,
  },
  
  section: {
    marginBottom: Spacing.lg,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  
  settingsCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  
  settingIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  settingContent: {
    flex: 1,
  },
  
  settingTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  settingSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  settingArrow: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
  },
  
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginLeft: Spacing.lg + 24 + Spacing.md,
  },
  
  resetButton: {
    marginHorizontal: Spacing.lg,
  },
  
  versionSection: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  
  versionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  
  versionSubtext: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.tertiary,
  },
});