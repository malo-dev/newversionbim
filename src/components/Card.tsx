import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from './GlassCard';
import { Avatar } from './Avatar';
import { Button } from './Button';
import { Colors, BorderRadius, Typography, Spacing, Shadows } from '../constants/theme';
import { Company, Product } from '../types';

interface CompanyCardProps {
  company: Company;
  onPress: () => void;
  style?: ViewStyle;
  variant?: 'default' | 'compact';
}

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  style?: ViewStyle;
  showPrice?: boolean;
}

export const CompanyCard: React.FC<CompanyCardProps> = ({
  company,
  onPress,
  style,
  variant = 'default',
}) => {
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push('⭐');
    }
    if (hasHalfStar) {
      stars.push('⭐');
    }
    
    return stars.join('');
  };

  if (variant === 'compact') {
    return (
      <GlassCard
        style={[styles.compactCard, style]}
        pressable
        onPress={onPress}
      >
        <View style={styles.compactContent}>
          <Avatar
            source={company.logo}
            name={company.name}
            size="medium"
          />
          <View style={styles.compactInfo}>
            <Text style={styles.compactName} numberOfLines={1}>
              {company.name}
            </Text>
            <Text style={styles.compactCategory} numberOfLines={1}>
              {company.category}
            </Text>
            <View style={styles.ratingContainer}>
              <Text style={styles.rating}>
                {renderStars(company.rating)} {company.rating}
              </Text>
            </View>
          </View>
        </View>
      </GlassCard>
    );
  }

  return (
    <GlassCard
      style={[styles.card, style]}
      pressable
      onPress={onPress}
    >
      <View style={styles.header}>
        <Avatar
          source={company.logo}
          name={company.name}
          size="large"
          showBorder
        />
        <View style={styles.headerInfo}>
          <Text style={styles.name} numberOfLines={2}>
            {company.name}
          </Text>
          <Text style={styles.category}>
            {company.category}
          </Text>
          <Text style={styles.location} numberOfLines={1}>
            📍 {company.location}
          </Text>
        </View>
      </View>
      
      <Text style={styles.description} numberOfLines={2}>
        {company.description}
      </Text>
      
      <View style={styles.footer}>
        <View style={styles.ratingContainer}>
          <Text style={styles.rating}>
            {renderStars(company.rating)} {company.rating}
          </Text>
        </View>
        
        <Button
          title="Voir"
          onPress={onPress}
          variant="glass"
          size="small"
        />
      </View>
    </GlassCard>
  );
};

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  style,
  showPrice = true,
}) => {
  return (
    <GlassCard
      style={[styles.productCard, style]}
      pressable
      onPress={onPress}
    >
      {product.images.length > 0 && (
        <Image
          source={{ uri: product.images[0] }}
          style={styles.productImage}
          resizeMode="cover"
        />
      )}
      
      <View style={styles.productContent}>
        <Text style={styles.productTitle} numberOfLines={2}>
          {product.title}
        </Text>
        
        <Text style={styles.productDescription} numberOfLines={3}>
          {product.description}
        </Text>
        
        {showPrice && (
          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              {product.priceBIM} BIM
            </Text>
          </View>
        )}
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  
  compactCard: {
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  
  header: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
  },
  
  headerInfo: {
    flex: 1,
    marginLeft: Spacing.md,
    justifyContent: 'center',
  },
  
  name: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  category: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[600],
    fontWeight: Typography.fontWeight.medium,
    marginBottom: Spacing.xs,
  },
  
  location: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
  },
  
  description: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.md,
    marginBottom: Spacing.md,
  },
  
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  rating: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.primary,
    fontWeight: Typography.fontWeight.medium,
  },
  
  // Compact variant
  compactContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  compactInfo: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  
  compactName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs / 2,
  },
  
  compactCategory: {
    fontSize: Typography.fontSize.xs,
    color: Colors.primary[600],
    marginBottom: Spacing.xs / 2,
  },
  
  // Product card
  productCard: {
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  
  productImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
  },
  
  productContent: {
    padding: Spacing.md,
  },
  
  productTitle: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.semibold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  productDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: Typography.lineHeight.normal * Typography.fontSize.sm,
    marginBottom: Spacing.sm,
  },
  
  priceContainer: {
    alignItems: 'flex-end',
  },
  
  price: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.primary[600],
  },
});