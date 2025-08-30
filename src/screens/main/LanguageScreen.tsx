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

type LanguageScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Language'>;

interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

const LANGUAGES: Language[] = [
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
];

export const LanguageScreen: React.FC = () => {
  const navigation = useNavigation<LanguageScreenNavigationProp>();
  const [selectedLanguage, setSelectedLanguage] = useState('fr');

  const handleLanguageSelect = (languageCode: string) => {
    setSelectedLanguage(languageCode);
  };

  const handleSaveLanguage = () => {
    // Ici vous pouvez implémenter la logique de sauvegarde de la langue
    Alert.alert(
      'Langue mise à jour',
      'La langue a été changée avec succès. Redémarrez l\'application pour voir les changements.',
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  const renderLanguageItem = (language: Language) => {
    const isSelected = selectedLanguage === language.code;
    
    return (
      <TouchableOpacity
        key={language.code}
        style={styles.languageItem}
        onPress={() => handleLanguageSelect(language.code)}
      >
        <View style={styles.languageInfo}>
          <Text style={styles.languageFlag}>{language.flag}</Text>
          <View style={styles.languageText}>
            <Text style={styles.languageName}>{language.nativeName}</Text>
            <Text style={styles.languageSubtitle}>{language.name}</Text>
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
        <Text style={styles.headerTitle}>Langue</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.description}>
            Choisissez votre langue préférée. L'application sera redémarrée pour appliquer les changements.
          </Text>
        </View>

        {/* Languages List */}
        <View style={styles.section}>
          <GlassCard style={styles.languagesCard}>
            {LANGUAGES.map((language, index) => (
              <View key={language.code}>
                {renderLanguageItem(language)}
                {index < LANGUAGES.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </GlassCard>
        </View>

        {/* Save Button */}
        <View style={styles.section}>
          <Button
            title="Sauvegarder"
            onPress={handleSaveLanguage}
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
  
  languagesCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  
  languageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  languageFlag: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  languageText: {
    flex: 1,
  },
  
  languageName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  languageSubtitle: {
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
    marginLeft: Spacing.lg + 24 + Spacing.md,
  },
  
  saveButton: {
    marginHorizontal: Spacing.lg,
  },
});