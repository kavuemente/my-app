import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, RefreshControl, Platform, TextInput, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';

// IMPORTS MPYA KWA DATABASE CONNECTION
import { sparePartRepository, categoryRepository } from '@/services/database/repositories';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

// RANGI ZA DARK THEME ZILIZOTOKA KWENYE DASHBOARD
const LOGIN_SCREEN_BACKGROUND = '#121212';
const CARD_BACKGROUND = '#1E1E1E';
const PRIMARY_COLOR = '#03DAC6'; // Teal safi
const ACCENT_COLOR = '#BB86FC'; // Purple
const LOW_STOCK_COLOR = '#FF4081'; // Pink/Red kwa alerts
const BORDER_COLOR = '#2C2C2C'; // Rangi ya mpaka

// Part Data Interface kutoka kwenye database (Kulingana na DB Schema yako)
interface SparePart {
    part_id: string;
    name: string | null;
    model: string | null; // NEW: From your schema
    selling_price: number; // NEW: Using selling_price
    quantity: number;
    reorder_level: number;
    category_id: string; // Tutaendelea kutumia hii kwa filtering
    category_name?: string; 
}

interface Category {
    category_id: string;
    name: string;
}

// Utendaji wa kutengeneza format ya pesa
const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'TZS',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};


export default function InventoryScreen() {
    const [inventory, setInventory] = useState<SparePart[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('All'); 
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Kazi ya kupakua data zote kutoka database
    const loadInventoryData = useCallback(async () => {
        try {
            setLoading(true);
            const [allParts, allCategories] = await Promise.all([
                sparePartRepository.getAll(),
                categoryRepository.getAll()
            ]);

            // Tengeneza ramani ya category ID => Name
            const categoryMap = allCategories.reduce((acc, cat) => {
                acc[cat.category_id] = cat.name;
                return acc;
            }, {} as Record<string, string>);

            // Ongeza category_name na kurekebisha data types kulingana na DB Schema
            const partsWithCategory = allParts.map((part: any) => ({
                ...part,
                // Kutumia Selling Price kama ilivyofafanuliwa kwenye schema
                selling_price: parseFloat(part.selling_price), 
                quantity: parseInt(part.quantity),
                reorder_level: parseInt(part.reorder_level || 0), 
                
                name: String(part.name || 'N/A'), 
                model: String(part.model || 'N/A'), 
                
                category_name: categoryMap[part.category_id] || 'N/A'
            })) as SparePart[];

            setInventory(partsWithCategory);
            setCategories([{ category_id: 'All', name: 'All' }, ...allCategories]);
            
        } catch (error) {
            console.error("Failed to load inventory:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        loadInventoryData();
    }, [loadInventoryData]);
    
    // Utendaji wa Pull-to-Refresh
    const onRefresh = () => {
        setRefreshing(true);
        loadInventoryData();
    };

    // Filter items based on selected category ID and search query
    const filteredInventory = inventory.filter(item => {
        const item_name = item.name ? item.name.toLowerCase() : '';
        const item_model = item.model ? item.model.toLowerCase() : '';
        const item_category_name = item.category_name ? item.category_name.toLowerCase() : ''; 
        
        const search_query = searchQuery.toLowerCase();

        const categoryMatch = selectedCategory === 'All' || item.category_id === selectedCategory;

        // Search in name, model, and category name
        const searchMatch = search_query === '' || 
                            item_name.includes(search_query) ||
                            item_model.includes(search_query) ||
                            item_category_name.includes(search_query); 
                            
        return categoryMatch && searchMatch;
    });

    // Kazi ya kuonyesha row ya item
    const renderInventoryItem = (item: SparePart) => {
        // Kuangalia kama iko chini ya reorder level
        const isLowStock = item.quantity <= item.reorder_level;

        return (
            <TouchableOpacity 
                key={item.part_id} 
                style={[styles.itemRow, { backgroundColor: CARD_BACKGROUND, borderBottomColor: BORDER_COLOR }]}
                onPress={() => router.navigate(`/screens/Inventory/ItemDetails?partId=${item.part_id}` as any)}
            >
                {/* 1. Item Name / Details Column (Flex: 4) */}
                <View style={styles.nameColumn}>
                    <ThemedText type="defaultSemiBold" style={styles.itemNameText}>{item.name}</ThemedText>
                    <ThemedText style={styles.detailText}>
                        <ThemedText style={styles.detailTextLabel}>Model: </ThemedText>
                        <ThemedText style={styles.detailTextValue}>{item.model}</ThemedText>
                        <ThemedText style={styles.detailTextSeparator}> | </ThemedText>
                        <ThemedText style={styles.detailTextLabel}>Cat: </ThemedText>
                        <ThemedText style={styles.detailTextValue}>{item.category_name}</ThemedText>
                    </ThemedText>
                </View>

                {/* 2. Price Column (Flex: 1.5) */}
                <ThemedText style={[styles.priceColumn, styles.itemPriceText]}>
                    {formatCurrency(item.selling_price)}
                </ThemedText>
                
                {/* 3. Stock Column (Flex: 1) */}
                <ThemedText 
                    style={[
                        styles.stockColumn, 
                        styles.itemStockText, 
                        isLowStock ? styles.lowStockText : null 
                    ]}
                >
                    {item.quantity}
                </ThemedText>
                
                {/* 4. Action Column (Width: 30) */}
                <View style={styles.actionColumn}>
                    {isLowStock && (
                         <MaterialCommunityIcons 
                            name="alert-circle" 
                            size={14} 
                            color={LOW_STOCK_COLOR} 
                            style={{ marginRight: 4 }} 
                        />
                    )}
                    <MaterialCommunityIcons name="chevron-right" size={18} color="#757575" />
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <ThemedView style={{ flex: 1, backgroundColor: LOGIN_SCREEN_BACKGROUND }}>
            <ScrollView 
                contentContainerStyle={styles.scrollContent} 
                style={styles.scrollView} 
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#FFFFFF" 
                    />
                }
            >
                <ThemedView style={[styles.header, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}>
                    <ThemedText style={[styles.titleText, { color: PRIMARY_COLOR }]} type="title">Inventory</ThemedText>
                    <ThemedText style={{ color: 'white' }}>{filteredInventory.length} items found</ThemedText>
                </ThemedView>

                {/* Search and filter controls */}
                <View style={styles.searchContainer}>
                    <ThemedView style={[styles.searchBar, { backgroundColor: CARD_BACKGROUND, borderColor: BORDER_COLOR }]}>
                        <MaterialCommunityIcons name="magnify" size={20} color="#AAAAAA" />
                        <TextInput
                            style={[styles.searchInput, { color: 'white' }]}
                            placeholder="Search name, model, or category..."
                            placeholderTextColor="#757575"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoCapitalize="none"
                        />
                    </ThemedView>
                    
                    <TouchableOpacity style={[styles.filterButton, { backgroundColor: CARD_BACKGROUND, borderColor: BORDER_COLOR }]} onPress={() => { /* Open filter modal/sheet */ }}>
                        <MaterialCommunityIcons name="filter-variant" size={20} color={ACCENT_COLOR} />
                    </TouchableOpacity>
                </View>

                {/* Category filters */}
                <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false} 
                    style={styles.categoriesContainer}
                >
                    {categories.map(category => (
                        <TouchableOpacity 
                            key={category.category_id}
                            style={[
                                styles.categoryChip,
                                { backgroundColor: CARD_BACKGROUND, borderColor: BORDER_COLOR },
                                selectedCategory === category.category_id && [styles.selectedCategoryChip, { backgroundColor: PRIMARY_COLOR }]
                            ]}
                            onPress={() => setSelectedCategory(category.category_id)}
                        >
                            <ThemedText 
                                style={[
                                    styles.categoryChipText,
                                    { color: '#CCCCCC' },
                                    selectedCategory === category.category_id && { color: LOGIN_SCREEN_BACKGROUND, fontWeight: 'bold' }
                                ]}
                            >
                                {category.name}
                            </ThemedText>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Loading Indicator */}
                {loading && inventory.length === 0 ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
                        <ThemedText style={{ color: 'white', marginTop: 10 }}>Loading inventory...</ThemedText>
                    </View>
                ) : filteredInventory.length === 0 ? (
                    // Empty State
                    <ThemedView style={[styles.emptyState, { backgroundColor: CARD_BACKGROUND, borderColor: BORDER_COLOR }]}>
                        <MaterialCommunityIcons name="magnify-remove-outline" size={48} color="#757575" />
                        <ThemedText style={{ color: 'white', marginTop: 10 }}>No items found for this selection.</ThemedText>
                    </ThemedView>
                ) : (
                    /* Inventory list */
                    <ThemedView style={styles.listContainer}>
                        {/* Header row */}
                        <ThemedView style={[styles.listHeader, { backgroundColor: CARD_BACKGROUND }]}>
                            <ThemedText style={[styles.columnHeader, styles.nameColumn, { color: ACCENT_COLOR }]}>Item Details</ThemedText>
                            <ThemedText style={[styles.columnHeader, styles.priceColumn, { color: ACCENT_COLOR }]}>Price (TZS)</ThemedText>
                            <ThemedText style={[styles.columnHeader, styles.stockColumn, { color: ACCENT_COLOR }]}>Stock</ThemedText>
                            <View style={styles.actionColumn}></View>
                        </ThemedView>

                        {/* Items */}
                        {filteredInventory.map(renderInventoryItem)}
                    </ThemedView>
                )}
            </ScrollView>

            {/* Floating action button - Add Item */}
            <TouchableOpacity 
                style={[styles.fab, { backgroundColor: PRIMARY_COLOR }]}
                onPress={() => router.navigate('/screens/Inventory/AddItem' as any)}
            >
                <MaterialCommunityIcons name="plus" size={24} color={LOGIN_SCREEN_BACKGROUND} />
            </TouchableOpacity>
        </ThemedView>
    );
}

// --- STYLESHEET ILIYOBORWA ---

const styles = StyleSheet.create({
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingBottom: 80, 
    },
    loadingContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyState: {
        borderRadius: 12,
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
        borderWidth: 1,
        borderColor: BORDER_COLOR,
    },
    
    // --- Header ---
    header: {
        marginBottom: 16,
        paddingTop: Platform.OS === 'ios' ? 40 : 20,
        backgroundColor: 'transparent',
        paddingHorizontal: 0, 
    },
    titleText: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    
    // --- Search & Filter ---
    searchContainer: {
        flexDirection: 'row',
        marginBottom: 16,
        alignItems: 'center',
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        padding: 12,
        marginRight: 8,
        borderWidth: 1,
    },
    searchInput: {
        marginLeft: 8,
        flex: 1,
        fontSize: 15, 
        paddingVertical: 0,
    },
    filterButton: {
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: BORDER_COLOR,
    },
    categoriesContainer: {
        marginBottom: 16,
        marginHorizontal: -16, 
        paddingHorizontal: 16,
    },
    categoryChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
    },
    selectedCategoryChip: {},
    categoryChipText: {
        fontSize: 13,
        fontWeight: '500',
    },

    // --- List Structure (Crucial for Alignment) ---
    listContainer: {
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: BORDER_COLOR,
    },
    listHeader: {
        flexDirection: 'row',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: BORDER_COLOR,
    },
    columnHeader: {
        fontWeight: '700',
        fontSize: 13, 
    },
    // ✅ MAREKEBISHO: Upana wa Columns
    nameColumn: {
        flex: 4, // Upana mkubwa kwa Name/Model/Category
        justifyContent: 'center',
    },
    priceColumn: {
        flex: 1.5, // Upana wa kutosha kwa Price
        textAlign: 'right',
        justifyContent: 'center',
    },
    stockColumn: {
        flex: 1, // Upana mdogo kwa Stock
        textAlign: 'center',
        justifyContent: 'center',
    },
    actionColumn: {
        width: 30,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row', // Kwa ajili ya kuonyesha alert na chevron
    },
    
    // --- List Items ---
    itemRow: {
        flexDirection: 'row',
        paddingVertical: 12, // Nafasi nzuri
        paddingHorizontal: 16,
        alignItems: 'center',
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: BORDER_COLOR,
    },
    itemNameText: {
        fontSize: 15, 
        color: 'white',
        lineHeight: 20,
    },
    detailText: {
        fontSize: 11, // Maelezo ya chini
        color: '#757575',
        marginTop: 2,
    },
    detailTextLabel: {
        fontWeight: '600',
        color: '#999999',
    },
    detailTextValue: {
        fontWeight: '400',
        color: '#CCCCCC',
    },
    detailTextSeparator: {
        fontWeight: '400',
        color: '#757575',
    },
    itemPriceText: {
        fontSize: 14,
        fontWeight: '700',
        color: PRIMARY_COLOR,
    },
    itemStockText: {
        fontSize: 15,
        fontWeight: '800',
        color: 'white',
    },
    lowStockText: {
        color: LOW_STOCK_COLOR,
    },
    
    // --- FAB ---
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 16,
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 5,
    },
});