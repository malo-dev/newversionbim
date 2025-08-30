import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { GlassCard, Button, Input } from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type HelpScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Help'>;

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    id: '1',
    question: 'Comment créer un compte ?',
    answer: 'Pour créer un compte, appuyez sur "S\'inscrire" sur l\'écran de connexion, remplissez vos informations et suivez les instructions.',
    category: 'Compte',
  },
  {
    id: '2',
    question: 'Comment recharger mon portefeuille ?',
    answer: 'Allez dans l\'onglet Portefeuille, appuyez sur "Recharger" et choisissez votre méthode de paiement préférée.',
    category: 'Portefeuille',
  },
  {
    id: '3',
    question: 'Que faire si j\'oublie mon mot de passe ?',
    answer: 'Sur l\'écran de connexion, appuyez sur "Mot de passe oublié" et suivez les instructions pour le réinitialiser.',
    category: 'Sécurité',
  },
  {
    id: '4',
    question: 'Comment scanner un QR code ?',
    answer: 'Utilisez l\'icône de scanner QR dans l\'application. Assurez-vous d\'autoriser l\'accès à la caméra.',
    category: 'QR Code',
  },
  {
    id: '5',
    question: 'Comment suivre ma consommation de carburant ?',
    answer: 'Allez dans "Suivi carburant" depuis votre profil et ajoutez vos données de consommation.',
    category: 'Carburant',
  },
  {
    id: '6',
    question: 'Comment contacter le support ?',
    answer: 'Vous pouvez nous contacter via l\'écran Contact ou envoyer un email à support@bimapp.com',
    category: 'Support',
  },
];

const CATEGORIES = ['Tous', 'Compte', 'Portefeuille', 'Sécurité', 'QR Code', 'Carburant', 'Support'];

export const HelpScreen: React.FC = () => {
  const navigation = useNavigation<HelpScreenNavigationProp>();
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFAQ = FAQ_DATA.filter(item => {
    const matchesCategory = selectedCategory === 'Tous' || item.category === selectedCategory;
    const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleContactSupport = () => {
    navigation.navigate('Contact');
  };

  const handleOpenWebsite = () => {
    Linking.openURL('https://bimapp.com/help');
  };

  const renderCategoryButton = (category: string) => {
    const isSelected = selectedCategory === category;
    
    return (
      <TouchableOpacity
        key={category}
        style={[styles.categoryButton, isSelected && styles.categoryButtonSelected]}
        onPress={() => setSelectedCategory(category)}
      >
        <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
          {category}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderFAQItem = (item: FAQItem) => {
    const isExpanded = expandedItems.includes(item.id);
    
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.faqItem}
        onPress={() => toggleExpanded(item.id)}
      >
        <View style={styles.faqHeader}>
          <Text style={styles.faqQuestion}>{item.question}</Text>
          <Text style={styles.faqIcon}>{isExpanded ? '−' : '+'}</Text>
        </View>
        
        {isExpanded && (
          <View style={styles.faqAnswer}>
            <Text style={styles.faqAnswerText}>{item.answer}</Text>
          </View>
        )}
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
        <Text style={styles.headerTitle}>Aide</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Search */}
        <View style={styles.section}>
          <Input
            placeholder="Rechercher dans l'aide..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.categoriesContainer}>
              {CATEGORIES.map(renderCategoryButton)}
            </View>
          </ScrollView>
        </View>

        {/* FAQ */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Questions fréquentes</Text>
          <GlassCard style={styles.faqCard}>
            {filteredFAQ.length > 0 ? (
              filteredFAQ.map((item, index) => (
                <View key={item.id}>
                  {renderFAQItem(item)}
                  {index < filteredFAQ.length - 1 && <View style={styles.divider} />}
                </View>
              ))
            ) : (
              <View style={styles.noResults}>
                <Text style={styles.noResultsText}>Aucun résultat trouvé</Text>
                <Text style={styles.noResultsSubtext}>
                  Essayez de modifier votre recherche ou contactez le support
                </Text>
              </View>
            )}
          </GlassCard>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions rapides</Text>
          
          <GlassCard style={styles.actionsCard}>
            <TouchableOpacity style={styles.actionItem} onPress={handleContactSupport}>
              <Text style={styles.actionIcon}>📧</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Contacter le support</Text>
                <Text style={styles.actionSubtitle}>Obtenez de l'aide personnalisée</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
            
            <View style={styles.divider} />
            
            <TouchableOpacity style={styles.actionItem} onPress={handleOpenWebsite}>
              <Text style={styles.actionIcon}>🌐</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Centre d'aide en ligne</Text>
                <Text style={styles.actionSubtitle}>Documentation complète</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
          </GlassCard>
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
  
  searchInput: {
    marginHorizontal: Spacing.lg,
  },
  
  categoriesContainer: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  
  categoryButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  categoryButtonSelected: {
    backgroundColor: Colors.primary.main,
  },
  
  categoryText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.medium,
  },
  
  categoryTextSelected: {
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.bold,
  },
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  
  faqCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  faqItem: {
    padding: Spacing.lg,
  },
  
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  faqQuestion: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginRight: Spacing.md,
  },
  
  faqIcon: {
    fontSize: 20,
    color: Colors.text.secondary,
    fontWeight: Typography.fontWeight.bold,
  },
  
  faqAnswer: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  faqAnswerText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    lineHeight: 22,
  },
  
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  noResults: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  
  noResultsText: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  
  noResultsSubtext: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  
  actionsCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  
  actionIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  actionContent: {
    flex: 1,
  },
  
  actionTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  actionSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  actionArrow: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
  },
});