import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { GlassCard, Button } from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type ThemeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Theme'>;

interface Theme {
  id: string;
  name: string;
  description: string;
  preview: string[];
  icon: string;
}

const THEMES: Theme[] = [
  {
    id: 'glassmorphism',
    name: 'Glassmorphism',
    description: 'Design moderne avec effets de verre',
    preview: ['#667eea', '#764ba2'],
    icon: '🔮',
  },
  {
    id: 'dark',
    name: 'Sombre',
    description: 'Thème sombre pour les yeux',
    preview: ['#2c3e50', '#34495e'],
    icon: '🌙',
  },
  {
    id: 'light',
    name: 'Clair',
    description: 'Thème clair et lumineux',
    preview: ['#74b9ff', '#0984e3'],
    icon: '☀️',
  },
  {
    id: 'ocean',
    name: 'Océan',
    description: 'Inspiré par les profondeurs marines',
    preview: ['#00cec9', '#00b894'],
    icon: '🌊',
  },
  {
    id: 'sunset',
    name: 'Coucher de soleil',
    description: 'Couleurs chaudes du crépuscule',
    preview: ['#fd79a8', '#e84393'],
    icon: '🌅',
  },
  {
    id: 'forest',
    name: 'Forêt',
    description: 'Tons verts naturels',
    preview: ['#00b894', '#00a085'],
    icon: '🌲',
  },
];

export const ThemeScreen: React.FC = () => {
  const navigation = useNavigation<ThemeScreenNavigationProp>();
  const [selectedTheme, setSelectedTheme] = useState('glassmorphism');

  const handleThemeSelect = (themeId: string) => {
    setSelectedTheme(themeId);
  };

  const handleSaveTheme = () => {
    // Ici vous pouvez implémenter la logique de sauvegarde du thème
    Alert.alert(
      'Thème mis à jour',
      'Le thème a été changé avec succès.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  const renderThemeItem = (theme: Theme) => {
    const isSelected = selectedTheme === theme.id;
    
    return (
      <TouchableOpacity
        key={theme.id}
        style={styles.themeItem}
        onPress={() => handleThemeSelect(theme.id)}
      >
        <View style={styles.themeInfo}>
          <View style={styles.themePreview}>
            <LinearGradient
              colors={theme.preview}
              style={styles.themeGradient}
            >
              <Text style={styles.themeIcon}>{theme.icon}</Text>
            </LinearGradient>
          </View>
          
          <View style={styles.themeText}>
            <Text style={styles.themeName}>{theme.name}</Text>
            <Text style={styles.themeDescription}>{theme.description}</Text>
          </View>
        </View>
        
        <View style={[styles.radioButton, isSelected && styles.radioButtonSelected]}>
          {isSelected && <View style={styles.radioButtonInner} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={Colors.gradients.primary} style={StyleSheet.absoluteFillObject} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thème</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.description}>
            Personnalisez l'apparence de votre application avec nos thèmes soigneusement conçus.
          </Text>
        </View>

        {/* Themes List */}
        <View style={styles.section}>
          <GlassCard style={styles.themesCard}>
            {THEMES.map((theme, index) => (
              <View key={theme.id}>
                {renderThemeItem(theme)}
                {index < THEMES.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </GlassCard>
        </View>

        {/* Save Button */}
        <View style={styles.section}>
          <Button
            title="Appliquer le thème"
            onPress={handleSaveTheme}
            gradient={Colors.gradients.primary}
            style={styles.saveButton}
          />
        </View>
      </ScrollView>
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
    color: Colors.text.inverse,
  },
  
  headerTitle: {
    flex: 1,
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    textAlign: 'center',
  },
  
  headerSpacer: {
    width: 40,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  
  section: {
    marginBottom: Spacing.lg,
  },
  
  description: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.inverse,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
    opacity: 0.8,
    lineHeight: 22,
  },
  
  themesCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  themeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  
  themeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  themePreview: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: Spacing.md,
    overflow: 'hidden',
  },
  
  themeGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  themeIcon: {
    fontSize: 20,
  },
  
  themeText: {
    flex: 1,
  },
  
  themeName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  themeDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.text.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  radioButtonSelected: {
    borderColor: Colors.primary.main,
  },
  
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.primary.main,
  },
  
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginLeft: Spacing.lg + 50 + Spacing.md,
  },
  
  saveButton: {
    marginHorizontal: Spacing.lg,
  },
});