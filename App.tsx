import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import * as Font from 'expo-font';

import { AuthProvider } from './src/hooks';
import { AppNavigator } from './src/navigation';
import { storageService } from './src/services/storageService';
import CustomSplashScreen from './src/screens/SplashScreen';

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App: React.FC = () => {
  const [isReady, setIsReady] = useState(false);
  const [showSplash, setShowSplash] = useState(false);
  const [initialRoute, setInitialRoute] = useState<string | undefined>(undefined);

  useEffect(() => {
    const prepare = async () => {
      try {
        // Load fonts
        await Font.loadAsync({
          // Add custom fonts here if needed
          // 'CustomFont-Regular': require('./assets/fonts/CustomFont-Regular.ttf'),
          // 'CustomFont-Bold': require('./assets/fonts/CustomFont-Bold.ttf'),
        });

        // Check if user has completed onboarding
        const hasCompletedOnboarding = await storageService.getItem('hasCompletedOnboarding');
        
        // Check if user is authenticated
        const userToken = await storageService.getItem('userToken');
        
        // Check if this is the first app launch
        const isFirstLaunch = await storageService.getItem('isFirstLaunch');
        
        // Show splash screen only on first launch
        if (isFirstLaunch === null) {
          setShowSplash(true);
          // Mark that the app has been launched before
          await storageService.setItem('isFirstLaunch', 'false');
          // Simulate minimum splash screen time for better UX
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
        
        // Go directly to Main (Home) after splash screen
        // Skip authentication and onboarding
        setInitialRoute('Main');
      } catch (error) {
        console.warn('Error during app initialization:', error);
        // Default to onboarding if there's an error
        setInitialRoute('Onboarding');
      } finally {
        setIsReady(true);
        await SplashScreen.hideAsync();
      }
    };

    prepare();
  }, []);

  if (!isReady || showSplash) {
    return (
      <CustomSplashScreen 
        onFinish={() => setShowSplash(false)}
      />
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <AuthProvider>
            <NavigationContainer>
              <AppNavigator />
              <StatusBar style="light" backgroundColor="transparent" translucent />
            </NavigationContainer>
          </AuthProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
};

export default App;
