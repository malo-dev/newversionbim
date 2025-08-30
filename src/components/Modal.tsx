import React from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassCard } from './GlassCard';
import { Button } from './Button';
import { Colors, BorderRadius, Typography, Spacing, Shadows } from '../constants/theme';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  showCloseButton?: boolean;
  size?: 'small' | 'medium' | 'large' | 'fullscreen';
  animationType?: 'slide' | 'fade' | 'none';
  transparent?: boolean;
}

interface ConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'danger';
}

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  children,
  showCloseButton = true,
  size = 'medium',
  animationType = 'fade',
  transparent = true,
}) => {
  const modalContentStyle = [
    styles.modalContent,
    styles[size],
  ];

  return (
    <RNModal
      visible={visible}
      transparent={transparent}
      animationType={animationType}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <BlurView
          intensity={20}
          tint="dark"
          style={StyleSheet.absoluteFillObject}
        />
        
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        
        <GlassCard style={modalContentStyle}>
          {title && (
            <View style={styles.header}>
              <Text style={styles.title}>{title}</Text>
              {showCloseButton && (
                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeButton}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          
          <View style={styles.body}>
            {children}
          </View>
        </GlassCard>
      </View>
    </RNModal>
  );
};

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmer',
  cancelText = 'Annuler',
  variant = 'default',
}) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={title}
      size="small"
      showCloseButton={false}
    >
      <Text style={styles.message}>{message}</Text>
      
      <View style={styles.buttonContainer}>
        <Button
          title={cancelText}
          onPress={onClose}
          variant="outline"
          style={styles.button}
        />
        <Button
          title={confirmText}
          onPress={handleConfirm}
          variant={variant === 'danger' ? 'primary' : 'primary'}
          gradient={variant === 'danger' ? Colors.gradients.danger : Colors.gradients.primary}
          style={styles.button}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  
  modalContent: {
    backgroundColor: 'transparent',
    borderRadius: BorderRadius.xl,
    ...Shadows.xl,
    maxHeight: screenHeight * 0.8,
  },
  
  // Sizes
  small: {
    width: screenWidth * 0.8,
    maxWidth: 320,
  },
  
  medium: {
    width: screenWidth * 0.9,
    maxWidth: 400,
  },
  
  large: {
    width: screenWidth * 0.95,
    maxWidth: 500,
  },
  
  fullscreen: {
    width: screenWidth,
    height: screenHeight,
    borderRadius: 0,
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.glass.border,
  },
  
  title: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    flex: 1,
  },
  
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glass.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: Spacing.md,
  },
  
  closeButtonText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.text.secondary,
    fontWeight: Typography.fontWeight.bold,
  },
  
  body: {
    padding: Spacing.lg,
  },
  
  message: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.primary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.md,
    marginBottom: Spacing.lg,
    textAlign: 'center',
  },
  
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  
  button: {
    flex: 1,
  },
});