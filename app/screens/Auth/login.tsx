import React, { useState } from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Text,
  View, // Tumebadilisha ThemedView na View ya kawaida ili kuzuia makosa
} from 'react-native';
import Toast from 'react-native-toast-message'; 
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import bcrypt from 'bcryptjs';

// Internal Components/Utilities (Bado unaitaji kuweka import hii)
import { ThemedView } from '@/components/themed-view'; 
// REPOSITORY IMPORT
import { userRepository } from '@/services/database/repositories'; 

// --- STYLING CONSTANTS (Exported for reusability) ---
// Rangi ya Background ya Skrini ya Ku-Login
export const LOGIN_BACKGROUND_COLOR = '#121212'; 

const COLORS = {
  LOGIN_SCREEN_BACKGROUND: LOGIN_BACKGROUND_COLOR,
  CARD_BACKGROUND: '#1E1E1E',
  PRIMARY_COLOR: '#03DAC6',
  ACCENT_COLOR: '#BB86FC',
  TEXT_COLOR_HIGH: 'white',
  TEXT_COLOR_LOW: '#A0A0A0',
  INPUT_BORDER: '#3A3A3A',
  BUTTON_TEXT: '#121212',
};

// ... Toast Utility Functions (ShowToastParams, ShowToast, n.k.) ...
// Functions hizi zimeachwa kama zilivyo kwa sababu hazina hitilafu
interface ToastOptions {
  type: 'success' | 'error' | 'info';
  text1: string;
  text2: string;
  position?: 'top' | 'bottom';
  visibilityTime?: number;
}

interface ShowToastParams {
  type: ToastOptions['type'];
  title: string;
  message: string;
}

const showToast = ({ type, title, message }: ShowToastParams): void => {
  const options: ToastOptions = {
    type,
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 4000,
  };
  Toast.show(options);
};


export default function LoginScreen() {
  // Sasa zinatumia string tupu, zikihitaji kujazwa na mtumiaji kutoka database
  const [username, setUsername] = useState(''); 
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      showToast({ type: 'error', title: 'Missing Field', message: 'Please enter both username and password.' });
      return;
    }

    setIsLoading(true);
    try {
      // MANTIKI SAHIHI: Tafuta mtumiaji kwa username kutoka DATABASE
      const user = await userRepository.findByUsername(username); 

      if (!user) {
        // Hili litaonyeshwa ikiwa mtumiaji haonekani kabisa kwenye DB
        showToast({ type: 'error', title: 'Login Failed', message: 'Incorrect username or password.' });
        return;
      }

      // Linganisha password iliyojazwa na password_hash iliyo kwenye DB
      const isMatch = bcrypt.compareSync(password, user.password_hash);

      if (isMatch) {
        // Logi imefanikiwa
        await userRepository.updateLastLogin(user.user_id);
        showToast({ type: 'success', title: 'Success', message: `Welcome back, ${user.name.split(' ')[0]}!` });
        router.replace('/(tabs)');
      } else {
        // Password si sahihi
        showToast({ type: 'error', title: 'Login Failed', message: 'Incorrect username or password.' });
      }
    } catch (error) {
      // Makosa ya Database au Mfumo
      console.error('Login error:', error);
      showToast({ type: 'error', title: 'System Error', message: 'Login failed due to a system or database error.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Tumebakisha ThemedView moja tu nje, huku tukiweka rangi ya background
    <ThemedView style={{ flex: 1, backgroundColor: COLORS.LOGIN_SCREEN_BACKGROUND }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          {/* View ya kawaida badala ya ThemedView */}
          <View style={styles.contentWrapper}> 
            
            {/* LOGO SECTION */}
            <View style={styles.logoContainer}>
              <MaterialCommunityIcons
                name="car-cog"
                size={60}
                color={COLORS.PRIMARY_COLOR}
              />
              <Text style={styles.logoText}>Luhega</Text> 
              <Text style={styles.subLogoText}>
                Auto Spare Ledger
              </Text>
            </View>

            {/* FORM SECTION */}
            <View style={styles.formContainer}>
              <Text style={[styles.welcomeText, { fontSize: 28, fontWeight: 'bold' }]}>
                Welcome Back 👋
              </Text> 
              <Text style={styles.subtitleText}>
                Sign in to continue to your account
              </Text>

              {/* USERNAME INPUT */}
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name="account-circle-outline"
                  size={20}
                  color={COLORS.TEXT_COLOR_LOW}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Username"
                  placeholderTextColor={COLORS.TEXT_COLOR_LOW}
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  keyboardType="default"
                  editable={!isLoading}
                />
              </View>

              {/* PASSWORD INPUT */}
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons
                  name="lock-outline"
                  size={20}
                  color={COLORS.TEXT_COLOR_LOW}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor={COLORS.TEXT_COLOR_LOW}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  <MaterialCommunityIcons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={COLORS.TEXT_COLOR_LOW}
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.forgotPasswordContainer} disabled={isLoading}>
                <Text style={styles.forgotPasswordText}>
                  Forgot Password?
                </Text>
              </TouchableOpacity>

              {/* LOGIN BUTTON */}
              <TouchableOpacity
                style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                onPress={handleLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={COLORS.BUTTON_TEXT} size="small" />
                ) : (
                  <Text style={styles.loginButtonText}>Sign In</Text> 
                )}
              </TouchableOpacity>

              {/* DIVIDER */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text> 
                <View style={styles.dividerLine} />
              </View>

              {/* OTP BUTTON */}
              <TouchableOpacity style={styles.otpButton} disabled={isLoading}>
                <MaterialCommunityIcons
                  name="cellphone-message"
                  size={20}
                  color={COLORS.ACCENT_COLOR}
                />
                <Text style={styles.otpButtonText}>
                  Sign In with OTP
                </Text> 
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>

        {/* FOOTER SECTION */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            Don&apos;t have an account?{' '}
          </Text> 
          <TouchableOpacity disabled={isLoading}>
            <Text style={styles.signUpText}>Contact Admin</Text> 
          </TouchableOpacity>
        </View>

        <Toast /> 
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  // --- CONTAINER & SCROLL ---
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  contentWrapper: {
    backgroundColor: COLORS.LOGIN_SCREEN_BACKGROUND,
  },
  // --- LOGO ---
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: 'transparent', 
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
    color: COLORS.TEXT_COLOR_HIGH,
  },
  subLogoText: {
    fontSize: 16,
    color: COLORS.TEXT_COLOR_LOW,
  },
  // --- FORM ---
  formContainer: {
    paddingHorizontal: 24,
    backgroundColor: 'transparent', 
  },
  welcomeText: {
    marginBottom: 8,
    textAlign: 'center',
    color: COLORS.TEXT_COLOR_HIGH,
  },
  subtitleText: {
    textAlign: 'center',
    marginBottom: 30,
    fontSize: 14,
    color: COLORS.TEXT_COLOR_LOW,
  },
  // --- INPUTS ---
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    height: 55,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderColor: COLORS.INPUT_BORDER,
    backgroundColor: COLORS.CARD_BACKGROUND,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 55,
    fontSize: 16,
    color: COLORS.TEXT_COLOR_HIGH,
  },
  // --- LINKS ---
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    fontWeight: '600',
    color: COLORS.ACCENT_COLOR,
  },
  // --- BUTTONS ---
  loginButton: {
    height: 55,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.PRIMARY_COLOR,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    color: COLORS.BUTTON_TEXT,
    fontWeight: 'bold',
    fontSize: 18,
  },
  otpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 55,
    borderWidth: 2,
    borderRadius: 10,
    borderColor: COLORS.ACCENT_COLOR,
  },
  otpButtonText: {
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 16,
    color: COLORS.ACCENT_COLOR,
  },
  // --- DIVIDER ---
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 30,
    backgroundColor: 'transparent',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.INPUT_BORDER,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.TEXT_COLOR_LOW,
  },
  // --- FOOTER ---
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: COLORS.LOGIN_SCREEN_BACKGROUND,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.TEXT_COLOR_LOW,
  },
  signUpText: {
    fontWeight: 'bold',
    fontSize: 14,
    color: COLORS.ACCENT_COLOR,
  },
});