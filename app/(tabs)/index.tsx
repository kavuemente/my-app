import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View, ActivityIndicator, RefreshControl } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { DashboardCard } from '@/app/components/Dashboard/DashboardCard';
import { InventorySummaryChart } from '@/app/components/Dashboard/InventorySummaryChart';

import { sparePartRepository, saleRepository, categoryRepository } from '@/services/database/repositories';
import usePermissions from '@/hooks/usePermissions';

// Dashboard data interface
interface DashboardData {
  recentSales: {
    id: string;
    product_name?: string;
    part_id?: string;
    total_amount: number;
    date: string;
  }[];
  lowStock: {
    id: string;
    name: string;
    quantity: number;
    reorderLevel: number;
    category?: string;
  }[];
  stats: {
    dailySales: number;
    monthToDate: number;
    totalProducts: number;
    pendingOrders: number;
  };
  categories: {
    name: string;
    count: number;
    color: string;
  }[];
}

// Category colors for charts
const CATEGORY_COLORS = {
  Engine: '#FF6384',
  Brakes: '#36A2EB',
  Filtration: '#FFCE56',
  Electrical: '#4BC0C0',
  Suspension: '#9966FF',
  default: '#C9CBCF'
};

export default function HomeScreen() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { isAdmin, hasPermission } = usePermissions();

  // Load dashboard data
  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Get recent sales
      const today = new Date();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
      const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59).toISOString();
      
      // Get sales data
      const monthSales = await saleRepository.getSalesByDateRange(startOfMonth, endOfToday);
      const todaySales = await saleRepository.getSalesByDateRange(today.toISOString().split('T')[0], endOfToday);
      
      // Calculate stats
      const dailySalesTotal = todaySales.reduce((sum, sale) => sum + sale.total_amount, 0);
      const monthSalesTotal = monthSales.reduce((sum, sale) => sum + sale.total_amount, 0);
      
      // Get recent sales with items
      const recentSalesData = [];
      for (const sale of monthSales.slice(0, 5)) { // Get top 5 recent sales
        const saleWithItems = await saleRepository.getSaleWithItems(sale.sale_id);
        if (saleWithItems && saleWithItems.items.length > 0) {
          recentSalesData.push({
            id: sale.sale_id,
            product_name: saleWithItems.items[0].part_id, // We'll replace this with actual name
            part_id: saleWithItems.items[0].part_id,
            total_amount: sale.total_amount,
            date: sale.date
          });
        }
      }
      
      // Get product data
      const allProducts = await sparePartRepository.getAll();
      const lowStockItems = await sparePartRepository.getLowStockParts();
      
      // Get product names for sales
      for (const sale of recentSalesData) {
        if (sale.part_id) {
          const product = allProducts.find(p => p.part_id === sale.part_id);
          if (product) {
            sale.product_name = product.name;
          }
        }
      }
      
      // Get categories for chart
      const categories = await categoryRepository.getAll();
      const categoryCounts: Record<string, number> = {};
      
      // Count products by category
      allProducts.forEach(product => {
        if (!categoryCounts[product.category_id]) {
          categoryCounts[product.category_id] = 0;
        }
        categoryCounts[product.category_id]++;
      });
      
      // Format category data for chart
      const categoryData = Object.keys(categoryCounts).map(catId => {
        const category = categories.find(c => c.category_id === catId);
        const categoryName = category ? category.name : catId.replace('cat_', '');
        
        // Determine color based on category name
        let color = CATEGORY_COLORS.default;
        (Object.keys(CATEGORY_COLORS) as Array<keyof typeof CATEGORY_COLORS>).forEach(key => {
          if (key !== 'default' && categoryName.toLowerCase().includes(key.toLowerCase())) {
            color = CATEGORY_COLORS[key];
          }
        });
        
        return {
          name: categoryName,
          count: categoryCounts[catId],
          color
        };
      });
      
      // Assemble dashboard data
      setDashboardData({
        recentSales: recentSalesData,
        lowStock: lowStockItems.map(item => ({
          id: item.part_id,
          name: item.name,
          quantity: item.quantity,
          reorderLevel: item.reorder_level,
          category: item.category_id
        })),
        stats: {
          dailySales: dailySalesTotal,
          monthToDate: monthSalesTotal,
          totalProducts: allProducts.length,
          pendingOrders: 0, // We'll update this with real data later
        },
        categories: categoryData
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Fallback to sample data if needed
      setDashboardData({
        recentSales: [
          { id: '1', product_name: 'Brake Pad Set', total_amount: 120.00, date: '2025-11-05' },
          { id: '2', product_name: 'Engine Oil Filter', total_amount: 45.50, date: '2025-11-04' },
        ],
        lowStock: [
          { id: '1', name: 'Timing Belt', quantity: 2, reorderLevel: 5 },
          { id: '2', name: 'Air Filter', quantity: 3, reorderLevel: 10 },
        ],
        stats: {
          dailySales: 0,
          monthToDate: 0,
          totalProducts: 0,
          pendingOrders: 0,
        },
        categories: [
          { name: 'Engine Parts', count: 5, color: CATEGORY_COLORS.Engine },
          { name: 'Brake System', count: 3, color: CATEGORY_COLORS.Brakes },
          { name: 'Filtration', count: 2, color: CATEGORY_COLORS.Filtration },
        ]
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };
  
  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <ThemedView style={styles.header}>
        <ThemedText type="title">Luhega Auto Spare</ThemedText>
        <ThemedText>Dashboard Overview</ThemedText>
      </ThemedView>

      {loading && !dashboardData ? (
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <ThemedText style={styles.loadingText}>Loading dashboard data...</ThemedText>
        </ThemedView>
      ) : dashboardData ? (
        <>
          {/* Stats Cards */}
          <View style={styles.statsGrid}>
            <DashboardCard
              title="Today's Sales"
              value={`$${dashboardData.stats.dailySales.toFixed(2)}`}
              iconName="cash-multiple"
              iconColor="#4CAF50"
              color="#E8F5E9"
            />
            
            <DashboardCard
              title="Month to Date"
              value={`$${dashboardData.stats.monthToDate.toFixed(2)}`}
              iconName="calendar-month"
              iconColor="#2196F3"
              color="#E3F2FD"
            />

            <DashboardCard
              title="Total Products"
              value={dashboardData.stats.totalProducts}
              iconName="package-variant"
              iconColor="#FF9800"
              color="#FFF3E0"
            />

            <DashboardCard
              title="Low Stock Items"
              value={dashboardData.lowStock.length}
              iconName="alert-circle"
              iconColor="#F44336"
              color="#FFEBEE"
            />
          </View>

          {/* Charts Section - Admin Only */}
          {isAdmin() && dashboardData.categories.length > 0 && (
            <InventorySummaryChart categories={dashboardData.categories} />
          )}
          
          {/* Recent Sales */}
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Recent Sales</ThemedText>
            {dashboardData.recentSales.length > 0 ? (
              dashboardData.recentSales.map(sale => (
                <ThemedView key={sale.id} style={styles.saleItem}>
                  <View>
                    <ThemedText type="defaultSemiBold">{sale.product_name}</ThemedText>
                    <ThemedText style={styles.dateText}>{sale.date}</ThemedText>
                  </View>
                  <ThemedText type="defaultSemiBold">${sale.total_amount.toFixed(2)}</ThemedText>
                </ThemedView>
              ))
            ) : (
              <ThemedView style={styles.emptyState}>
                <ThemedText>No recent sales to display</ThemedText>
              </ThemedView>
            )}
            {dashboardData.recentSales.length > 0 && hasPermission('sales:read') && (
              <TouchableOpacity
                onPress={() => router.navigate('/screens/Sales/SalesHistory' as any)}
              >
                <ThemedText style={styles.viewAllText}>View All Sales</ThemedText>
              </TouchableOpacity>
            )}
          </ThemedView>

          {/* Low Stock Alert */}
          <ThemedView style={[styles.section, styles.alertSection]}>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="alert-outline" size={20} color="#F44336" />
              <ThemedText type="subtitle">Low Stock Alerts</ThemedText>
            </View>
            {dashboardData.lowStock.length > 0 ? (
              dashboardData.lowStock.map(item => (
                <ThemedView key={item.id} style={styles.lowStockItem}>
                  <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
                  <View style={styles.stockInfo}>
                    <ThemedText>Qty: {item.quantity}</ThemedText>
                    <ThemedText style={styles.reorderLevel}>Reorder: {item.reorderLevel}</ThemedText>
                  </View>
                </ThemedView>
              ))
            ) : (
              <ThemedView style={styles.emptyState}>
                <ThemedText>No low stock items to display</ThemedText>
              </ThemedView>
            )}
          </ThemedView>

          {/* Quick Actions */}
          <ThemedView style={styles.quickActions}>
            {hasPermission('sales:create') && (
              <TouchableOpacity
                onPress={() => router.navigate('/screens/Sales/NewSale' as any)}
              >
                <MaterialCommunityIcons name="cart-plus" size={24} color="#2196F3" />
                <ThemedText style={styles.actionButtonText}>New Sale</ThemedText>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => router.navigate('/screens/Inventory/ScanItem' as any)}
            >
              <MaterialCommunityIcons name="barcode-scan" size={24} color="#4CAF50" />
              <ThemedText style={styles.actionButtonText}>Scan Item</ThemedText>
            </TouchableOpacity>
            {hasPermission('inventory:create') && (
              <TouchableOpacity
                onPress={() => router.navigate('/screens/Inventory/AddItem' as any)}
              >
                <MaterialCommunityIcons name="plus-box" size={24} color="#FF9800" />
                <ThemedText style={styles.actionButtonText}>Add Item</ThemedText>
              </TouchableOpacity>
            )}
          </ThemedView>
        </>
      ) : (
        <ThemedView style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle" size={48} color="#F44336" />
          <ThemedText style={styles.errorText}>Failed to load dashboard data</ThemedText>
          <TouchableOpacity style={styles.retryButton} onPress={loadDashboardData}>
            <ThemedText style={styles.retryButtonText}>Retry</ThemedText>
          </TouchableOpacity>
        </ThemedView>
      )}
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
    opacity: 0.7,
  },
  section: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  alertSection: {
    borderLeftWidth: 4,
    borderLeftColor: '#F44336',
  },
  saleItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dateText: {
    fontSize: 12,
    opacity: 0.6,
  },
  lowStockItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  stockInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  reorderLevel: {
    opacity: 0.6,
  },
  viewAllButton: {
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 8,
  },
  viewAllText: {
    color: '#2196F3',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  actionButton: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 4,
  },
  actionButtonText: {
    marginTop: 4,
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  emptyState: {
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  errorContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    marginTop: 16,
    marginBottom: 24,
    fontSize: 16,
  },
  retryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
  }
});
