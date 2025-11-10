import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View, ActivityIndicator, RefreshControl, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

// RANGI ZA MANDHARI MEUSI (DARK THEME)
const LOGIN_SCREEN_BACKGROUND = '#121212'; // Background nyeusi safi (Kama ulivyoomba)
const CARD_BACKGROUND = '#1E1E1E'; // Rangi ya kadi
const PRIMARY_COLOR = '#03DAC6'; // Teal safi kwa accents (Taa ya kwanza)
const ACCENT_COLOR = '#BB86FC'; // Rangi ya zambarau iliyokolea (Taa ya pili)

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { DashboardCard } from '@/app/components/Dashboard/DashboardCard';
import { InventorySummaryChart } from '@/app/components/Dashboard/InventorySummaryChart';

// Import services and hooks
import { sparePartRepository, saleRepository, categoryRepository } from '@/services/database/repositories';
import usePermissions from '@/hooks/usePermissions';

// ✅ INTERFACE MPYA: Hii inafafanua nini hook ya 'usePermissions' inarudisha.
interface PermissionsHook {
    isAdmin: () => boolean;
    hasPermission: (perm: string) => boolean;
}

// INTERFACE YA DATA YA DASHBOARD
interface DashboardData {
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
    default: '#B0B0B0'
};

export default function HomeScreen() {
    const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Mock permissions for safe usage (Au tumia hook halisi)
    // ✅ MAREKEBISHO 1: Tumia PermissionsHook kufafanua aina ya mockPermissions
    const mockPermissions: PermissionsHook = { 
        isAdmin: () => true, 
        hasPermission: (perm: string) => true
    };
    
    // ✅ MAREKEBISHO 2: Tumia PermissionsHook kufafanua aina ya kiasi cha permissions
    const permissions: PermissionsHook = typeof usePermissions === 'function' ? usePermissions() : mockPermissions;
    
    // ✅ Hapa sasa, TypeScript inajua 'permissions' ina 'isAdmin' na 'hasPermission'.
    const { isAdmin, hasPermission } = permissions; 

    // ✅ LOGIC YA DASHBOARD DATA ILIYOSAFISHWA
    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // Logic ya kupata data za mauzo na hesabu
            const today = new Date();
            const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
            const endOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59).toISOString();
            
            const monthSales = await saleRepository.getSalesByDateRange(startOfMonth, endOfToday);
            const todaySales = await saleRepository.getSalesByDateRange(today.toISOString().split('T')[0], endOfToday);
            
            const dailySalesTotal = todaySales.reduce((sum, sale) => sum + sale.total_amount, 0);
            const monthSalesTotal = monthSales.reduce((sum, sale) => sum + sale.total_amount, 0);
            
            const allProducts = await sparePartRepository.getAll();
            const categories = await categoryRepository.getAll();
            
            // Logic ya kuhesabu makundi (categories)
            const categoryCounts: Record<string, number> = {};
            allProducts.forEach((product: any) => { 
                if (!categoryCounts[product.category_id]) {
                    categoryCounts[product.category_id] = 0;
                }
                categoryCounts[product.category_id]++;
            });
            
            const categoryData = Object.keys(categoryCounts).map(catId => {
                const category = categories.find((c: any) => c.category_id === catId); 
                const categoryName = category ? category.name : catId.replace('cat_', '');
                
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
                stats: {
                    dailySales: dailySalesTotal,
                    monthToDate: monthSalesTotal,
                    totalProducts: allProducts.length,
                    pendingOrders: 0, // Inahitaji logic ya Procurement
                },
                categories: categoryData
            });
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            // Fallback to minimal sample data bila Sales/Low Stock details
            setDashboardData({
                stats: {
                    dailySales: 120.00, 
                    monthToDate: 5000.00, 
                    totalProducts: 150, 
                    pendingOrders: 5, 
                },
                categories: [
                    { name: 'Engine Parts', count: 5, color: CATEGORY_COLORS.Engine },
                    { name: 'Brake System', count: 3, color: CATEGORY_COLORS.Brakes },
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
    
    // Utendaji wa kutengeneza format ya pesa
    const formatCurrency = (amount: number): string => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'TZS', // au USD, n.k.
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Quick Action data
    const quickActionsData = [
        { 
            name: 'New Sale', 
            icon: 'cart-plus', 
            color: PRIMARY_COLOR, 
            route: '/screens/Sales/PointOfSale',
            permission: 'sales:create' 
        },
        { 
            name: 'Add Item', 
            icon: 'plus-box', 
            color: ACCENT_COLOR, 
            route: '/screens/Inventory/AddItem', 
            permission: 'inventory:create' 
        },
        { 
            name: 'View Inventory', 
            icon: 'archive', 
            color: '#4CAF50', // Kijani
            route: '/screens/Inventory/AllItems', 
            permission: 'inventory:read' 
        },
        { 
            name: 'Create PO', 
            icon: 'truck-fast', 
            color: '#FF4081', // Pink
            route: '/screens/Procurement/NewPO', 
            permission: 'procurement:create' 
        },
    ];

    return (
        <ScrollView 
            style={[styles.container, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]} 
            refreshControl={
                <RefreshControl 
                    refreshing={refreshing} 
                    onRefresh={onRefresh} 
                    tintColor="#FFFFFF" 
                />
            }
        >
            <ThemedView style={[styles.header, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}> 
                <ThemedText style={[styles.appTitle, { color: 'white' }]} type="title">Luhega Auto Spare</ThemedText>
                <ThemedText style={[styles.appSubtitle, { color: 'white' }]}>Dashboard Overview</ThemedText>
            </ThemedView>
            
            <View style={styles.content}>
                {loading && !dashboardData ? (
                    <ThemedView style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
                    </ThemedView>
                ) : dashboardData ? (
                    <View>
                        {/* Quick Actions */}
                        <ThemedView style={[styles.quickActions, styles.cardShadow, { backgroundColor: CARD_BACKGROUND }]}>
                            {quickActionsData.filter(action => hasPermission(action.permission)).map((action, index) => (
                                <TouchableOpacity
                                    key={index}
                                    style={styles.actionButton} 
                                    onPress={() => router.navigate(action.route as any)}
                                >
                                    <MaterialCommunityIcons name={action.icon as any} size={28} color={action.color} />
                                    <ThemedText style={[styles.actionButtonText, { color: 'white', opacity: 1 }]}>{action.name}</ThemedText>
                                </TouchableOpacity>
                            ))}
                        </ThemedView>
                        
                        {/* Stats Cards */}
                        <View style={styles.statsGrid}>
                            <DashboardCard
                                title="Daily Sales"
                                value={formatCurrency(dashboardData.stats.dailySales)}
                                iconName="cash-multiple"
                                iconColor="#4CAF50"
                                color={CARD_BACKGROUND}
                                textColor="#FFFFFF"
                            />
                            
                            <DashboardCard
                                title="Month Total"
                                value={formatCurrency(dashboardData.stats.monthToDate)}
                                iconName="calendar-month"
                                iconColor={PRIMARY_COLOR}
                                color={CARD_BACKGROUND}
                                textColor="#FFFFFF"
                            />

                            <DashboardCard
                                title="Total Products"
                                value={String(dashboardData.stats.totalProducts)} 
                                iconName="package-variant"
                                iconColor={ACCENT_COLOR}
                                color={CARD_BACKGROUND}
                                textColor="#FFFFFF"
                            />

                            <DashboardCard
                                title="Pending Orders"
                                value={String(dashboardData.stats.pendingOrders)}
                                iconName="truck-delivery"
                                iconColor="#FF4081" 
                                color={CARD_BACKGROUND}
                                textColor="#FFFFFF"
                            />
                        </View>

                        {/* Charts Section - Admin Only */}
                        {isAdmin() && dashboardData.categories.length > 0 && (
                            <ThemedView style={[styles.chartSection, styles.cardShadow, { backgroundColor: CARD_BACKGROUND }]}>
                                <ThemedText type="subtitle" style={[styles.sectionTitle, { color: 'white' }]}>Inventory Breakdown</ThemedText>
                                <InventorySummaryChart categories={dashboardData.categories} />
                            </ThemedView>
                        )}
                        
                    </View> 
                ) : (
                    <ThemedView style={styles.errorContainer}>
                        <MaterialCommunityIcons name="alert-circle" size={48} color="#FF4081" />
                        <ThemedText style={{ marginTop: 10, color: 'white' }}>Failed to load dashboard data</ThemedText>
                        <TouchableOpacity style={styles.retryButton} onPress={loadDashboardData}>
                            <ThemedText style={styles.retryButtonText}>Retry</ThemedText>
                        </TouchableOpacity>
                    </ThemedView>
                )}
            </View>
        </ScrollView>
    );
}

// --- STYLESHEET ILIYOBUNIWA KWA DARK THEME ---

const styles = StyleSheet.create({
    // --- Global Styles ---
    container: {
        flex: 1,
    },
    content: {
        paddingHorizontal: 16, 
        paddingBottom: 20,
    },
    
    // --- Header ---
    header: {
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingHorizontal: 16,
        paddingBottom: 20,
        marginBottom: 8,
    },
    appTitle: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    appSubtitle: {
        fontSize: 16,
        opacity: 0.8,
    },

    // --- Card Shadow ---
    cardShadow: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6, 
    },

    // --- Quick Actions ---
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        padding: 8,
        borderRadius: 12,
    },
    actionButton: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        flex: 1, 
        marginHorizontal: 4,
        backgroundColor: 'transparent', 
    },
    actionButtonText: {
        marginTop: 4,
        fontSize: 11, 
        fontWeight: '600',
        textAlign: 'center',
    },

    // --- Stats Grid ---
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    
    // --- Chart Section ---
    chartSection: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },
    sectionTitle: {
        marginBottom: 10,
        fontSize: 18,
        fontWeight: 'bold',
    },
    
    // --- Loading & Error States ---
    loadingContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
        backgroundColor: 'transparent',
    },
    errorContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    retryButton: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        backgroundColor: PRIMARY_COLOR,
        borderRadius: 8,
        marginTop: 20,
    },
    retryButtonText: {
        color: '#121212', 
        fontWeight: 'bold',
    }
});