import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedView } from '@/components/themed-view';

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  iconName: any; // Using any for the icon name due to type constraints
  iconColor?: string;
  onPress?: () => void;
  color?: string;
  isLoading?: boolean;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  subtitle,
  iconName,
  iconColor = '#2196F3',
  onPress,
  color = '#FFFFFF',
  isLoading = false,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: color }]}
      onPress={onPress}
      disabled={!onPress || isLoading}
    >
      <ThemedView style={styles.iconContainer}>
        <MaterialCommunityIcons name={iconName} size={24} color={iconColor} />
      </ThemedView>
      <ThemedView style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {isLoading ? (
          <View style={styles.loadingPlaceholder} />
        ) : (
          <Text style={styles.value} numberOfLines={1}>
            {value}
          </Text>
        )}
        {subtitle && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </ThemedView>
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
    backgroundColor: 'rgba(255,255,255,0.9)',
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

export default DashboardCard;
