import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, BorderRadius, Spacing, Typography } from '../constants/theme';
import { RootStackParamList, MainTabParamList } from '../types';

const { width } = Dimensions.get('window');

// Import screens
import { HomeScreen } from '../screens/main/HomeScreen';
import { NetworkScreen } from '../screens/main/NetworkScreen';
import { CategoriesScreen } from '../screens/main/CategoriesScreen';
import { WalletScreen } from '../screens/main/WalletScreen';

import { CompanyDetailScreen } from '../screens/main/CompanyDetailScreen';
import { ProductDetailScreen } from '../screens/main/ProductDetailScreen';

import { QRGeneratorScreen } from '../screens/main/QRGeneratorScreen';
import { SubscriptionScreen } from '../screens/main/SubscriptionScreen';
import { FuelTrackerScreen } from '../screens/main/FuelTrackerScreen';
import { ProfileScreen } from '../screens/main/ProfileScreen';
import { QRScannerScreen } from '../screens/main/QRScannerScreen';
import { PaymentsScreen } from '../screens/main/PaymentsScreen';
import { PorteScreen } from '../screens/main/PorteScreen';
import { SettingsScreen } from '../screens/main/SettingsScreen';
import { LanguageScreen } from '../screens/main/LanguageScreen';
import { ThemeScreen } from '../screens/main/ThemeScreen';
import { HelpScreen } from '../screens/main/HelpScreen';
import { ContactScreen } from '../screens/main/ContactScreen';
import { AboutScreen } from '../screens/main/AboutScreen';
import { SecurityScreen } from '../screens/main/SecurityScreen';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Tab Bar Icon Component
const TabIcon: React.FC<{
  name: string;
  focused: boolean;
  icon: string;
}> = ({ name, focused, icon }) => {
  return (
    <View style={styles.tabIconContainer}>
      {focused && (
        <LinearGradient
          colors={['rgba(102, 126, 234, 0.3)', 'rgba(118, 75, 162, 0.3)']}
          style={styles.tabIconBackground}
        />
      )}
      <View style={[styles.tabIconWrapper, focused && styles.tabIconWrapperFocused]}>
        <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
          {icon}
        </Text>
      </View>
      <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
        {name}
      </Text>
    </View>
  );
};

// Main Tab Navigator
const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => (
          <View style={StyleSheet.absoluteFillObject}>
            <LinearGradient
              colors={[
                'rgba(15, 23, 42, 0.95)',
                'rgba(30, 41, 59, 0.95)',
                'rgba(51, 65, 85, 0.95)'
              ]}
              style={StyleSheet.absoluteFillObject}
            />
            <BlurView
              intensity={80}
              tint="dark"
              style={StyleSheet.absoluteFillObject}
            />
          </View>
        ),
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Accueil" focused={focused} icon="🏠" />
          ),
        }}
      />
      <Tab.Screen
        name="Network"
        component={NetworkScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Réseau" focused={focused} icon="🏢" />
          ),
        }}
      />
      <Tab.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Catégories" focused={focused} icon="📂" />
          ),
        }}
      />
      <Tab.Screen
        name="Wallet"
        component={WalletScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Portefeuille" focused={focused} icon="💳" />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="Profil" focused={focused} icon="👤" />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Main Navigator with Stack
export const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        cardStyleInterpolator: ({ current, layouts }) => {
          return {
            cardStyle: {
              transform: [
                {
                  translateX: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.width, 0],
                  }),
                },
              ],
            },
          };
        },
      }}
    >
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen name="CompanyDetail" component={CompanyDetailScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="QRScanner" component={QRScannerScreen} />
      <Stack.Screen name="QRGenerator" component={QRGeneratorScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
      <Stack.Screen name="FuelTracker" component={FuelTrackerScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="Porte" component={PorteScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="Language" component={LanguageScreen} />
      <Stack.Screen name="Theme" component={ThemeScreen} />
      <Stack.Screen name="Help" component={HelpScreen} />
      <Stack.Screen name="Contact" component={ContactScreen} />
      <Stack.Screen name="About" component={AboutScreen} />
      <Stack.Screen name="Security" component={SecurityScreen} />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    height: 85,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'transparent',
    elevation: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    position: 'relative',
    flex: 1,
  },
  
  tabIconBackground: {
    position: 'absolute',
    top: 5,
    left: '50%',
    marginLeft: -25,
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  
  tabIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  
  tabIconWrapperFocused: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.5)',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  
  tabIcon: {
    fontSize: 22,
    opacity: 0.6,
  },
  
  tabIconFocused: {
    opacity: 1,
    textShadowColor: 'rgba(102, 126, 234, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  
  tabLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  
  tabLabelFocused: {
    color: '#ffffff',
    fontWeight: '700',
    textShadowColor: 'rgba(102, 126, 234, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});