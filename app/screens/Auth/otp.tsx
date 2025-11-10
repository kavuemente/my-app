import React, { useState, useRef } from 'react';
import { StyleSheet, View, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

// DARK THEME COLORS (Maintained)
const LOGIN_SCREEN_BACKGROUND = '#121212'; // Background color
const CARD_BACKGROUND = '#1E1E1E';         // Card/Input background
const PRIMARY_COLOR = '#03DAC6';           // Teal (Button color)
const ACCENT_COLOR = '#BB86FC';            // Purple (Link/Accent color)
const TEXT_COLOR_HIGH = 'white';           // High-contrast text
const TEXT_COLOR_LOW = '#A0A0A0';          // Low-contrast text
const INPUT_BORDER = '#3A3A3A';             // Input border color

export default function OTPScreen() {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [isLoading, setIsLoading] = useState(false);
    const inputRefs = useRef<(TextInput | null)[]>([null, null, null, null, null, null]);

    const handleOtpChange = (value: string, index: number) => {
        if (isLoading) return;

        if (value.length > 1) {
            // Handle pasting multiple digits (e.g., from SMS)
            const pastedOtp = value.split('').slice(0, 6);
            const newOtp = [...otp];
            
            for (let i = 0; i < pastedOtp.length && index + i < 6; i++) {
                newOtp[index + i] = pastedOtp[i];
            }
            
            setOtp(newOtp);
            
            // Move focus to the appropriate input
            const nextIndex = Math.min(index + pastedOtp.length, 5);
            inputRefs.current[nextIndex]?.focus();
        } else {
            // Single digit input
            const newOtp = [...otp];
            newOtp[index] = value;
            setOtp(newOtp);
            
            // Move focus to next input if this one is filled
            if (value !== '' && index < 5) {
                inputRefs.current[index + 1]?.focus();
            }
        }
    };

    const handleKeyPress = (key: string, index: number) => {
        if (key === 'Backspace' && index > 0 && otp[index] === '') {
            // Move to previous input on backspace if current input is empty
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = () => {
        const otpCode = otp.join('');
        if (otpCode.length !== 6) {
            Alert.alert('Invalid OTP', 'Please enter the full 6-digit verification code.');
            return;
        }

        setIsLoading(true);
        
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);

            // Simple verification check (e.g., if OTP is '123456')
            if (otpCode === '123456') {
                 // Navigate to the main app
                 router.replace('/(tabs)');
            } else {
                 Alert.alert('Verification Failed', 'The code you entered is incorrect. Please try again.');
            }
        }, 1500);
    };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}
        >
            <ThemedView style={[styles.header, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton} disabled={isLoading}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={ACCENT_COLOR} />
                </TouchableOpacity>
                <ThemedText style={[styles.logoText, { color: TEXT_COLOR_HIGH }]}>Luhega</ThemedText>
            </ThemedView>

            <ThemedView style={[styles.contentContainer, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}>
                <ThemedText type="subtitle" style={[styles.title, { color: TEXT_COLOR_HIGH }]}>Verify Code</ThemedText>
                <ThemedText style={[styles.subtitle, { color: TEXT_COLOR_LOW }]}>Enter the 6-digit code sent to your phone number</ThemedText>

                <ThemedView style={styles.otpContainer}>
                    {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            ref={(el) => { inputRefs.current[index] = el; }}
                            style={[
                                styles.otpInput, 
                                { 
                                    borderColor: INPUT_BORDER,
                                    backgroundColor: CARD_BACKGROUND,
                                    color: TEXT_COLOR_HIGH, 
                                }
                            ]}
                            value={digit}
                            onChangeText={(value) => handleOtpChange(value, index)}
                            onKeyPress={({ nativeEvent: { key } }) => handleKeyPress(key, index)}
                            keyboardType="numeric"
                            maxLength={1}
                            autoFocus={index === 0}
                            selectTextOnFocus
                            editable={!isLoading}
                        />
                    ))}
                </ThemedView>

                {/* Verify Button */}
                <TouchableOpacity 
                    style={[styles.verifyButton, { backgroundColor: PRIMARY_COLOR }, isLoading && styles.verifyButtonDisabled]} 
                    onPress={handleVerify}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color={LOGIN_SCREEN_BACKGROUND} size="small" />
                    ) : (
                        <ThemedText style={styles.verifyButtonText}>Verify & Continue</ThemedText>
                    )}
                </TouchableOpacity>

                {/* Resend Link */}
                <ThemedView style={styles.resendContainer}>
                    <ThemedText style={[styles.resendText, { color: TEXT_COLOR_LOW }]}>Didn&apos;t receive a code?</ThemedText>
                    <TouchableOpacity disabled={isLoading}>
                        <ThemedText style={[styles.resendButton, { color: ACCENT_COLOR }]}>Resend Code</ThemedText>
                    </TouchableOpacity>
                </ThemedView>
            </ThemedView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 24, // Consistent padding
        paddingBottom: 20,
    },
    backButton: {
        marginRight: 16,
    },
    logoText: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    contentContainer: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
        alignItems: 'center', // Center content horizontally
    },
    title: {
        fontSize: 28, // Made slightly bigger
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        textAlign: 'center',
        marginBottom: 50, // More spacing
        fontSize: 14,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: 350, // Constrain width for better look
        marginBottom: 50,
    },
    otpInput: {
        width: 45,
        height: 55,
        borderWidth: 1,
        borderRadius: 10,
        textAlign: 'center',
        fontSize: 24, // Bigger font size
        fontWeight: 'bold',
    },
    verifyButton: {
        height: 55,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%', // Full width
    },
    verifyButtonDisabled: {
        opacity: 0.6,
    },
    verifyButtonText: {
        color: LOGIN_SCREEN_BACKGROUND, // Dark text on light button
        fontWeight: 'bold',
        fontSize: 18,
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 15,
        gap: 8,
    },
    resendText: {
        fontSize: 14,
    },
    resendButton: {
        fontWeight: 'bold',
        fontSize: 14,
    },
});