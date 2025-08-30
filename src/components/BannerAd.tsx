import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from './GlassCard';
import { Colors, BorderRadius, Typography, Spacing, Shadows } from '../constants/theme';
import { Ad } from '../types';

const { width: screenWidth } = Dimensions.get('window');
const BANNER_WIDTH = screenWidth - (Spacing.lg * 2);
const BANNER_HEIGHT = 160;

interface BannerAdProps {
  ads: Ad[];
  onAdPress: (ad: Ad) => void;
  autoScroll?: boolean;
  autoScrollInterval?: number;
}

interface SingleAdProps {
  ad: Ad;
  onPress: () => void;
  width?: number;
  height?: number;
}

export const BannerAd: React.FC<BannerAdProps> = ({
  ads,
  onAdPress,
  autoScroll = true,
  autoScrollInterval = 3000,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const currentIndex = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const activeAds = (ads || []).filter(ad => ad.active);

  useEffect(() => {
    if (autoScroll && activeAds.length > 1) {
      intervalRef.current = setInterval(() => {
        currentIndex.current = (currentIndex.current + 1) % activeAds.length;
        scrollViewRef.current?.scrollTo({
          x: currentIndex.current * BANNER_WIDTH,
          animated: true,
        });
      }, autoScrollInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [autoScroll, activeAds.length, autoScrollInterval]);

  if (activeAds.length === 0) {
    return null;
  }

  if (activeAds.length === 1) {
    return (
      <View style={styles.container}>
        <SingleAd
          ad={activeAds[0]}
          onPress={() => onAdPress(activeAds[0])}
          width={BANNER_WIDTH}
          height={BANNER_HEIGHT}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const newIndex = Math.round(event.nativeEvent.contentOffset.x / BANNER_WIDTH);
          currentIndex.current = newIndex;
        }}
        style={styles.scrollView}
      >
        {activeAds.map((ad) => (
          <SingleAd
            key={ad.id}
            ad={ad}
            onPress={() => onAdPress(ad)}
            width={BANNER_WIDTH}
            height={BANNER_HEIGHT}
          />
        ))}
      </ScrollView>
      
      {activeAds.length > 1 && (
        <View style={styles.pagination}>
          {activeAds.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === currentIndex.current && styles.paginationDotActive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const SingleAd: React.FC<SingleAdProps> = ({
  ad,
  onPress,
  width = BANNER_WIDTH,
  height = BANNER_HEIGHT,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.9}
      style={[styles.adContainer, { width, height }]}
    >
      <GlassCard style={[styles.adCard, { width, height }]}>
        <Image
          source={{ uri: ad.image }}
          style={[styles.adImage, { width, height }]}
          resizeMode="cover"
        />
        
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.7)']}
          style={styles.gradient}
        />
        
        <View style={styles.adContent}>
          <Text style={styles.adTitle} numberOfLines={2}>
            {ad.title}
          </Text>
          <Text style={styles.adDescription} numberOfLines={2}>
            {ad.description}
          </Text>
        </View>
        
        <View style={styles.adBadge}>
          <Text style={styles.adBadgeText}>Pub</Text>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
  },
  
  scrollView: {
    flexGrow: 0,
  },
  
  adContainer: {
    marginHorizontal: Spacing.lg,
  },
  
  adCard: {
    overflow: 'hidden',
    position: 'relative',
  },
  
  adImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    borderRadius: BorderRadius.lg,
  },
  
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    borderBottomLeftRadius: BorderRadius.lg,
    borderBottomRightRadius: BorderRadius.lg,
  },
  
  adContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.md,
    zIndex: 2,
  },
  
  adTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    marginBottom: Spacing.xs,
  },
  
  adDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.inverse,
    opacity: 0.9,
  },
  
  adBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: Colors.primary[500],
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    zIndex: 3,
  },
  
  adBadgeText: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
  },
  
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.glass.border,
    marginHorizontal: 4,
  },
  
  paginationDotActive: {
    backgroundColor: Colors.primary[500],
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});