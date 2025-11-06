import React from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { ThemedView } from '@/components/themed-view';

interface InventorySummaryProps {
  categories: Array<{
    name: string;
    count: number;
    color: string;
  }>;
  isLoading?: boolean;
}

export const InventorySummaryChart: React.FC<InventorySummaryProps> = ({ categories, isLoading = false }) => {
  // Calculate the total count
  const totalCount = categories.reduce((sum, category) => sum + category.count, 0);

  // Map categories to chart data format
  const chartData = categories.map(category => ({
    name: category.name,
    population: category.count,
    color: category.color,
    legendFontColor: '#7F7F7F',
    legendFontSize: 12,
  }));

  return (
    <ThemedView style={styles.container}>
      <Text style={styles.title}>Inventory by Category</Text>
      
      {isLoading ? (
        <ThemedView style={styles.loadingContainer}>
          <Text>Loading chart data...</Text>
        </ThemedView>
      ) : totalCount === 0 ? (
        <ThemedView style={styles.noDataContainer}>
          <Text style={styles.noDataText}>No inventory data available</Text>
        </ThemedView>
      ) : (
        <ThemedView>
          <PieChart
            data={chartData}
            width={Dimensions.get('window').width - 64}
            height={220}
            chartConfig={{
              backgroundColor: '#FFFFFF',
              backgroundGradientFrom: '#FFFFFF',
              backgroundGradientTo: '#FFFFFF',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
          <Text style={styles.totalText}>Total Items: {totalCount}</Text>
        </ThemedView>
      )}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#212121',
  },
  loadingContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  noDataText: {
    color: '#757575',
    fontSize: 16,
  },
  totalText: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default InventorySummaryChart;
