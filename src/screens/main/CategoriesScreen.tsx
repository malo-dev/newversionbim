import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Circle, Path, Text as SvgText, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { GlassCard, Input, CompanyCard } from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { RootStackParamList, Category, Company } from '../../types';
import { dataService } from '../../services/dataService';

type CategoriesScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Categories'>;

interface CategoryWithStats extends Category {
  companyCount: number;
  averageRating: number;
}

const { width } = Dimensions.get('window');

export const CategoriesScreen: React.FC = () => {
  const navigation = useNavigation<CategoriesScreenNavigationProp>();
  
  const [categories, setCategories] = useState<CategoryWithStats[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryWithStats | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  useEffect(() => {
    loadCategories();
    // Animation d'entrée
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadCategoryCompanies(selectedCategory.id);
    }
  }, [selectedCategory, searchQuery]);

  const loadCategories = async () => {
    try {
      const categoriesData = await dataService.getCategories();
      
      // Add stats to categories
      const categoriesWithStats = await Promise.all(
        categoriesData.map(async (category: Category) => {
          const companiesData = await dataService.getCompanies({
            category: category.name,
            limit: 1000, // Get all to count
          });
          
          const companyCount = companiesData.data.length;
          const averageRating = companyCount > 0 
            ? companiesData.data.reduce((sum, company) => sum + company.rating, 0) / companyCount
            : 0;
          
          return {
            ...category,
            companyCount,
            averageRating,
          };
        })
      );
      
      setCategories(categoriesWithStats);
    } catch (error) {
      console.error('Error loading categories:', error);
      Alert.alert('Erreur', 'Impossible de charger les catégories');
    } finally {
      setLoading(false);
    }
  };

  const loadCategoryCompanies = async (categoryId: string) => {
    try {
      setCompaniesLoading(true);
      const category = categories.find(c => c.id === categoryId);
      if (!category) return;
      
      const companiesData = await dataService.getCompanies({
        category: category.name,
        search: searchQuery,
        limit: 50,
      });
      
      setCompanies(companiesData.data);
    } catch (error) {
      console.error('Error loading category companies:', error);
      Alert.alert('Erreur', 'Impossible de charger les entreprises');
    } finally {
      setCompaniesLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCategories();
    if (selectedCategory) {
      await loadCategoryCompanies(selectedCategory.id);
    }
    setRefreshing(false);
  };

  const selectCategory = (category: CategoryWithStats) => {
    setSelectedCategory(category);
    setSearchQuery('');
  };

  const goBack = () => {
    setSelectedCategory(null);
    setCompanies([]);
    setSearchQuery('');
  };

  const navigateToCompany = (companyId: string) => {
    navigation.navigate('CompanyDetail', { companyId });
  };

  const getCategoryIcon = (categoryName: string): string => {
    const iconMap: { [key: string]: string } = {
      'Hôtellerie': '🏨',
      'Restaurant': '🍽️',
      'Aviation': '✈️',
      'Station services': '⛽',
      'Commerce': '🛍️',
      'Santé': '🏥',
      'Éducation': '🎓',
      'Transport': '🚗',
      'Technologie': '💻',
      'Finance': '💰',
      'Immobilier': '🏠',
      'Sport': '⚽',
      'Beauté': '💄',
      'Automobile': '🚙',
      'Alimentation': '🍎',
      'Mode': '👗',
      'Électronique': '📱',
      'Pharmacie': '💊',
      'Banque': '🏦',
      'Assurance': '🛡️',
      'Télécommunications': '📡',
      'Énergie': '⚡',
      'Agriculture': '🌾',
      'Construction': '🏗️',
      'Média': '📺',
      'Tourisme': '🗺️',
    };
    return iconMap[categoryName] || '🏢';
  };

  const getCategoryDescription = (categoryName: string): string => {
    const descriptionMap: { [key: string]: string } = {
      'Hôtellerie': 'Hôtels, auberges et hébergements',
      'Restaurant': 'Restaurants, cafés et restauration',
      'Aviation': 'Compagnies aériennes et services aéroportuaires',
      'Station services': 'Stations-service et carburants',
      'Commerce': 'Magasins et centres commerciaux',
      'Santé': 'Hôpitaux, cliniques et services médicaux',
      'Éducation': 'Écoles, universités et formation',
      'Transport': 'Transport public et logistique',
      'Technologie': 'IT, développement et innovation',
      'Finance': 'Services financiers et investissement',
      'Immobilier': 'Vente, location et gestion immobilière',
      'Sport': 'Clubs sportifs et équipements',
      'Beauté': 'Salons de beauté et cosmétiques',
      'Automobile': 'Vente et réparation automobile',
      'Alimentation': 'Supermarchés et produits alimentaires',
      'Mode': 'Vêtements et accessoires',
      'Électronique': 'Appareils et équipements électroniques',
      'Pharmacie': 'Pharmacies et produits pharmaceutiques',
      'Banque': 'Services bancaires et crédit',
      'Assurance': 'Assurances et protection',
      'Télécommunications': 'Téléphonie et internet',
      'Énergie': 'Électricité, gaz et énergies renouvelables',
      'Agriculture': 'Agriculture et produits agricoles',
      'Construction': 'BTP et matériaux de construction',
      'Média': 'Médias, publicité et communication',
      'Tourisme': 'Agences de voyage et tourisme',
    };
    return descriptionMap[categoryName] || 'Services et produits divers';
  };

  // Composant graphique en secteurs pour les catégories
  const PieChart = ({ data, size = 120 }: { data: { name: string; value: number; color: string }[]; size?: number }) => {
    const radius = size / 2 - 10;
    const centerX = size / 2;
    const centerY = size / 2;
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    let currentAngle = -90; // Commencer en haut
    
    const createPath = (startAngle: number, endAngle: number) => {
      const start = polarToCartesian(centerX, centerY, radius, endAngle);
      const end = polarToCartesian(centerX, centerY, radius, startAngle);
      const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
      
      return [
        "M", centerX, centerY,
        "L", start.x, start.y,
        "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
        "Z"
      ].join(" ");
    };
    
    const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
      const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
      return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
      };
    };
    
    return (
      <Svg width={size} height={size}>
        <Defs>
          {data.map((item, index) => (
            <SvgLinearGradient key={index} id={`gradient${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={item.color} stopOpacity="1" />
              <Stop offset="100%" stopColor={item.color} stopOpacity="0.7" />
            </SvgLinearGradient>
          ))}
        </Defs>
        {data.map((item, index) => {
          const percentage = (item.value / total) * 100;
          const angle = (percentage / 100) * 360;
          const path = createPath(currentAngle, currentAngle + angle);
          currentAngle += angle;
          
          return (
            <Path
              key={index}
              d={path}
              fill={`url(#gradient${index})`}
              stroke={Colors.glass.border}
              strokeWidth="1"
            />
          );
        })}
        <Circle
          cx={centerX}
          cy={centerY}
          r={radius * 0.6}
          fill={Colors.background.surface}
          stroke={Colors.glass.border}
          strokeWidth="2"
        />
        <SvgText
          x={centerX}
          y={centerY - 5}
          textAnchor="middle"
          fontSize="14"
          fontWeight="bold"
          fill={Colors.text.primary}
        >
          {total}
        </SvgText>
        <SvgText
          x={centerX}
          y={centerY + 12}
          textAnchor="middle"
          fontSize="10"
          fill={Colors.text.secondary}
        >
          Total
        </SvgText>
      </Svg>
    );
  };

  // Composant graphique en barres pour les statistiques
  const BarChart = ({ data, width = 200, height = 100 }: { data: { name: string; value: number; color: string }[]; width?: number; height?: number }) => {
    const maxValue = Math.max(...data.map(item => item.value));
    const barWidth = (width - 40) / data.length;
    const chartHeight = height - 30;
    
    return (
      <Svg width={width} height={height}>
        <Defs>
          {data.map((item, index) => (
            <SvgLinearGradient key={index} id={`barGradient${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor={item.color} stopOpacity="1" />
              <Stop offset="100%" stopColor={item.color} stopOpacity="0.5" />
            </SvgLinearGradient>
          ))}
        </Defs>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * chartHeight;
          const x = 20 + index * barWidth;
          const y = height - 20 - barHeight;
          
          return (
            <React.Fragment key={index}>
              <Path
                d={`M ${x + 5} ${y + barHeight} L ${x + 5} ${y + 5} Q ${x + 5} ${y} ${x + 10} ${y} L ${x + barWidth - 10} ${y} Q ${x + barWidth - 5} ${y} ${x + barWidth - 5} ${y + 5} L ${x + barWidth - 5} ${y + barHeight} Z`}
                fill={`url(#barGradient${index})`}
                stroke={Colors.glass.border}
                strokeWidth="1"
              />
              <SvgText
                x={x + barWidth / 2}
                y={y - 5}
                textAnchor="middle"
                fontSize="10"
                fontWeight="bold"
                fill={Colors.text.primary}
              >
                {item.value}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    );
  };

  const getCategoryGradient = (index: number): [string, string, ...string[]] => {
    const gradients: [string, string, ...string[]][] = [
      Colors.gradients.primary as [string, string, ...string[]],
      Colors.gradients.secondary as [string, string, ...string[]],
      Colors.gradients.accent as [string, string, ...string[]],
      Colors.gradients.success as [string, string, ...string[]],
      Colors.gradients.warning as [string, string, ...string[]],
    ];
    return gradients[index % gradients.length];
  };

  const renderCategoryItem = ({ item, index }: { item: CategoryWithStats; index: number }) => {
    const animatedValue = new Animated.Value(0);
    
    const handlePress = () => {
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(() => selectCategory(item));
    };

    const scale = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 0.95],
    });

    return (
      <Animated.View style={[styles.categoryCard, { transform: [{ scale }] }]}>
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={0.9}
          style={styles.categoryTouchable}
        >
          <GlassCard style={styles.categoryContent}>
            <LinearGradient
              colors={getCategoryGradient(index)}
              style={styles.categoryGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            
            {/* Badge de popularité */}
            {item.companyCount > 10 && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularBadgeText}>🔥</Text>
              </View>
            )}
            
            <View style={styles.categoryDetailHeader}>
              <View style={styles.categoryIconContainer}>
                <Text style={styles.categoryIcon}>
                  {getCategoryIcon(item.name)}
                </Text>
              </View>
              <View style={styles.categoryStats}>
               
             
              </View>
            </View>
            
            <Text style={styles.categoryName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.categoryDescription} numberOfLines={2}>
              {getCategoryDescription(item.name)}
            </Text>
            
            <View style={styles.categoryFooter}>
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <LinearGradient
                    colors={getCategoryGradient(index)}
                    style={[
                      styles.progressFill,
                      { width: `${Math.min((item.companyCount / 20) * 100, 100)}%` }
                    ]}
                  />
                </View>
              </View>
              <View style={styles.arrowContainer}>
                <Text style={styles.categoryArrow}>→</Text>
              </View>
            </View>
          </GlassCard>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderCompanyItem = ({ item }: { item: Company }) => (
    <CompanyCard
      company={item}
      onPress={() => navigateToCompany(item.id)}
      style={styles.companyCard}
    />
  );

  const renderCategoriesView = () => {
    const totalCompanies = categories.reduce((sum, cat) => sum + cat.companyCount, 0);
    const avgRating = categories.length > 0 
      ? categories.reduce((sum, cat) => sum + cat.averageRating, 0) / categories.length 
      : 0;
    
    return (
      <Animated.ScrollView 
        style={[styles.container, { 
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={Colors.text.inverse}
            colors={[Colors.primary[500]]}
          />
        }
      >
        {/* Header avec statistiques */}
        <View style={styles.headerSection}>
          <BlurView intensity={20} style={styles.headerCard}>
            <LinearGradient
              colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
              style={styles.headerContent}
            >
              <Text style={styles.title}>🏢 Catégories</Text>
              <Text style={styles.subtitle}>
                Explorez {totalCompanies} entreprises dans {categories.length} secteurs
              </Text>
              
              {/* Statistiques globales */}
              <View style={styles.statsContainer}>
                <View style={styles.globalStatItem}>
                  <Text style={styles.globalStatValue}>{categories.length}</Text>
                  <Text style={styles.globalStatLabel}>Catégories</Text>
                </View>
                <View style={styles.globalStatItem}>
                  <Text style={styles.globalStatValue}>{totalCompanies}</Text>
                  <Text style={styles.globalStatLabel}>Entreprises</Text>
                </View>
                <View style={styles.globalStatItem}>
                  <Text style={styles.globalStatValue}>
                    {avgRating > 0 ? avgRating.toFixed(1) : 'N/A'}
                  </Text>
                  <Text style={styles.globalStatLabel}>Note moyenne</Text>
                </View>
              </View>
            </LinearGradient>
          </BlurView>
        </View>
        
        {/* Section graphiques */}
        <View style={styles.chartsSection}>
          <BlurView intensity={15} style={styles.chartContainer}>
            <LinearGradient
              colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']} 
              style={styles.chartCard}
            >
              <Text style={styles.chartTitle}>📊 Répartition par catégorie</Text>
              <View style={styles.chartContent}>
                <PieChart 
                  data={categories.slice(0, 5).map((cat, index) => ({
                    name: cat.name,
                    value: cat.companyCount,
                    color: getCategoryGradient(index)[0]
                  }))}
                  size={120}
                />
                <View style={styles.chartLegend}>
                  {categories.slice(0, 5).map((cat, index) => (
                    <View key={cat.id} style={styles.legendItem}>
                      <View style={[styles.legendColor, { backgroundColor: getCategoryGradient(index)[0] }]} />
                      <Text style={styles.legendText} numberOfLines={1}>{cat.name}</Text>
                      <Text style={styles.legendValue}>{cat.companyCount}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </LinearGradient>
          </BlurView>
          
          <BlurView intensity={15} style={styles.chartContainer}>
            <LinearGradient
              colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']} 
              style={styles.chartCard}
            >
              <Text style={styles.chartTitle}>📈 Top 5 catégories</Text>
              <View style={styles.chartContent}>
                <BarChart 
                  data={categories
                    .sort((a, b) => b.companyCount - a.companyCount)
                    .slice(0, 5)
                    .map((cat, index) => ({
                      name: cat.name,
                      value: cat.companyCount,
                      color: getCategoryGradient(index)[1]
                    }))}
                  width={width - 80}
                  height={120}
                />
                <View style={styles.barChartLabels}>
                  {categories
                    .sort((a, b) => b.companyCount - a.companyCount)
                    .slice(0, 5)
                    .map((cat, index) => (
                      <Text key={cat.id} style={styles.barLabel} numberOfLines={1}>
                        {cat.name.substring(0, 8)}...
                      </Text>
                    ))}
                </View>
              </View>
            </LinearGradient>
          </BlurView>
        </View>
        
        {/* Titre des catégories */}
        <View style={styles.categoriesSectionHeader}>
          <Text style={styles.categoriesSectionTitle}>📂 Toutes les catégories</Text>
          <Text style={styles.categoriesSectionSubtitle}>Cliquez sur une catégorie pour explorer</Text>
        </View>
        
        {/* Grille des catégories */}
        <View style={styles.categoriesContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Chargement des catégories...</Text>
            </View>
          ) : categories.length === 0 ? (
            <GlassCard style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>📂</Text>
              <Text style={styles.emptyTitle}>Aucune catégorie</Text>
              <Text style={styles.emptyText}>
                Les catégories seront bientôt disponibles
              </Text>
            </GlassCard>
          ) : (
            <View style={styles.categoriesGrid}>
              {categories.map((item, index) => (
                <View key={item.id} style={styles.categoryWrapper}>
                  {renderCategoryItem({ item, index })}
                </View>
              ))}
            </View>
          )}
        </View>
      </Animated.ScrollView>
    );
  };

  const renderCompaniesView = () => {
    const categoryRating = selectedCategory?.averageRating || 0;
    
    return (
      <Animated.View 
        style={[styles.container, { 
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }]
        }]}
      >
        {/* Header de catégorie amélioré */}
        <BlurView intensity={20} style={styles.categoryHeaderBlur}>
          <LinearGradient
            colors={getCategoryGradient(0)}
            style={styles.categoryHeaderGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.categoryDetailHeader}>
              <TouchableOpacity style={styles.backButton} onPress={goBack}>
                <BlurView intensity={20} style={styles.backButtonBlur}>
                  <Text style={styles.backIcon}>←</Text>
                </BlurView>
              </TouchableOpacity>
              
              <View style={styles.categoryHeaderContent}>
                <View style={styles.categoryTitleContainer}>
                  <Text style={styles.categoryIconLarge}>
                    {getCategoryIcon(selectedCategory!.name)}
                  </Text>
                  <View style={styles.categoryTitleInfo}>
                    <Text style={styles.categoryTitle}>{selectedCategory!.name}</Text>
                    <Text style={styles.categoryDescription}>
                      {getCategoryDescription(selectedCategory!.name)}
                    </Text>
                  </View>
                </View>
                
                {/* Statistiques de la catégorie */}
                <View style={styles.categoryStatsRow}>
                  <View style={styles.categoryStatItem}>
                    <Text style={styles.categoryStatValue}>{companies.length}</Text>
                    <Text style={styles.categoryStatLabel}>Entreprises</Text>
                  </View>
                  {categoryRating > 0 && (
                    <View style={styles.categoryStatItem}>
                      <Text style={styles.categoryStatValue}>{categoryRating.toFixed(1)}</Text>
                      <Text style={styles.categoryStatLabel}>Note moyenne</Text>
                    </View>
                  )}
                  <View style={styles.categoryStatItem}>
                    <Text style={styles.categoryStatValue}>{selectedCategory!.companyCount}</Text>
                    <Text style={styles.categoryStatLabel}>Total</Text>
                  </View>
                </View>
              </View>
            </View>
          </LinearGradient>
        </BlurView>
        
        {/* Barre de recherche améliorée */}
        <View style={styles.searchContainer}>
          <GlassCard style={styles.searchCard}>
            <Input
              placeholder={`Rechercher dans ${selectedCategory!.name}...`}
              value={searchQuery}
              onChangeText={setSearchQuery}
              variant="glass"
              leftIcon={<Text style={styles.searchIcon}>🔍</Text>}
              style={styles.searchInput}
            />
          </GlassCard>
        </View>
        
        <FlatList
          data={companies}
          renderItem={renderCompanyItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.companiesList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              tintColor={Colors.text.inverse}
              colors={[Colors.primary[500]]}
            />
          }
          ListEmptyComponent={
            !companiesLoading ? (
              <GlassCard style={styles.emptyCard}>
                <Text style={styles.emptyIcon}>🏢</Text>
                <Text style={styles.emptyTitle}>Aucune entreprise</Text>
                <Text style={styles.emptyText}>
                  {searchQuery 
                    ? `Aucun résultat pour "${searchQuery}" dans cette catégorie`
                    : 'Aucune entreprise trouvée dans cette catégorie'
                  }
                </Text>
                {searchQuery && (
                  <TouchableOpacity 
                    style={styles.clearSearchButton}
                    onPress={() => setSearchQuery('')}
                  >
                    <Text style={styles.clearSearchText}>Effacer la recherche</Text>
                  </TouchableOpacity>
                )}
              </GlassCard>
            ) : null
          }
        />
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={Colors.gradients.primary as [string, string, ...string[]]}
        style={StyleSheet.absoluteFillObject}
      />
      
      {selectedCategory ? renderCompaniesView() : renderCategoriesView()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  // Nouveau layout en colonne
  columnContainer: {
    flex: 1,
  },
  
  headerSection: {
    marginBottom: Spacing.md,
  },
  
  headerCard: {
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    borderRadius: 16,
    overflow: 'hidden',
  },
  
  headerContent: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  
  title: {
    fontSize: Typography.fontSize.xxl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.inverse,
    opacity: 0.9,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.normal,
  },
  
  // Statistiques globales
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: Spacing.lg,
  },
  
  globalStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  
  globalStatValue: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
  },
  
  globalStatLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.inverse,
    opacity: 0.8,
    marginTop: Spacing.xs,
  },
  
  categoriesSectionHeader: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.sm,
  },
  
  categoriesSectionTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  
  categoriesSectionSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    opacity: 0.8,
  },
  
  // Section graphiques
  chartsSection: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  
  // Styles pour la vue catégorie
  categoryHeaderBlur: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  
  categoryHeaderGradient: {
    paddingTop: 50,
    paddingBottom: Spacing.lg,
  },
  
  categoryDetailHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: Spacing.md,
    overflow: 'hidden',
  },
  
  backButtonBlur: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  
  backIcon: {
    fontSize: 20,
    color: Colors.text.inverse,
    fontWeight: Typography.fontWeight.bold,
  },
  
  categoryHeaderContent: {
    flex: 1,
  },
  
  categoryTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  
  categoryIconLarge: {
    fontSize: 40,
    marginRight: Spacing.md,
  },
  
  categoryTitleInfo: {
    flex: 1,
  },
  
  categoryTitle: {
    fontSize: Typography.fontSize.xl,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
    marginBottom: Spacing.xs,
  },
  
  categoryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  
  categoryStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  
  categoryStatValue: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.inverse,
  },
  
  categoryStatLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.inverse,
    opacity: 0.8,
    marginTop: Spacing.xs,
  },
  
  // Recherche
  searchContainer: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    marginTop: Spacing.md,
  },
  
  searchCard: {
    padding: Spacing.sm,
  },
  
  searchInput: {
    backgroundColor: 'transparent',
  },
  
  searchIcon: {
    fontSize: 16,
  },
  
  // Grille des catégories
  categoriesContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  
  categoryWrapper: {
    width: '48%',
    marginBottom: Spacing.md,
  },
  
  loadingContainer: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  
  loadingText: {
    color: Colors.text.inverse,
    fontSize: Typography.fontSize.md,
    opacity: 0.7,
  },
  
  // Cartes de catégories améliorées
  categoryCard: {
    flex: 1,
    margin: Spacing.xs,
    minHeight: 200,
  },
  
  categoryTouchable: {
    flex: 1,
  },
  
  categoryContent: {
    flex: 1,
    padding: Spacing.lg,
    position: 'relative',
    overflow: 'hidden',
  },
  
  categoryGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 80,
    opacity: 0.4,
    borderRadius: 12,
  },
  
  popularBadge: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: Spacing.xs,
    paddingVertical: 2,
    zIndex: 1,
  },
  
  popularBadgeText: {
    fontSize: 12,
  },
  
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
    zIndex: 1,
  },
  
  categoryIconContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  categoryIcon: {
    fontSize: 20,
  },
  
  categoryStats: {
    alignItems: 'flex-end',
  },
  
  statItem: {
    alignItems: 'center',
    marginBottom: Spacing.xs,
  },
  
  categoryCount: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
  },
  
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  categoryRating: {
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginRight: 2,
  },
  
  starIcon: {
    fontSize: Typography.fontSize.sm,
  },
  
  categoryName: {
    fontSize: Typography.fontSize.md,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
    zIndex: 1,
  },
  
  categoryDescription: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text.secondary,
    lineHeight: Typography.lineHeight.tight,
    flex: 1,
    zIndex: 1,
  },
  
  categoryFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.md,
    zIndex: 1,
  },
  
  progressContainer: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  
  arrowContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  categoryArrow: {
    fontSize: Typography.fontSize.sm,
    color: Colors.primary[500],
    fontWeight: Typography.fontWeight.bold,
  },
  
  // Liste des entreprises
  companiesList: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
    paddingTop: 180, // Espace pour le header fixe
  },
  
  companyCard: {
    marginBottom: Spacing.md,
  },
  
  // États vides améliorés
  emptyCard: {
    margin: Spacing.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  
  emptyIcon: {
    fontSize: 48,
    marginBottom: Spacing.md,
    opacity: 0.6,
  },
  
  emptyTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  
  emptyText: {
    fontSize: Typography.fontSize.md,
    color: Colors.text.secondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeight.normal,
    marginBottom: Spacing.md,
  },
  
  clearSearchButton: {
    backgroundColor: Colors.primary[500],
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    marginTop: Spacing.sm,
  },
  
  clearSearchText: {
    color: Colors.primary[500],
    fontSize: Typography.fontSize.sm,
    fontWeight: Typography.fontWeight.medium,
  },
  
  // Styles pour les graphiques
  chartsSection: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  
  chartContainer: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  
  chartCard: {
    padding: Spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.glass.border,
  },
  
  chartTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  
  chartContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  
  chartLegend: {
    flex: 1,
    marginLeft: Spacing.lg,
    gap: Spacing.xs,
  },
  
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  
  legendText: {
    flex: 1,
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
  },
  
  legendValue: {
    fontSize: Typography.fontSize.xs,
    fontWeight: Typography.fontWeight.bold,
    color: Colors.text.primary,
    minWidth: 25,
    textAlign: 'right',
  },
  
  barChartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: Spacing.xs,
    paddingHorizontal: 20,
  },
  
  barLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.text.secondary,
    textAlign: 'center',
    flex: 1,
  },
});