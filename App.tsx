import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { initDatabase, seedInitialData } from './services/database/dbHelper';
import { initializeApi } from './services/API/apiClient';
import { SplashScreen } from 'expo-router';
import { Provider as PaperProvider } from 'react-native-paper';
import { useAuthStore } from './store/authStore';

// Keep the splash screen visible while we initialize resources
SplashScreen.preventAutoHideAsync();

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize the app resources
  useEffect(() => {
    async function prepare() {
      try {
        // Initialize the API client
        initializeApi();

        // Initialize the database and seed demo data
        await initDatabase();
        await seedInitialData();

        // Artificially delay for a smoother startup experience
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (e: unknown) {
        console.warn('Initialization error:', e);
        if (e instanceof Error) {
          setError(e.message);
        } else {
          setError('Failed to initialize the app');
        }
      } finally {
        // Tell the application to render
        setIsLoading(false);
        void SplashScreen.hideAsync();
      }
    }

    void prepare();
  }, []);

  if (isLoading) {
    return null; // Still loading, show the splash screen
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ color: 'red', fontSize: 16, marginBottom: 10 }}>Error:</Text>
        <Text style={{ textAlign: 'center' }}>{error}</Text>
      </View>
    );
  }

  return null; // The root layout will render after this component
}

// Wrap the app with necessary providers
function AppWrapper() {
  return (
    <PaperProvider>
      <App />
    </PaperProvider>
  );
}

export default AppWrapper;
