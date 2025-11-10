// app/_layout.tsx

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router'; 
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, useColorScheme } from 'react-native'; 

// >>> DATABASE INITIALIZATION <<<
import { initDatabase } from '../services/database/dbHelper'; 
import * as SplashScreen from 'expo-splash-screen';

// RANGI ZA DARK THEME
const BACKGROUND_COLOR = '#121212';
const PRIMARY_COLOR = '#007bff'; 

// Prevent the splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // useColorScheme ya React Native imetumika kwa urahisi
  const colorScheme = useColorScheme(); 
  const [dbInitialized, setDbInitialized] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function setupDb() {
      try {
        console.log("DB INITIALIZATION: Waiting for all tables to be created...");
        await initDatabase(); 
        setDbInitialized(true);
      } catch (e) {
        console.error("CRITICAL DB ERROR:", e);
        setError(e as Error);
      } finally {
        SplashScreen.hideAsync();
      }
    }
    setupDb();
  }, []); 

  // 1. Loading State (DB Setup)
  if (!dbInitialized && !error) {
    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={PRIMARY_COLOR} />
            <Text style={styles.loadingText}>Loading data system...</Text>
        </View>
    ); 
  }

  // 2. Error State
  if (error) {
      return (
          <View style={styles.errorContainer}>
              <Text style={styles.errorTitle}>🔴 Database Error 🔴</Text>
              <Text style={styles.errorText}>An error occurred during database setup. Please clear App data/DB File and try again.</Text>
          </View>
      );
  }

  // 3. Success State (DB is Ready)
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Marekebisho HAPA: Tunatumia React Fragment (<>...</>) kama mzizi mmoja */}
      <> 
        <Stack>
          {/* Skrini kuu za App */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          {/* Skrini ya not-found inapaswa kuwepo mwishoni mwa Stack */}
          <Stack.Screen name="+not-found" /> 
        </Stack>
        
        <StatusBar style="auto" />
      </> 
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BACKGROUND_COLOR, 
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: PRIMARY_COLOR,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: BACKGROUND_COLOR,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#FF4D4D', 
  },
  errorText: {
    fontSize: 14,
    color: '#E0E0E0',
    textAlign: 'center',
  },
});