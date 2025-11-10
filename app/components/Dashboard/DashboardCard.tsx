import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
// Umetoa kosa la 'ThemedView' - sasa tumia View ya kawaida (You removed ThemedView error - now use standard View)

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  iconName: any; 
  iconColor?: string;
  onPress?: () => void;
  color?: string;
  textColor?: string;
  isLoading?: boolean;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  subtitle,
  iconName,
  iconColor = '#2196F3',
  onPress,
  // Kuweka rangi inayofanana na LoginScreen (kama ulivyoomba [2025-09-24]). #F0F0F0 ni placeholder.
  color = '#F0F0F0', 
  textColor = '#212121',
  isLoading = false,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: color }]}
      onPress={onPress}
      disabled={!onPress || isLoading}
    >
      {/* Kurekebisha: Kutumia View badala ya ThemedView (Fix: Using View instead of ThemedView) */}
      <View style={[styles.iconContainer, { backgroundColor: '#FFFFFF' }]}> 
        <MaterialCommunityIcons name={iconName} size={24} color={iconColor} />
      </View>
      {/* Kurekebisha: Kutumia View badala ya ThemedView (Fix: Using View instead of ThemedView) */}
      <View style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {isLoading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          <Text style={[styles.value, { color: textColor }]} numberOfLines={1}>
            {value}
          </Text>
        )}
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  contentContainer: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: '#757575',
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  subtitle: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  loadingPlaceholder: {
    height: 18,
    width: '60%',
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
  },
});

// FIX 2: Kuongeza default export ili Expo Router iikubali (Add default export for Expo Router)
export default DashboardCard;