import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { GlassCard, Button, Input } from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { RootStackParamList } from '../../types';
import { useAuth } from '../../hooks';

type ContactScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Contact'>;

interface ContactMethod {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  action: () => void;
}

export const ContactScreen: React.FC = () => {
  const navigation = useNavigation<ContactScreenNavigationProp>();
  const { user } = useAuth();
  
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    priority: 'normal' as 'low' | 'normal' | 'high',
  });
  const [loading, setLoading] = useState(false);

  const contactMethods: ContactMethod[] = [
    {
      id: 'email',
      title: 'Email',
      subtitle: 'support@bimapp.com',
      icon: '📧',
      action: () => Linking.openURL('mailto:support@bimapp.com'),
    },
    {
      id: 'phone',
      title: 'Téléphone',
      subtitle: '+33 1 23 45 67 89',
      icon: '📞',
      action: () => Linking.openURL('tel:+33123456789'),
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      subtitle: 'Chat en direct',
      icon: '💬',
      action: () => Linking.openURL('https://wa.me/33123456789'),
    },
    {
      id: 'website',
      title: 'Site web',
      subtitle: 'bimapp.com/contact',
      icon: '🌐',
      action: () => Linking.openURL('https://bimapp.com/contact'),
    },
  ];

  const handleSendMessage = async () => {
    if (!formData.subject.trim() || !formData.message.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs requis.');
      return;
    }

    setLoading(true);
    
    try {
      // Simuler l'envoi du message
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      Alert.alert(
        'Message envoyé',
        'Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais.',
        [
          {
            text: 'OK',
            onPress: () => {
              setFormData({ subject: '', message: '', priority: 'normal' });
              navigation.goBack();
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'envoyer le message. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const renderContactMethod = (method: ContactMethod) => (
    <TouchableOpacity
      key={method.id}
      style={styles.contactMethod}
      onPress={method.action}
    >
      <Text style={styles.contactIcon}>{method.icon}</Text>
      <View style={styles.contactInfo}>
        <Text style={styles.contactTitle}>{method.title}</Text>
        <Text style={styles.contactSubtitle}>{method.subtitle}</Text>
      </View>
      <Text style={styles.contactArrow}>→</Text>
    </TouchableOpacity>
  );

  const renderPriorityButton = (priority: 'low' | 'normal' | 'high', label: string, color: string) => {
    const isSelected = formData.priority === priority;
    
    return (
      <TouchableOpacity
        style={[
          styles.priorityButton,
          isSelected && { backgroundColor: color },
        ]}
        onPress={() => setFormData(prev => ({ ...prev, priority }))}
      >
        <Text style={[
          styles.priorityText,
          isSelected && styles.priorityTextSelected,
        ]}>
          {label}
        </Text>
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
        <Text style={styles.headerTitle}>Contact</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Contact Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nous contacter</Text>
          <GlassCard style={styles.contactCard}>
            {contactMethods.map((method, index) => (
              <View key={method.id}>
                {renderContactMethod(method)}
                {index < contactMethods.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </GlassCard>
        </View>

        {/* Contact Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Envoyer un message</Text>
          
          <GlassCard style={styles.formCard}>
            {/* User Info */}
            <View style={styles.userInfo}>
              <Text style={styles.userInfoLabel}>De:</Text>
              <Text style={styles.userInfoValue}>
                {user?.name || 'Utilisateur'} ({user?.email || 'email@example.com'})
              </Text>
            </View>
            
            <View style={styles.divider} />
            
            {/* Priority */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Priorité</Text>
              <View style={styles.priorityContainer}>
                {renderPriorityButton('low', 'Faible', '#00b894')}
                {renderPriorityButton('normal', 'Normale', '#0984e3')}
                {renderPriorityButton('high', 'Urgente', '#e17055')}
              </View>
            </View>
            
            {/* Subject */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Sujet *</Text>
              <Input
                placeholder="Décrivez brièvement votre demande"
                value={formData.subject}
                onChangeText={(text) => setFormData(prev => ({ ...prev, subject: text }))}
                style={styles.formInput}
              />
            </View>
            
            {/* Message */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Message *</Text>
              <Input
                placeholder="Décrivez votre problème ou votre question en détail"
                value={formData.message}
                onChangeText={(text) => setFormData(prev => ({ ...prev, message: text }))}
                multiline
                numberOfLines={6}
                style={[styles.formInput, styles.messageInput]}
              />
            </View>
            
            {/* Send Button */}
            <Button
              title={loading ? 'Envoi en cours...' : 'Envoyer le message'}
              onPress={handleSendMessage}
              loading={loading}
              gradient={Colors.gradients.primary}
              style={styles.sendButton}
            />
          </GlassCard>
        </View>

        {/* Additional Info */}
        <View style={styles.section}>
          <GlassCard style={styles.infoCard}>
            <Text style={styles.infoTitle}>💡 Conseils</Text>
            <Text style={styles.infoText}>
              • Soyez précis dans votre description{"\n"}
              • Incluez des captures d'écran si nécessaire{"\n"}
              • Mentionnez votre version de l'application{"\n"}
              • Nous répondons généralement sous 24h
            </Text>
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
  
  sectionTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
  },
  
  contactCard: {
    marginHorizontal: Spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  
  contactMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  
  contactIcon: {
    fontSize: 24,
    marginRight: Spacing.md,
  },
  
  contactInfo: {
    flex: 1,
  },
  
  contactTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  contactSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  contactArrow: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
  },
  
  divider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginLeft: Spacing.lg + 24 + Spacing.md,
  },
  
  formCard: {
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
  },
  
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  
  userInfoLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginRight: Spacing.sm,
  },
  
  userInfoValue: {
    flex: 1,
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
  },
  
  formGroup: {
    marginBottom: Spacing.lg,
  },
  
  formLabel: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  
  formInput: {
    marginBottom: 0,
  },
  
  messageInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  
  priorityContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  
  priorityButton: {
    flex: 1,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  
  priorityText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  priorityTextSelected: {
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.bold,
  },
  
  sendButton: {
    marginTop: Spacing.md,
  },
  
  infoCard: {
    marginHorizontal: Spacing.lg,
    padding: Spacing.lg,
  },
  
  infoTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  
  infoText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
});