import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  FlatList,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { GlassCard, Button, Avatar, VectorIcon } from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { AuthStackParamList } from '../../types';
import { storageService } from '../../services/storageService';

type OnboardingScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Onboarding'>;

const { width } = Dimensions.get('window');

interface OnboardingSlide {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  gradient: string[];
}

const slides: OnboardingSlide[] = [
  {
    id: '1',
    title: 'Bienvenue dans BIM APP',
    subtitle: 'Votre portefeuille numérique',
    description: 'Gérez vos finances, découvrez des entreprises locales et profitez d\'avantages exclusifs.',
    icon: 'diamond',
    gradient: Colors.gradients.primary,
  },
  {
    id: '2',
    title: 'Réseau d\'entreprises',
    subtitle: 'Découvrez et connectez',
    description: 'Explorez un réseau d\'entreprises locales, leurs produits et services avec des offres spéciales.',
    icon: 'building',
    gradient: Colors.gradients.secondary,
  },
  {
    id: '3',
    title: 'Paiements sécurisés',
    subtitle: 'Payez en toute sécurité',
    description: 'Effectuez des paiements rapides et sécurisés avec QR codes et transferts instantanés.',
    icon: 'shield',
    gradient: Colors.gradients.accent,
  },
  {
    id: '4',
    title: 'Avantages exclusifs',
    subtitle: 'Profitez de réductions',
    description: 'Bénéficiez de réductions sur le carburant, d\'une assurance santé et de nombreux autres avantages.',
    icon: 'gift',
    gradient: Colors.gradients.success,
  },
];

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation<OnboardingScreenNavigationProp>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      const nextIndex = currentIndex + 1;
      flatListRef.current?.scrollToIndex({ index: nextIndex });
      setCurrentIndex(nextIndex);
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const handleFinish = async () => {
    await storageService.setOnboardingCompleted(true);
    navigation.navigate('Login');
  };

  const renderSlide = ({ item, index }: { item: OnboardingSlide; index: number }) => (
    <View style={styles.slide}>
      <LinearGradient
        colors={item.gradient}
        style={StyleSheet.absoluteFillObject}
      />
      
      <View style={styles.slideContent}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <GlassCard style={styles.iconCard}>
            <VectorIcon 
              name={item.icon as any}
              size={60}
              color="#FFFFFF"
              gradient={item.gradient}
            />
          </GlassCard>
        </View>

        {/* Content */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </View>
    </View>
  );

  const renderPagination = () => (
    <View style={styles.pagination}>
      {slides.map((_, index) => {
        const inputRange = [
          (index - 1) * width,
          index * width,
          (index + 1) * width,
        ];

        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [8, 20, 8],
          extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.3, 1, 0.3],
          extrapolate: 'clamp',
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: dotWidth,
                opacity,
              },
            ]}
          />
        );
      })}
    </View>
  );

  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    {
      useNativeDriver: false,
      listener: (event: any) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        const roundIndex = Math.round(index);
        setCurrentIndex(roundIndex);
      },
    }
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyExtractor={(item) => item.id}
      />

      {/* Controls */}
      <View style={styles.controls}>
        {renderPagination()}
        
        <View style={styles.buttons}>
          {currentIndex < slides.length - 1 ? (
            <>
              <Button
                title="Passer"
                onPress={handleSkip}
                variant="glass"
                size="small"
                style={styles.skipButton}
              />
              <Button
                title="Suivant"
                onPress={handleNext}
                gradient={Colors.gradients.primary}
                style={styles.nextButton}
              />
            </>
          ) : (
            <Button
              title="Commencer"
              onPress={handleFinish}
              gradient={Colors.gradients.primary}
              style={styles.finishButton}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.primary,
  },
  
  slide: {
    width,
    flex: 1,
  },
  
  slideContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  
  iconContainer: {
    marginBottom: Spacing.xxl,
  },
  
  iconCard: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  icon: {
    fontSize: 60,
  },
  
  textContainer: {
    alignItems: 'center',
  },
  
  title: {
    fontSize: Typography.fontSize.xxxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  
  subtitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.inverse,
    textAlign: 'center',
    marginBottom: Spacing.md,
    opacity: 0.9,
  },
  
  description: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.inverse,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.lg,
    opacity: 0.8,
    paddingHorizontal: Spacing.md,
  },
  
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  
  dot: {
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.text.inverse,
    marginHorizontal: 4,
  },
  
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  skipButton: {
    flex: 1,
    marginRight: Spacing.md,
  },
  
  nextButton: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  
  finishButton: {
    flex: 1,
  },
});