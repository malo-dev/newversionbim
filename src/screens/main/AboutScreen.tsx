import React from 'react';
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

import { GlassCard, Button } from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { RootStackParamList } from '../../types';

type AboutScreenNavigationProp = StackNavigationProp<RootStackParamList, 'About'>;

interface TeamMember {
  name: string;
  role: string;
  avatar: string;
}

interface Feature {
  icon: string;
  title: string;
  description: string;
}

const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Jean Dupont',
    role: 'CEO & Fondateur',
    avatar: '👨‍💼',
  },
  {
    name: 'Marie Martin',
    role: 'CTO',
    avatar: '👩‍💻',
  },
  {
    name: 'Pierre Durand',
    role: 'Lead Developer',
    avatar: '👨‍💻',
  },
  {
    name: 'Sophie Bernard',
    role: 'UI/UX Designer',
    avatar: '👩‍🎨',
  },
];

const FEATURES: Feature[] = [
  {
    icon: '💳',
    title: 'Portefeuille numérique',
    description: 'Gérez vos paiements en toute sécurité',
  },
  {
    icon: '📱',
    title: 'QR Code',
    description: 'Scannez et générez des codes QR facilement',
  },
  {
    icon: '⛽',
    title: 'Suivi carburant',
    description: 'Trackez votre consommation de carburant',
  },
  {
    icon: '🏢',
    title: 'Réseau d\'entreprises',
    description: 'Découvrez les entreprises partenaires',
  },
  {
    icon: '🔒',
    title: 'Sécurité avancée',
    description: 'Protection biométrique et chiffrement',
  },
  {
    icon: '🌍',
    title: 'Multi-langues',
    description: 'Interface disponible en plusieurs langues',
  },
];

export const AboutScreen: React.FC = () => {
  const navigation = useNavigation<AboutScreenNavigationProp>();

  const handleOpenWebsite = () => {
    Linking.openURL('https://bimapp.com');
  };

  const handleOpenPrivacy = () => {
    Linking.openURL('https://bimapp.com/privacy');
  };

  const handleOpenTerms = () => {
    Linking.openURL('https://bimapp.com/terms');
  };

  const handleRateApp = () => {
    // Logique pour noter l'application sur les stores
    Linking.openURL('https://apps.apple.com/app/bimapp');
  };

  const renderTeamMember = (member: TeamMember) => (
    <View key={member.name} style={styles.teamMember}>
      <Text style={styles.memberAvatar}>{member.avatar}</Text>
      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>{member.name}</Text>
        <Text style={styles.memberRole}>{member.role}</Text>
      </View>
    </View>
  );

  const renderFeature = (feature: Feature) => (
    <View key={feature.title} style={styles.feature}>
      <Text style={styles.featureIcon}>{feature.icon}</Text>
      <View style={styles.featureContent}>
        <Text style={styles.featureTitle}>{feature.title}</Text>
        <Text style={styles.featureDescription}>{feature.description}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient colors={Colors.gradients.primary} style={StyleSheet.absoluteFillObject} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>À propos</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* App Info */}
        <View style={styles.section}>
          <GlassCard style={styles.appInfoCard}>
            <View style={styles.appIcon}>
              <Text style={styles.appIconText}>📱</Text>
            </View>
            <Text style={styles.appName}>BimApp</Text>
            <Text style={styles.appVersion}>Version 1.0.0</Text>
            <Text style={styles.appDescription}>
              L'application tout-en-un pour gérer vos paiements, découvrir des entreprises 
              et optimiser votre consommation de carburant.
            </Text>
          </GlassCard>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fonctionnalités</Text>
          <GlassCard style={styles.featuresCard}>
            {FEATURES.map((feature, index) => (
              <View key={feature.title}>
                {renderFeature(feature)}
                {index < FEATURES.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </GlassCard>
        </View>

        {/* Team */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notre équipe</Text>
          <GlassCard style={styles.teamCard}>
            {TEAM_MEMBERS.map((member, index) => (
              <View key={member.name}>
                {renderTeamMember(member)}
                {index < TEAM_MEMBERS.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </GlassCard>
        </View>

        {/* Company Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Entreprise</Text>
          <GlassCard style={styles.companyCard}>
            <View style={styles.companyInfo}>
              <Text style={styles.companyName}>BimApp Technologies</Text>
              <Text style={styles.companyDescription}>
                Fondée en 2024, BimApp Technologies développe des solutions innovantes 
                pour simplifier la vie quotidienne des utilisateurs.
              </Text>
              
              <View style={styles.companyDetails}>
                <View style={styles.companyDetail}>
                  <Text style={styles.detailIcon}>📍</Text>
                  <Text style={styles.detailText}>Paris, France</Text>
                </View>
                
                <View style={styles.companyDetail}>
                  <Text style={styles.detailIcon}>📧</Text>
                  <Text style={styles.detailText}>contact@bimapp.com</Text>
                </View>
                
                <View style={styles.companyDetail}>
                  <Text style={styles.detailIcon}>🌐</Text>
                  <Text style={styles.detailText}>www.bimapp.com</Text>
                </View>
              </View>
            </View>
          </GlassCard>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <GlassCard style={styles.actionsCard}>
            <TouchableOpacity style={styles.actionItem} onPress={handleOpenWebsite}>
              <Text style={styles.actionIcon}>🌐</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Site web</Text>
                <Text style={styles.actionSubtitle}>Visitez notre site officiel</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
            
            <View style={styles.divider} />
            
            <TouchableOpacity style={styles.actionItem} onPress={handleRateApp}>
              <Text style={styles.actionIcon}>⭐</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Noter l'application</Text>
                <Text style={styles.actionSubtitle}>Donnez votre avis sur l'App Store</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
            
            <View style={styles.divider} />
            
            <TouchableOpacity style={styles.actionItem} onPress={handleOpenPrivacy}>
              <Text style={styles.actionIcon}>🔒</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Politique de confidentialité</Text>
                <Text style={styles.actionSubtitle}>Comment nous protégeons vos données</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
            
            <View style={styles.divider} />
            
            <TouchableOpacity style={styles.actionItem} onPress={handleOpenTerms}>
              <Text style={styles.actionIcon}>📄</Text>
              <View style={styles.actionContent}>
                <Text style={styles.actionTitle}>Conditions d'utilisation</Text>
                <Text style={styles.actionSubtitle}>Termes et conditions</Text>
              </View>
              <Text style={styles.actionArrow}>→</Text>
            </TouchableOpacity>
          </GlassCard>
        </View>

        {/* Copyright */}
        <View style={styles.section}>
          <Text style={styles.copyright}>
            © 2024 BimApp Technologies. Tous droits réservés.
          </Text>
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
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  
  appInfoCard: {
    marginHorizontal: Spacing.lg,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  
  appIcon: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: Colors.primary.main,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  appIconText: {
    fontSize: 40,
  },
  
  appName: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  appVersion: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    marginBottom: Spacing.lg,
  },
  
  appDescription: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  
  featuresCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  
  featureIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  featureContent: {
    flex: 1,
  },
  
  featureTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  featureDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  teamCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  teamMember: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  
  memberAvatar: {
    fontSize: 40,
    marginRight: Spacing.md,
  },
  
  memberInfo: {
    flex: 1,
  },
  
  memberName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  memberRole: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  companyCard: {
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
  },
  
  companyInfo: {
    alignItems: 'center',
  },
  
  companyName: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  
  companyDescription: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  
  companyDetails: {
    width: '100%',
  },
  
  companyDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  
  detailIcon: {
    fontSize: 16,
    marginRight: Spacing.sm,
  },
  
  detailText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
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
  
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginLeft: Spacing.lg + 24 + Spacing.md,
  },
  
  copyright: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
    opacity: 0.6,
  },
});