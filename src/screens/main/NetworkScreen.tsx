import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Animated,
  Dimensions,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Circle, Path, Text as SvgText, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import {
  GlassCard,
  Button,
  Input,
} from '../../components';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { RootStackParamList, Company, Category } from '../../types';
import { dataService } from '../../services/dataService';

type NetworkScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

type ViewMode = 'list' | 'grid';

interface Filters {
  category?: string;
  location?: string;
  rating?: number;
}

interface MockCompany {
  id: string;
  name: string;
  category: string;
  location: string;
  rating: number;
  logo: string;
  description: string;
  verified: boolean;
  memberSince: string;
  totalTransactions: number;
  services?: string[];
  products?: string[];
}

const { width } = Dimensions.get('window');

// Entreprises réelles de Bunia, RDC
const buniaCompanies: MockCompany[] = [
  {
    id: '1',
    name: 'CIRTMSS Bunia',
    category: 'Santé',
    location: 'Bunia, Ituri, RDC',
    rating: 4.8,
    logo: '🏥',
    description: 'Centre Intégré de Recherche et de Traitement Médical Spécialisé. Services hospitaliers complets, assurance santé et soins spécialisés.',
    verified: true,
    memberSince: '2019',
    totalTransactions: 2850,
    services: ['Consultations médicales', 'Chirurgie', 'Assurance santé', 'Laboratoire', 'Pharmacie'],
    products: ['Médicaments', 'Équipements médicaux', 'Assurance maladie']
  },
  {
    id: '2',
    name: 'Reheme Hub',
    category: 'Entrepreneuriat',
    location: 'Bunia, Ituri, RDC',
    rating: 4.9,
    logo: '🚀',
    description: 'Hub d\'entrepreneuriat et d\'innovation. Incubateur pour startups, formation en business et développement économique local.',
    verified: true,
    memberSince: '2020',
    totalTransactions: 1650,
    services: ['Incubation startup', 'Formation business', 'Mentorat', 'Financement', 'Coworking'],
    products: ['Programmes de formation', 'Services de conseil', 'Espaces de travail']
  },
  {
    id: '3',
    name: 'Station Total Bunia',
    category: 'Carburant',
    location: 'Avenue Lumumba, Bunia, RDC',
    rating: 4.5,
    logo: '⛽',
    description: 'Station-service moderne avec carburants de qualité, boutique et services automobiles complets.',
    verified: true,
    memberSince: '2018',
    totalTransactions: 4200,
    services: ['Essence', 'Diesel', 'Lubrifiant', 'Lavage auto', 'Boutique'],
    products: ['Carburants', 'Huiles moteur', 'Accessoires auto', 'Alimentation']
  },
  {
    id: '4',
    name: 'Cobil Oil Bunia',
    category: 'Carburant',
    location: 'Route de l\'Aéroport, Bunia, RDC',
    rating: 4.3,
    logo: '🛢️',
    description: 'Distributeur de carburants et lubrifiants. Services de qualité pour véhicules légers et poids lourds.',
    verified: true,
    memberSince: '2017',
    totalTransactions: 3800,
    services: ['Distribution carburant', 'Lubrifiants', 'Services poids lourds'],
    products: ['Essence', 'Diesel', 'Huiles industrielles', 'Additifs']
  },
  {
    id: '5',
    name: 'Marché Central Bunia',
    category: 'Commerce',
    location: 'Centre-ville, Bunia, RDC',
    rating: 4.2,
    logo: '🏪',
    description: 'Grand marché central avec produits locaux, artisanat, alimentation et services commerciaux diversifiés.',
    verified: true,
    memberSince: '2015',
    totalTransactions: 5600,
    services: ['Vente produits locaux', 'Artisanat', 'Alimentation', 'Textiles'],
    products: ['Produits agricoles', 'Artisanat local', 'Vêtements', 'Électronique']
  },
  {
    id: '6',
    name: 'Banque Commerciale du Congo',
    category: 'Finance',
    location: 'Avenue Mobutu, Bunia, RDC',
    rating: 4.6,
    logo: '🏦',
    description: 'Services bancaires complets: comptes, crédits, transferts d\'argent et services financiers pour particuliers et entreprises.',
    verified: true,
    memberSince: '2016',
    totalTransactions: 3200,
    services: ['Comptes bancaires', 'Crédits', 'Transferts', 'Change', 'Mobile banking'],
    products: ['Comptes épargne', 'Prêts', 'Cartes bancaires', 'Assurance']
  },
  {
    id: '7',
    name: 'Hôtel Bunia Palace',
    category: 'Hôtellerie',
    location: 'Quartier Saio, Bunia, RDC',
    rating: 4.4,
    logo: '🏨',
    description: 'Hôtel moderne avec restaurant, salles de conférence et services d\'hébergement de qualité pour voyageurs d\'affaires.',
    verified: true,
    memberSince: '2019',
    totalTransactions: 1890,
    services: ['Hébergement', 'Restaurant', 'Conférences', 'Wifi', 'Parking'],
    products: ['Chambres', 'Suites', 'Salles de réunion', 'Services traiteur']
  },
  {
    id: '8',
    name: 'Université de Bunia',
    category: 'Éducation',
    location: 'Campus Universitaire, Bunia, RDC',
    rating: 4.7,
    logo: '🎓',
    description: 'Institution d\'enseignement supérieur offrant formations en médecine, ingénierie, économie et sciences sociales.',
    verified: true,
    memberSince: '2014',
    totalTransactions: 2400,
    services: ['Formations supérieures', 'Recherche', 'Bibliothèque', 'Laboratoires'],
    products: ['Diplômes', 'Certificats', 'Formations continues', 'Recherche appliquée']
  }
];

const buniaCategories = [
  'Santé', 'Entrepreneuriat', 'Carburant', 'Commerce', 'Finance', 'Hôtellerie', 'Éducation', 'Transport'
];

// Composant graphique en secteurs pour les catégories
const NetworkPieChart = ({ data, size = 100 }: { data: { name: string; value: number; color: string }[]; size?: number }) => {
  const radius = size / 2 - 8;
  const centerX = size / 2;
  const centerY = size / 2;
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  let currentAngle = -90;
  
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
          <SvgLinearGradient key={index} id={`networkGradient${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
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
            fill={`url(#networkGradient${index})`}
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1"
          />
        );
      })}
      <Circle
        cx={centerX}
        cy={centerY}
        r={radius * 0.5}
        fill="rgba(255,255,255,0.1)"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="1"
      />
      <SvgText
        x={centerX}
        y={centerY - 3}
        textAnchor="middle"
        fontSize="12"
        fontWeight="bold"
        fill="#FFFFFF"
      >
        {total}
      </SvgText>
      <SvgText
        x={centerX}
        y={centerY + 10}
        textAnchor="middle"
        fontSize="8"
        fill="rgba(255,255,255,0.8)"
      >
        Total
      </SvgText>
    </Svg>
  );
};

// Composant graphique linéaire pour les tendances
const NetworkLineChart = ({ data, width = 180, height = 80 }: { data: { name: string; value: number; color: string }[]; width?: number; height?: number }) => {
  const maxValue = Math.max(...data.map(item => item.value));
  const minValue = Math.min(...data.map(item => item.value));
  const range = maxValue - minValue || 1;
  const stepX = (width - 40) / (data.length - 1);
  const chartHeight = height - 20;
  
  const points = data.map((item, index) => {
    const x = 20 + index * stepX;
    const y = height - 10 - ((item.value - minValue) / range) * chartHeight;
    return { x, y, value: item.value };
  });
  
  const pathData = points.map((point, index) => 
    `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
  ).join(' ');
  
  return (
    <Svg width={width} height={height}>
      <Defs>
        <SvgLinearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#667eea" stopOpacity="1" />
          <Stop offset="100%" stopColor="#764ba2" stopOpacity="1" />
        </SvgLinearGradient>
      </Defs>
      <Path
        d={pathData}
        stroke="url(#lineGradient)"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {points.map((point, index) => (
        <Circle
          key={index}
          cx={point.x}
          cy={point.y}
          r="4"
          fill="#FFFFFF"
          stroke="#667eea"
          strokeWidth="2"
        />
      ))}
      {points.map((point, index) => (
        <SvgText
          key={index}
          x={point.x}
          y={point.y - 10}
          textAnchor="middle"
          fontSize="10"
          fontWeight="bold"
          fill="#FFFFFF"
        >
          {point.value}
        </SvgText>
      ))}
    </Svg>
  );
};

export const NetworkScreen: React.FC = () => {
  const navigation = useNavigation<NetworkScreenNavigationProp>();
  
  const [companies, setCompanies] = useState<MockCompany[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<MockCompany[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>({});
  const [selectedCompany, setSelectedCompany] = useState<MockCompany | null>(null);
  const [showCompanyDetails, setShowCompanyDetails] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(50));

  useEffect(() => {
    loadInitialData();
    startAnimations();
  }, []);

  useEffect(() => {
    filterCompanies();
  }, [searchQuery, filters, companies]);

  const startAnimations = () => {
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
  };

  const loadInitialData = async () => {
    try {
      // Simulation d'un délai de chargement
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setCompanies(buniaCompanies);
      setCategories(buniaCategories);
      setFilteredCompanies(buniaCompanies);
    } catch (error) {
      console.error('Error loading network data:', error);
      Alert.alert('Erreur', 'Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  const filterCompanies = () => {
    let filtered = [...companies];

    // Filtrage par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(company =>
        company.name.toLowerCase().includes(query) ||
        company.category.toLowerCase().includes(query) ||
        company.location.toLowerCase().includes(query) ||
        company.description.toLowerCase().includes(query)
      );
    }

    // Filtrage par catégorie
    if (filters.category) {
      filtered = filtered.filter(company => company.category === filters.category);
    }

    // Filtrage par localisation
    if (filters.location) {
      filtered = filtered.filter(company =>
        company.location.toLowerCase().includes(filters.location!.toLowerCase())
      );
    }

    // Filtrage par note
    if (filters.rating) {
      filtered = filtered.filter(company => company.rating >= filters.rating!);
    }

    setFilteredCompanies(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const navigateToCompany = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    if (company) {
      setSelectedCompany(company);
      setShowCompanyDetails(true);
    }
  };

  const applyFilters = (newFilters: Filters) => {
    setFilters(newFilters);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({});
    setShowFilters(false);
  };

  const renderCompanyItem = ({ item, index }: { item: MockCompany; index: number }) => {
    const animatedStyle = {
      opacity: fadeAnim,
      transform: [
        {
          translateY: slideAnim.interpolate({
            inputRange: [0, 50],
            outputRange: [0, 50],
          }),
        },
      ],
    };

    return (
      <Animated.View style={[animatedStyle, { marginBottom: 15 }]}>
        <BlurView intensity={20} tint="light" style={[
          styles.companyCard,
          viewMode === 'grid' && styles.gridCard,
        ]}>
          <LinearGradient
            colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)']}
            style={styles.companyCardContent}
          >
            <View style={styles.companyHeader}>
              <View style={styles.logoContainer}>
                <LinearGradient
                  colors={['#667eea', '#764ba2']}
                  style={styles.logoGradient}
                >
                  <Text style={styles.logoText}>{item.logo}</Text>
                </LinearGradient>
                {item.verified && (
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedIcon}>✓</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.companyInfo}>
                <Text style={styles.companyName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.companyCategory}>{item.category}</Text>
                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingStars}>{'★'.repeat(Math.floor(item.rating))}</Text>
                  <Text style={styles.ratingText}>{item.rating}</Text>
                </View>
              </View>
            </View>
            
            <Text style={styles.companyDescription} numberOfLines={2}>
              {item.description}
            </Text>
            
            <View style={styles.companyFooter}>
              <View style={styles.statsContainer}>
                <Text style={styles.statText}>📍 {item.location}</Text>
                <Text style={styles.statText}>💼 {item.totalTransactions} transactions</Text>
                <Text style={styles.statText}>📅 Membre depuis {item.memberSince}</Text>
              </View>
              
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => navigateToCompany(item.id)}
              >
                <LinearGradient
                  colors={['#667eea', '#764ba2']}
                  style={styles.viewButtonGradient}
                >
                  <Text style={styles.viewButtonText}>Voir</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </BlurView>
      </Animated.View>
    );
  };

  const renderHeader = () => (
    <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.2)', 'rgba(255,255,255,0.1)']}
        style={styles.headerGradient}
      >
        <Text style={styles.title}>🏢 Réseau BimApp</Text>
        <Text style={styles.subtitle}>
          {filteredCompanies.length} entreprise{filteredCompanies.length > 1 ? 's' : ''} disponible{filteredCompanies.length > 1 ? 's' : ''}
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{companies.filter(c => c.verified).length}</Text>
            <Text style={styles.statLabel}>Vérifiées</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{categories.length}</Text>
            <Text style={styles.statLabel}>Catégories</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{companies.reduce((sum, c) => sum + c.totalTransactions, 0)}</Text>
            <Text style={styles.statLabel}>Transactions</Text>
          </View>
        </View>
        
        {/* Section graphiques du réseau */}
        <View style={styles.networkChartsSection}>
          <BlurView intensity={15} style={styles.networkChartContainer}>
            <LinearGradient
              colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.08)']} 
              style={styles.networkChartCard}
            >
              <Text style={styles.networkChartTitle}>📊 Répartition par secteur</Text>
              <View style={styles.networkChartContent}>
                <NetworkPieChart 
                  data={buniaCategories.slice(0, 4).map((cat, index) => {
                    const categoryCompanies = companies.filter(c => c.category === cat);
                    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c'];
                    return {
                      name: cat,
                      value: categoryCompanies.length,
                      color: colors[index % colors.length]
                    };
                  })}
                  size={100}
                />
                <View style={styles.networkChartLegend}>
                  {buniaCategories.slice(0, 4).map((cat, index) => {
                    const categoryCompanies = companies.filter(c => c.category === cat);
                    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c'];
                    return (
                      <View key={cat} style={styles.networkLegendItem}>
                        <View style={[styles.networkLegendColor, { backgroundColor: colors[index % colors.length] }]} />
                        <Text style={styles.networkLegendText} numberOfLines={1}>{cat}</Text>
                        <Text style={styles.networkLegendValue}>{categoryCompanies.length}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </LinearGradient>
          </BlurView>
          
          <BlurView intensity={15} style={styles.networkChartContainer}>
            <LinearGradient
              colors={['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.08)']} 
              style={styles.networkChartCard}
            >
              <Text style={styles.networkChartTitle}>📈 Évolution des notes</Text>
              <View style={styles.networkChartContent}>
                <NetworkLineChart 
                  data={companies.slice(0, 5).map((company, index) => ({
                    name: company.name,
                    value: company.rating,
                    color: '#667eea'
                  }))}
                  width={width - 100}
                  height={80}
                />
              </View>
            </LinearGradient>
          </BlurView>
        </View>
      </LinearGradient>
    </Animated.View>
  );

  const renderSearchAndFilters = () => (
    <Animated.View style={[styles.searchContainer, { opacity: fadeAnim }]}>
      <BlurView intensity={15} tint="light" style={styles.searchBlur}>
        <LinearGradient
          colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.2)']}
          style={styles.searchCard}
        >
          
          
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={styles.filterButton}
              onPress={() => setShowFilters(true)}
            >
              <LinearGradient
                colors={['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.2)']}
                style={styles.filterButtonGradient}
              >
                <Text style={styles.filterButtonText}>🎛️ Filtres</Text>
                {Object.keys(filters).length > 0 && (
                  <View style={styles.filterBadge}>
                    <Text style={styles.filterBadgeText}>{Object.keys(filters).length}</Text>
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>
            
            <View style={styles.viewModeContainer}>
              <TouchableOpacity
                style={[
                  styles.viewModeButton,
                  viewMode === 'list' && styles.viewModeActive,
                ]}
                onPress={() => setViewMode('list')}
              >
                <Text style={styles.viewModeIcon}>☰</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.viewModeButton,
                  viewMode === 'grid' && styles.viewModeActive,
                ]}
                onPress={() => setViewMode('grid')}
              >
                <Text style={styles.viewModeIcon}>⊞</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {Object.keys(filters).length > 0 && (
            <View style={styles.activeFilters}>
              <Text style={styles.activeFiltersText}>Filtres actifs:</Text>
              <View style={styles.filterTags}>
                {filters.category && (
                  <View style={styles.filterTag}>
                    <Text style={styles.filterTagText}>{filters.category}</Text>
                  </View>
                )}
                {filters.location && (
                  <View style={styles.filterTag}>
                    <Text style={styles.filterTagText}>{filters.location}</Text>
                  </View>
                )}
                {filters.rating && (
                  <View style={styles.filterTag}>
                    <Text style={styles.filterTagText}>{filters.rating}+ ⭐</Text>
                  </View>
                )}
                <TouchableOpacity onPress={clearFilters} style={styles.clearButton}>
                  <Text style={styles.clearFilters}>✕ Effacer</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </LinearGradient>
      </BlurView>
    </Animated.View>
  );

  const renderFiltersModal = () => (
    <Modal
      visible={showFilters}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowFilters(false)}
    >
      <BlurView intensity={20} style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={['rgba(255,255,255,0.95)', 'rgba(255,255,255,0.9)']}
            style={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🎛️ Filtres de recherche</Text>
              <TouchableOpacity 
                style={styles.closeButton}
                onPress={() => setShowFilters(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.filtersContent}>
        <Text style={styles.filterSectionTitle}>📂 Catégorie</Text>
        <View style={styles.categoryGrid}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryButton,
                filters.category === category && styles.categoryButtonActive,
              ]}
              onPress={() => setFilters(prev => ({
                ...prev,
                category: prev.category === category ? undefined : category,
              }))}
            >
              <Text style={[
                styles.categoryButtonText,
                filters.category === category && styles.categoryButtonTextActive
              ]}>{category}</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <Text style={styles.filterSectionTitle}>📍 Localisation</Text>
        <View style={styles.locationContainer}>
          <Input
            placeholder="Ville, région..."
            value={filters.location || ''}
            onChangeText={(text) => setFilters(prev => ({ ...prev, location: text }))}
            style={styles.locationInput}
          />
        </View>
        
        <Text style={styles.filterSectionTitle}>⭐ Note minimum</Text>
        <View style={styles.ratingButtons}>
          {[3, 4, 4.5].map((rating) => (
            <TouchableOpacity
              key={rating}
              style={[
                styles.ratingButton,
                filters.rating === rating && styles.ratingButtonActive,
              ]}
              onPress={() => setFilters(prev => ({
                ...prev,
                rating: prev.rating === rating ? undefined : rating,
              }))}
            >
              <Text style={[
                styles.ratingButtonText,
                filters.rating === rating && styles.ratingButtonTextActive
              ]}>{rating}+ ⭐</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <View style={styles.filterActions}>
          <TouchableOpacity
            style={styles.clearAllButton}
            onPress={clearFilters}
          >
            <Text style={styles.clearAllButtonText}>🗑️ Effacer tout</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.applyButton}
            onPress={() => applyFilters(filters)}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              style={styles.applyButtonGradient}
            >
              <Text style={styles.applyButtonText}>✓ Appliquer</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
            </LinearGradient>
          </View>
        </BlurView>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        {/* Premium Night Theme Multi-layer Background - Same as HomeScreen */}
        <LinearGradient
          colors={Colors.gradients.primary as any}
          style={StyleSheet.absoluteFillObject}
        />
        
        {/* Animated Background Elements */}
        <Animated.View 
          style={[
            styles.backgroundCircle1,
            { transform: [{ rotate: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', '360deg']
            }) }] }
          ]}
        >
          <LinearGradient
            colors={Colors.gradients.glass as any}
            style={styles.circle}
          />
        </Animated.View>
        
        <Animated.View 
          style={[
            styles.backgroundCircle2,
            { transform: [{ rotate: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ['360deg', '0deg']
            }) }] }
          ]}
        >
          <LinearGradient
            colors={Colors.gradients.surface as any}
            style={styles.circle}
          />
        </Animated.View>
        
        <View style={styles.loadingContainer}>
          <Animated.View style={[styles.loadingCard, { opacity: fadeAnim }]}>
            <Text style={styles.loadingIcon}>🏢</Text>
            <Text style={styles.loadingText}>Chargement du réseau...</Text>
          </Animated.View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Premium Night Theme Multi-layer Background - Same as HomeScreen */}
      <LinearGradient
        colors={Colors.gradients.primary as any}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Animated Background Elements */}
      <Animated.View 
        style={[
          styles.backgroundCircle1,
          { transform: [{ rotate: fadeAnim.interpolate({
            inputRange: [0, 1],
            outputRange: ['0deg', '360deg']
          }) }] }
        ]}
      >
        <LinearGradient
          colors={Colors.gradients.glass as any}
          style={styles.circle}
        />
      </Animated.View>
      
      <Animated.View 
        style={[
          styles.backgroundCircle2,
          { transform: [{ rotate: fadeAnim.interpolate({
            inputRange: [0, 1],
            outputRange: ['360deg', '0deg']
          }) }] }
        ]}
      >
        <LinearGradient
          colors={Colors.gradients.surface as any}
          style={styles.circle}
        />
      </Animated.View>
      
      <FlatList
        data={filteredCompanies}
        renderItem={renderCompanyItem}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        key={viewMode}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor="white"
            colors={['white']}
          />
        }
        ListHeaderComponent={
          <>
            {renderHeader()}
            {renderSearchAndFilters()}
          </>
        }
        ListEmptyComponent={
          <Animated.View style={[styles.emptyContainer, { opacity: fadeAnim }]}>
            <BlurView intensity={20} tint="light" style={styles.emptyCard}>
              <LinearGradient
                colors={['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.7)']}
                style={styles.emptyCardContent}
              >
                <Text style={styles.emptyIcon}>🔍</Text>
                <Text style={styles.emptyTitle}>Aucune entreprise trouvée</Text>
                <Text style={styles.emptyText}>
                  Essayez de modifier vos critères de recherche ou vos filtres
                </Text>
                <TouchableOpacity
                  style={styles.resetButton}
                  onPress={() => {
                    setSearchQuery('');
                    setFilters({});
                  }}
                >
                  <Text style={styles.resetButtonText}>Réinitialiser les filtres</Text>
                </TouchableOpacity>
              </LinearGradient>
            </BlurView>
          </Animated.View>
        }
      />
      
      {renderFiltersModal()}
      
      {/* Modal de détails d'entreprise */}
        <Modal
          visible={showCompanyDetails}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowCompanyDetails(false)}
        >
          <SafeAreaView style={styles.companyDetailsContainer}>
            <LinearGradient
              colors={Colors.gradients.primary as any}
              style={styles.companyDetailsGradient}
            >
              {/* Header */}
              <View style={styles.companyDetailsHeader}>
                <TouchableOpacity
                  style={styles.closeButtonDetails}
                  onPress={() => setShowCompanyDetails(false)}
                >
                  <Text style={styles.closeButtonText}>✕</Text>
                </TouchableOpacity>
                <Text style={styles.companyDetailsTitle}>Détails de l'entreprise</Text>
                <View style={{ width: 24 }} />
              </View>

              {selectedCompany && (
                <ScrollView style={styles.companyDetailsContent} showsVerticalScrollIndicator={false}>
            {/* Logo et infos principales */}
            <View style={styles.companyMainInfo}>
              <View style={styles.companyLogoContainer}>
                <Text style={styles.companyLogoLarge}>{selectedCompany.logo}</Text>
              </View>
              <Text style={styles.companyNameLarge}>{selectedCompany.name}</Text>
              <Text style={styles.companyCategoryLarge}>{selectedCompany.category}</Text>
              <Text style={styles.companyLocationLarge}>{selectedCompany.location}</Text>
              
              <View style={styles.companyRatingContainer}>
                <View style={styles.ratingStarsLarge}>
                  <Text style={styles.ratingStarsText}>{'★'.repeat(Math.floor(selectedCompany.rating))}</Text>
                </View>
                <Text style={styles.ratingTextLarge}>{selectedCompany.rating}/5</Text>
              </View>
            </View>

            {/* Description */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>📝 Description</Text>
              <Text style={styles.sectionContent}>{selectedCompany.description}</Text>
            </View>

            {/* Services */}
            {selectedCompany.services && selectedCompany.services.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>🛠️ Services</Text>
                <View style={styles.tagsContainer}>
                  {selectedCompany.services.map((service, index) => (
                    <View key={index} style={styles.serviceTag}>
                      <Text style={styles.serviceTagText}>{service}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Produits */}
            {selectedCompany.products && selectedCompany.products.length > 0 && (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>📦 Produits</Text>
                <View style={styles.tagsContainer}>
                  {selectedCompany.products.map((product, index) => (
                    <View key={index} style={styles.productTag}>
                      <Text style={styles.productTagText}>{product}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Informations supplémentaires */}
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>ℹ️ Informations</Text>
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>{selectedCompany.verified ? '✅' : '⏳'}</Text>
                <Text style={styles.infoText}>
                  {selectedCompany.verified ? 'Entreprise vérifiée' : 'En cours de vérification'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📅</Text>
                <Text style={styles.infoText}>Membre depuis {selectedCompany.memberSince}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📈</Text>
                <Text style={styles.infoText}>{selectedCompany.totalTransactions} transactions</Text>
              </View>
            </View>

            {/* Boutons d'action */}
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity style={styles.contactButton}>
                <LinearGradient
                  colors={['#667eea', '#764ba2']}
                  style={styles.contactButtonGradient}
                >
                  <Text style={styles.contactButtonText}>📞 Contacter</Text>
                </LinearGradient>
              </TouchableOpacity>
              <TouchableOpacity style={styles.favoriteButton}>
                <Text style={styles.favoriteButtonText}>❤️ Favoris</Text>
              </TouchableOpacity>
            </View>
         </ScrollView>
              )}
            </LinearGradient>
          </SafeAreaView>
        </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  
  loadingCard: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  
  loadingIcon: {
    fontSize: 48,
    marginBottom: 15,
  },
  
  loadingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  
  listContent: {
    paddingBottom: 100,
  },
  
  header: {
    margin: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  
  headerGradient: {
    padding: 25,
    alignItems: 'center',
  },
  
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    marginBottom: 20,
    textAlign: 'center',
  },
  
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  
  statLabel: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
    marginTop: 2,
  },
  
  searchContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  
  searchBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  
  searchCard: {
    padding: 20,
    borderRadius: 20,
  },
  
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 15,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
    color: 'white',
  },
  
  searchInput: {
    flex: 1,
    color: 'white',
    fontSize: 16,
    paddingVertical: 12,
  },
  
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  filterButton: {
    flex: 1,
    marginRight: 15,
    borderRadius: 12,
    overflow: 'hidden',
  },
  
  filterButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 12,
  },
  
  filterButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  
  filterBadge: {
    backgroundColor: '#ff4757',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  
  filterBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  viewModeContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 3,
  },
  
  viewModeButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 9,
  },
  
  viewModeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  
  viewModeIcon: {
    fontSize: 16,
    color: 'white',
    fontWeight: 'bold',
  },
  
  activeFilters: {
    marginTop: 15,
  },
  
  activeFiltersText: {
    fontSize: 14,
    color: 'white',
    marginBottom: 10,
    fontWeight: '600',
  },
  
  filterTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  
  filterTag: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 5,
  },
  
  filterTagText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },
  
  clearButton: {
    backgroundColor: '#ff4757',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 5,
  },
  
  clearFilters: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  
  // Styles pour le modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  
  modalContainer: {
    width: width * 0.9,
    maxHeight: '80%',
    borderRadius: 20,
    overflow: 'hidden',
  },
  
  modalContent: {
    padding: 20,
  },
  
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  companyCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  
  gridCard: {
    flex: 1,
    marginHorizontal: 5,
  },
  
  companyCardContent: {
    padding: 20,
    borderRadius: 20,
  },
  
  companyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  
  logoContainer: {
    position: 'relative',
    marginRight: 15,
  },
  
  logoGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  
  verifiedBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#2ecc71',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  
  verifiedIcon: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  companyInfo: {
    flex: 1,
  },
  
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  
  companyCategory: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  ratingStars: {
    color: '#ffd700',
    fontSize: 14,
    marginRight: 5,
  },
  
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  
  companyDescription: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 15,
  },
  
  companyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  
  statsContainer: {
    flex: 1,
  },
  
  statText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 3,
  },
  
  viewButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  
  viewButtonGradient: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  
  viewButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  
  emptyContainer: {
    margin: 20,
  },
  
  emptyCard: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  
  emptyCardContent: {
    padding: 40,
    alignItems: 'center',
    borderRadius: 20,
  },
  
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  
  resetButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  
  resetButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  
  filtersContent: {
    padding: 20,
  },
  
  filterSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    marginTop: 20,
  },
  
  locationContainer: {
    marginBottom: 20,
  },
  
  locationInput: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  
  categoryButton: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  
  categoryButtonActive: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  
  categoryButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  
  categoryButtonTextActive: {
    color: 'white',
  },
  
  ratingButtons: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  
  ratingButton: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  
  ratingButtonActive: {
    backgroundColor: '#ffd700',
    borderColor: '#ffd700',
  },
  
  ratingButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  
  ratingButtonTextActive: {
    color: '#333',
  },
  
  filterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
  },
  
  clearAllButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 71, 87, 0.1)',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ff4757',
  },
  
  clearAllButtonText: {
    color: '#ff4757',
    fontWeight: 'bold',
    fontSize: 14,
  },
  
  applyButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    marginLeft: 10,
  },
  
  applyButtonGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: 12,
  },
  
  applyButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  
  // Background animation styles - Same as HomeScreen
  backgroundCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.1,
  },
  
  backgroundCircle2: {
    position: 'absolute',
    bottom: -150,
    left: -150,
    width: 400,
    height: 400,
    borderRadius: 200,
    opacity: 0.08,
  },
  
  circle: {
    flex: 1,
    borderRadius: 200,
  },
  
  // Company Details Modal Styles
   companyDetailsContainer: {
     flex: 1,
   },
   
   companyDetailsGradient: {
     flex: 1,
   },
   
   companyDetailsHeader: {
     flexDirection: 'row',
     alignItems: 'center',
     justifyContent: 'space-between',
     paddingHorizontal: 20,
     paddingVertical: 15,
     borderBottomWidth: 1,
     borderBottomColor: 'rgba(255,255,255,0.2)',
   },
   
   companyDetailsTitle: {
     fontSize: 18,
     fontWeight: 'bold',
     color: Colors.text.primary,
   },
   
   closeButtonDetails: {
     width: 32,
     height: 32,
     borderRadius: 16,
     backgroundColor: 'rgba(255,255,255,0.2)',
     justifyContent: 'center',
     alignItems: 'center',
   },
   
   closeButtonText: {
     fontSize: 18,
     color: Colors.text.primary,
     fontWeight: 'bold',
   },
   
   companyDetailsContent: {
     flex: 1,
     padding: 20,
   },
  
  companyMainInfo: {
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  
  companyLogoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 3,
    borderColor: '#667eea',
  },
  
  companyLogoLarge: {
    fontSize: 48,
  },
  
  companyNameLarge: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  
  companyCategoryLarge: {
    fontSize: 16,
    color: '#667eea',
    fontWeight: '600',
    marginBottom: 5,
  },
  
  companyLocationLarge: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    textAlign: 'center',
  },
  
  companyRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  
  ratingStarsLarge: {
    marginRight: 8,
  },
  
  ratingStarsText: {
    fontSize: 18,
    color: '#ffd700',
  },
  
  ratingTextLarge: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  
  sectionContainer: {
    marginBottom: 25,
  },
  
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  
  sectionContent: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
  },
  
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  
  serviceTag: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#667eea',
  },
  
  serviceTagText: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
  
  productTag: {
    backgroundColor: 'rgba(118, 75, 162, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#764ba2',
  },
  
  productTagText: {
    fontSize: 14,
    color: '#764ba2',
    fontWeight: '600',
  },
  
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  
  infoIcon: {
    fontSize: 16,
    marginRight: 12,
    width: 20,
  },
  
  infoText: {
    fontSize: 16,
    color: '#555',
    flex: 1,
  },
  
  actionButtonsContainer: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 15,
  },
  
  contactButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  
  contactButtonGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: 12,
  },
  
  contactButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  
  favoriteButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 71, 87, 0.1)',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ff4757',
  },
  
  favoriteButtonText: {
    color: '#ff4757',
    fontWeight: 'bold',
    fontSize: 16,
  },
  
  // Styles pour les graphiques du réseau
  networkChartsSection: {
    marginTop: 20,
    gap: 15,
  },
  networkChartContainer: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  networkChartCard: {
    padding: 20,
    borderRadius: 16,
  },
  networkChartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 15,
  },
  networkChartContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  networkChartLegend: {
    flex: 1,
    gap: 8,
  },
  networkLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  networkLegendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  networkLegendText: {
    flex: 1,
    fontSize: 12,
    color: Colors.text.secondary,
    fontWeight: '500',
  },
  networkLegendValue: {
    fontSize: 12,
    color: Colors.text.primary,
    fontWeight: '700',
  },
});