import React from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Image, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router'; // IMPORTANT: Added router import

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

// RANGI ZA DARK THEME (Zimehifadhiwa)
const LOGIN_SCREEN_BACKGROUND = '#121212';
const CARD_BACKGROUND = '#1E1E1E';
const PRIMARY_COLOR = '#03DAC6'; // Teal
const ACCENT_COLOR = '#BB86FC'; // Purple
const ALERT_COLOR = '#FF4081'; // Pink/Red kwa alerts
const TEXT_COLOR_HIGH = 'white';
const TEXT_COLOR_LOW = '#A0A0A0'; // Kijivu chepesi

// Mock user data
const userData = {
    name: 'John Doe',
    email: 'john.doe@luhega.com',
    role: 'Manager',
    branch: 'Main Store',
    lastActive: '2025-11-06 13:45',
    avatarUrl: null // Placeholder for user avatar
};

// Settings menu items (Zimehifadhiwa)
const menuItems = [
    {
        id: 'account',
        title: 'Account Settings',
        icon: 'cog' as any,
        color: ACCENT_COLOR,
    },
    {
        id: 'notifications',
        title: 'Notifications',
        icon: 'bell' as any,
        color: PRIMARY_COLOR,
        badge: 3,
    },
    {
        id: 'security',
        title: 'Security & Privacy',
        icon: 'shield-check' as any,
        color: '#4CAF50',
    },
    {
        id: 'appearance',
        title: 'Appearance (Theme)',
        icon: 'palette' as any,
        color: '#FF9800',
    },
    {
        id: 'sync',
        title: 'Data Synchronization',
        icon: 'cloud-sync' as any,
        color: '#2196F3',
    },
    {
        id: 'help',
        title: 'Help & Support',
        icon: 'lifebuoy' as any,
        color: '#795548',
    },
];

// Utendaji wa kutengeneza format ya pesa
const formatCurrency = (amount: number): string => {
    if (amount >= 1000) {
        return `TZS ${Math.floor(amount / 1000)}k`;
    }
    return `TZS ${amount}`;
};

export default function ProfileScreen() {
    
    // Function mpya ya Logout
    const handleLogout = () => {
        Alert.alert(
            "Confirm Logout",
            "Are you sure you want to log out of Luhega?",
            [
                {
                    text: "Cancel",
                    style: "cancel"
                },
                { 
                    text: "Logout", 
                    style: 'destructive',
                    onPress: () => {
                        // Logic ya ku-clear token za session hapa...
                        
                        // Kisha, mpeleke mtumiaji kwenye Login screen
                        router.replace('/'); 
                    }
                }
            ]
        );
    };

    return (
        <ScrollView style={[styles.container, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}>
            <ThemedView style={[styles.header, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}>
                <ThemedText style={[styles.titleText, { color: TEXT_COLOR_HIGH }]} type="title">My Profile</ThemedText>
            </ThemedView>

            {/* User Profile Card */}
            <ThemedView style={[styles.profileCard, { backgroundColor: CARD_BACKGROUND, borderColor: '#3A3A3A' }]}>
                <ThemedView style={styles.avatarContainer}>
                    {userData.avatarUrl ? (
                        <Image source={{ uri: userData.avatarUrl }} style={styles.avatar} />
                    ) : (
                        <ThemedView style={[styles.avatarPlaceholder, { backgroundColor: PRIMARY_COLOR }]}>
                            <ThemedText style={styles.avatarText}>
                                {userData.name.split(' ').map(name => name[0]).join('')}
                            </ThemedText>
                        </ThemedView>
                    )}
                </ThemedView>
                
                <ThemedView style={styles.userInfo}>
                    <ThemedText type="defaultSemiBold" style={[styles.userName, { color: TEXT_COLOR_HIGH }]}>{userData.name}</ThemedText>
                    <ThemedText style={[styles.userDetail, { color: TEXT_COLOR_LOW }]}>{userData.email}</ThemedText>
                    
                    <View style={styles.userMeta}>
                        <ThemedView style={[styles.badgeContainer, { backgroundColor: ACCENT_COLOR, borderColor: ACCENT_COLOR }]}>
                            <ThemedText style={[styles.badgeText, { color: LOGIN_SCREEN_BACKGROUND }]}>{userData.role}</ThemedText>
                        </ThemedView>
                        <ThemedText style={[styles.branchText, { color: TEXT_COLOR_LOW }]}>
                            <MaterialCommunityIcons name="storefront-outline" size={12} color={TEXT_COLOR_LOW} /> {userData.branch}
                        </ThemedText>
                    </View>
                </ThemedView>
                <TouchableOpacity style={styles.editButton}>
                    <MaterialCommunityIcons name="pencil-outline" size={24} color={PRIMARY_COLOR} />
                </TouchableOpacity>
            </ThemedView>

            {/* Status Summary */}
            <ThemedView style={[styles.statusCard, { backgroundColor: CARD_BACKGROUND }]}>
                <ThemedView style={styles.statusRow}>
                    <ThemedView style={styles.statusItem}>
                        <ThemedText style={[styles.statusValue, { color: PRIMARY_COLOR }]}>28</ThemedText>
                        <ThemedText style={[styles.statusLabel, { color: TEXT_COLOR_LOW }]}>Sales Today</ThemedText>
                    </ThemedView>
                    
                    <View style={[styles.statusDivider, { backgroundColor: '#3A3A3A' }]} />
                    
                    <ThemedView style={styles.statusItem}>
                        <ThemedText style={[styles.statusValue, { color: PRIMARY_COLOR }]}>152</ThemedText>
                        <ThemedText style={[styles.statusLabel, { color: TEXT_COLOR_LOW }]}>Stock Items</ThemedText>
                    </ThemedView>
                    
                    <View style={[styles.statusDivider, { backgroundColor: '#3A3A3A' }]} />
                    
                    <ThemedView style={styles.statusItem}>
                        <ThemedText style={[styles.statusValue, { color: PRIMARY_COLOR }]}>{formatCurrency(4200000)}</ThemedText>
                        <ThemedText style={[styles.statusLabel, { color: TEXT_COLOR_LOW }]}>Revenue MTD</ThemedText>
                    </ThemedView>
                </ThemedView>
            </ThemedView>

            {/* Settings Menu */}
            <ThemedText type="subtitle" style={[styles.sectionTitle, { color: ACCENT_COLOR }]}>App & Account</ThemedText>
            
            <ThemedView style={[styles.menuCard, { backgroundColor: CARD_BACKGROUND }]}>
                {menuItems.map((item, index) => (
                    <React.Fragment key={item.id}>
                        <TouchableOpacity style={styles.menuItemContainer}>
                            <ThemedView style={styles.menuItem}>
                                <ThemedView style={[styles.menuIconContainer, { backgroundColor: `${item.color}30` }]}>
                                    <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
                                </ThemedView>
                                
                                <ThemedText style={[styles.menuItemText, { color: TEXT_COLOR_HIGH }]}>{item.title}</ThemedText>
                                
                                {item.badge && (
                                    <ThemedView style={[styles.badgeNotification, { backgroundColor: ALERT_COLOR }]}>
                                        <ThemedText style={styles.badgeNotificationText}>{item.badge}</ThemedText>
                                    </ThemedView>
                                )}
                                
                                <MaterialCommunityIcons name="chevron-right" size={20} color={TEXT_COLOR_LOW} />
                            </ThemedView>
                        </TouchableOpacity>
                        
                        {index < menuItems.length - 1 && <View style={[styles.menuDivider, { backgroundColor: '#2C2C2C' }]} />}
                    </React.Fragment>
                ))}
            </ThemedView>
            
            {/* Logout Button: Imeunganishwa na handleLogout */}
            <TouchableOpacity style={[styles.logoutButton, { borderColor: ALERT_COLOR }]} onPress={handleLogout}>
                <MaterialCommunityIcons name="logout" size={20} color={ALERT_COLOR} />
                <ThemedText style={[styles.logoutText, { color: ALERT_COLOR }]}>Logout</ThemedText>
            </TouchableOpacity>

            {/* App Information */}
            <ThemedView style={[styles.appInfoCard, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}>
                <ThemedText style={[styles.appName, { color: TEXT_COLOR_HIGH }]}>Luhega AutoSpare Ledger</ThemedText>
                <ThemedText style={[styles.appVersion, { color: TEXT_COLOR_LOW }]}>Version 1.0.0</ThemedText>
                <ThemedText style={[styles.lastSyncText, { color: '#757575' }]}>
                    Last active: {userData.lastActive.split(' ')[0]}, {userData.lastActive.split(' ')[1]}
                </ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.footerPadding} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
    },
    titleText: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    header: {
        marginBottom: 16,
        paddingTop: 40,
    },
    // --- PROFILE CARD ---
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
    },
    avatarContainer: {
        marginRight: 16,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    avatarPlaceholder: {
        width: 70, 
        height: 70,
        borderRadius: 35,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 20,
        marginBottom: 4,
    },
    userDetail: {
        fontSize: 14,
        marginBottom: 8,
    },
    userMeta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badgeContainer: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 6,
        marginRight: 10,
        borderWidth: 1,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '700',
    },
    branchText: {
        fontSize: 12,
    },
    editButton: {
        padding: 8,
    },
    // --- STATUS SUMMARY ---
    statusCard: {
        borderRadius: 12,
        marginBottom: 20,
        paddingVertical: 18,
        paddingHorizontal: 10,
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusItem: {
        flex: 1,
        alignItems: 'center',
    },
    statusValue: {
        fontSize: 20,
        fontWeight: '900',
        marginBottom: 4,
    },
    statusLabel: {
        fontSize: 12,
        textAlign: 'center',
    },
    statusDivider: {
        width: 1,
        height: 40,
        marginHorizontal: 10,
    },
    // --- SETTINGS MENU ---
    sectionTitle: {
        marginBottom: 12,
        fontSize: 18,
        fontWeight: 'bold',
    },
    menuCard: {
        borderRadius: 12,
        marginBottom: 20,
    },
    menuItemContainer: {
        borderRadius: 12, 
        overflow: 'hidden',
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    menuIconContainer: {
        width: 44, 
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    menuItemText: {
        flex: 1,
        fontSize: 16,
    },
    badgeNotification: {
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    badgeNotificationText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
    },
    menuDivider: {
        height: 1,
        marginLeft: 76, 
    },
    // --- APP INFO ---
    appInfoCard: {
        alignItems: 'center',
        marginBottom: 20,
        paddingVertical: 8,
    },
    appName: {
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 4,
    },
    appVersion: {
        fontSize: 14,
        marginBottom: 4,
    },
    lastSyncText: {
        fontSize: 12,
    },
    // --- LOGOUT ---
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderWidth: 1,
        borderRadius: 10,
        marginBottom: 20,
    },
    logoutText: {
        marginLeft: 8,
        fontWeight: 'bold',
        fontSize: 16,
    },
    footerPadding: {
        height: 30,
    }
});