import React from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

// Mock user data
const userData = {
  name: 'John Doe',
  email: 'john.doe@luhega.com',
  role: 'Manager',
  branch: 'Main Store',
  lastActive: '2025-11-06 13:45',
  avatarUrl: null // Placeholder for user avatar
};

// Settings menu items
const menuItems = [
  {
    id: 'account',
    title: 'Account Settings',
    icon: 'cog' as any,
    color: '#2196F3',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    icon: 'bell' as any,
    color: '#FF9800',
    badge: 3,
  },
  {
    id: 'security',
    title: 'Security',
    icon: 'shield-check' as any,
    color: '#4CAF50',
  },
  {
    id: 'appearance',
    title: 'Appearance',
    icon: 'palette' as any,
    color: '#9C27B0',
  },
  {
    id: 'sync',
    title: 'Data Synchronization',
    icon: 'sync' as any,
    color: '#607D8B',
  },
  {
    id: 'help',
    title: 'Help & Support',
    icon: 'help-circle' as any,
    color: '#795548',
  },
];

export default function ProfileScreen() {
  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Profile</ThemedText>
      </ThemedView>

      {/* User Profile Card */}
      <ThemedView style={styles.profileCard}>
        <ThemedView style={styles.avatarContainer}>
          {userData.avatarUrl ? (
            <Image source={{ uri: userData.avatarUrl }} style={styles.avatar} />
          ) : (
            <ThemedView style={styles.avatarPlaceholder}>
              <ThemedText style={styles.avatarText}>
                {userData.name.split(' ').map(name => name[0]).join('')}
              </ThemedText>
            </ThemedView>
          )}
        </ThemedView>
        
        <ThemedView style={styles.userInfo}>
          <ThemedText type="defaultSemiBold" style={styles.userName}>{userData.name}</ThemedText>
          <ThemedText style={styles.userDetail}>{userData.email}</ThemedText>
          <ThemedView style={styles.userMeta}>
            <ThemedView style={styles.badgeContainer}>
              <ThemedText style={styles.badgeText}>{userData.role}</ThemedText>
            </ThemedView>
            <ThemedText style={styles.branchText}>{userData.branch}</ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>

      {/* Status Summary */}
      <ThemedView style={styles.statusCard}>
        <ThemedView style={styles.statusRow}>
          <ThemedView style={styles.statusItem}>
            <ThemedText style={styles.statusValue}>28</ThemedText>
            <ThemedText style={styles.statusLabel}>Sales</ThemedText>
          </ThemedView>
          
          <View style={styles.statusDivider} />
          
          <ThemedView style={styles.statusItem}>
            <ThemedText style={styles.statusValue}>152</ThemedText>
            <ThemedText style={styles.statusLabel}>Products</ThemedText>
          </ThemedView>
          
          <View style={styles.statusDivider} />
          
          <ThemedView style={styles.statusItem}>
            <ThemedText style={styles.statusValue}>$4.2k</ThemedText>
            <ThemedText style={styles.statusLabel}>Revenue</ThemedText>
          </ThemedView>
        </ThemedView>
      </ThemedView>

      {/* Settings Menu */}
      <ThemedText type="subtitle" style={styles.sectionTitle}>Settings</ThemedText>
      
      <ThemedView style={styles.menuCard}>
        {menuItems.map((item, index) => (
          <React.Fragment key={item.id}>
            <TouchableOpacity>
              <ThemedView style={styles.menuItem}>
                <ThemedView style={[styles.menuIconContainer, { backgroundColor: `${item.color}20` }]}>
                  <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
                </ThemedView>
                
                <ThemedText style={styles.menuItemText}>{item.title}</ThemedText>
                
                {item.badge && (
                  <ThemedView style={styles.badgeNotification}>
                    <ThemedText style={styles.badgeNotificationText}>{item.badge}</ThemedText>
                  </ThemedView>
                )}
                
                <MaterialCommunityIcons name="chevron-right" size={20} color="#BDBDBD" />
              </ThemedView>
            </TouchableOpacity>
            
            {index < menuItems.length - 1 && <View style={styles.menuDivider} />}
          </React.Fragment>
        ))}
      </ThemedView>
      
      {/* App Information */}
      <ThemedView style={styles.appInfoCard}>
        <ThemedText style={styles.appName}>Luhega AutoSpare Ledger</ThemedText>
        <ThemedText style={styles.appVersion}>Version 1.0.0</ThemedText>
        <ThemedText style={styles.lastSyncText}>Last sync: Today, 12:45 PM</ThemedText>
      </ThemedView>
      
      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton}>
        <MaterialCommunityIcons name="logout" size={20} color="#F44336" />
        <ThemedText style={styles.logoutText}>Logout</ThemedText>
      </TouchableOpacity>
      
      <ThemedView style={styles.footerPadding} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 16,
    paddingTop: 40,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2196F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    marginBottom: 4,
  },
  userDetail: {
    opacity: 0.7,
    marginBottom: 8,
  },
  userMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeContainer: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  badgeText: {
    color: '#2196F3',
    fontSize: 12,
    fontWeight: 'bold',
  },
  branchText: {
    fontSize: 12,
    opacity: 0.7,
  },
  statusCard: {
    borderRadius: 8,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F5F5F5',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusItem: {
    flex: 1,
    alignItems: 'center',
  },
  statusValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statusLabel: {
    fontSize: 12,
    opacity: 0.7,
  },
  statusDivider: {
    width: 1,
    height: '100%',
    backgroundColor: '#E0E0E0',
  },
  sectionTitle: {
    marginBottom: 8,
  },
  menuCard: {
    borderRadius: 8,
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  menuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuItemText: {
    flex: 1,
  },
  badgeNotification: {
    backgroundColor: '#F44336',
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
    backgroundColor: '#E0E0E0',
    marginLeft: 68,
  },
  appInfoCard: {
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  appVersion: {
    opacity: 0.7,
    marginBottom: 4,
  },
  lastSyncText: {
    fontSize: 12,
    opacity: 0.5,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: '#F44336',
    borderRadius: 8,
    marginBottom: 16,
  },
  logoutText: {
    color: '#F44336',
    marginLeft: 8,
    fontWeight: 'bold',
  },
  footerPadding: {
    height: 20,
  }
});
