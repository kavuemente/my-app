import React from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
// ✅ Import ThemedText ili kuepuka matatizo ya theming na nesting
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PieChart } from 'react-native-chart-kit';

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
    legendFontColor: '#7F7F7F', // Rangi hii itaweka legend iendane na muundo wa default
    legendFontSize: 12,
  }));

  // Huu ni muundo wa 'dark mode' unaopaswa kuendana na HomeScreen yako
  const screenWidth = Dimensions.get('window').width;

  return (
    <ThemedView style={styles.container}>
      {/* ✅ REKEBISHO: Tumia ThemedText kwa Title */}
      <ThemedText type="subtitle" style={styles.title}>Inventory by Category</ThemedText>
      
      {isLoading ? (
        <View style={styles.loadingContainer}> 
          {/* ✅ REKEBISHO: Tumia ThemedText kwa Loading Message */}
          <ThemedText>Loading chart data...</ThemedText> 
          <ActivityIndicator size="small" style={{ marginTop: 10 }} color="#BB86FC" />
        </View>
      ) : totalCount === 0 ? (
        <View style={styles.noDataContainer}>
          {/* ✅ REKEBISHO: Tumia ThemedText kwa No Data Message */}
          <ThemedText style={styles.noDataText}>No inventory data available</ThemedText>
        </View>
      ) : (
        <View>
          <PieChart
            data={chartData}
            width={screenWidth - 64} // Upana wa kadi (padding 16 * 2)
            height={220}
            chartConfig={{
              // Setting colors to dark mode friendly
              backgroundColor: '#1E1E1E', 
              backgroundGradientFrom: '#1E1E1E',
              backgroundGradientTo: '#1E1E1E',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`, // Maandishi nyeupe
              labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            absolute
          />
          {/* ✅ REKEBISHO: Tumia ThemedText kwa Total Count */}
          <ThemedText style={styles.totalText}>Total Items: {totalCount}</ThemedText>
        </View>
      )}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12, // Kufanana na kadi kwenye HomeScreen
    padding: 16,
    marginBottom: 20,
    // Rangi ya kadi inakuja kutoka kwa parent component, lakini hapa tunaweka shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6, 
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    // Rangi ya title sasa itatoka kwenye ThemedText/ThemedView
  },
  loadingContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    // Rangi ya background inakuja kutoka kwa parent View/ThemedView
  },
  noDataContainer: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2C2C2C', // Rangi nyeusi kiasi kwa no data
    borderRadius: 8,
  },
  noDataText: {
    color: '#9E9E9E', // Rangi ya kififisha
    fontSize: 16,
  },
  totalText: {
    fontSize: 14,
    color: '#03DAC6', // Rangi ya PRIMARY_COLOR
    textAlign: 'center',
    marginTop: 8,
  },
});

export default InventorySummaryChart;