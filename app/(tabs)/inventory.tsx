import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

// Mock inventory data
const inventoryData = [
  { id: '1', name: 'Brake Pad Set', sku: 'BPS-2023', category: 'Brakes', price: 45.99, stock: 24 },
  { id: '2', name: 'Engine Oil Filter', sku: 'EOF-102', category: 'Engine', price: 12.50, stock: 36 },
  { id: '3', name: 'Spark Plug Set', sku: 'SPS-440', category: 'Ignition', price: 28.75, stock: 18 },
  { id: '4', name: 'Timing Belt', sku: 'TB-330', category: 'Engine', price: 54.25, stock: 2 },
  { id: '5', name: 'Air Filter', sku: 'AF-220', category: 'Filtration', price: 15.99, stock: 3 },
  { id: '6', name: 'Shock Absorber', sku: 'SA-550', category: 'Suspension', price: 89.99, stock: 12 },
  { id: '7', name: 'Radiator Hose', sku: 'RH-110', category: 'Cooling', price: 22.50, stock: 14 },
  { id: '8', name: 'Alternator', sku: 'ALT-880', category: 'Electrical', price: 120.00, stock: 6 },
];

// Category filter options
const categories = ['All', 'Brakes', 'Engine', 'Ignition', 'Filtration', 'Suspension', 'Cooling', 'Electrical'];

export default function InventoryScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter items based on selected category
  const filteredInventory = selectedCategory === 'All' 
    ? inventoryData
    : inventoryData.filter(item => item.category === selectedCategory);

  return (
    <ScrollView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Inventory</ThemedText>
        <ThemedText>{filteredInventory.length} items</ThemedText>
      </ThemedView>

      {/* Search and filter controls */}
      <ThemedView style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={20} color="#757575" />
          <ThemedText style={styles.searchInput}>Search inventory...</ThemedText>
        </View>
        
        <TouchableOpacity style={styles.filterButton}>
          <MaterialCommunityIcons name="filter-variant" size={20} color="#2196F3" />
        </TouchableOpacity>
      </ThemedView>

      {/* Category filters */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.categoriesContainer}
      >
        {categories.map(category => (
          <TouchableOpacity 
            key={category}
            style={[
              styles.categoryChip,
              selectedCategory === category && styles.selectedCategoryChip
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <ThemedText 
              style={[
                styles.categoryChipText,
                selectedCategory === category && styles.selectedCategoryChipText
              ]}
            >
              {category}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Inventory list */}
      <ThemedView style={styles.listContainer}>
        {/* Header row */}
        <ThemedView style={styles.listHeader}>
          <ThemedText style={[styles.columnHeader, styles.nameColumn]}>Item Name</ThemedText>
          <ThemedText style={[styles.columnHeader, styles.priceColumn]}>Price</ThemedText>
          <ThemedText style={[styles.columnHeader, styles.stockColumn]}>Stock</ThemedText>
          <View style={styles.actionColumn}></View>
        </ThemedView>

        {/* Items */}
        {filteredInventory.map(item => (
          <ThemedView key={item.id} style={styles.itemRow}>
            <View style={styles.nameColumn}>
              <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
              <ThemedText style={styles.skuText}>{item.sku}</ThemedText>
            </View>
            <ThemedText style={styles.priceColumn}>${item.price.toFixed(2)}</ThemedText>
            <ThemedText 
              style={[
                styles.stockColumn, 
                item.stock < 5 ? styles.lowStockText : null
              ]}
            >
              {item.stock}
            </ThemedText>
            <View style={styles.actionColumn}>
              <TouchableOpacity>
                <MaterialCommunityIcons name="dots-vertical" size={18} color="#757575" />
              </TouchableOpacity>
            </View>
          </ThemedView>
        ))}
      </ThemedView>

      {/* Floating action button */}
      <TouchableOpacity style={styles.fab}>
        <MaterialCommunityIcons name="plus" size={24} color="#FFFFFF" />
      </TouchableOpacity>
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
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 10,
    marginRight: 8,
  },
  searchInput: {
    marginLeft: 8,
    flex: 1,
    color: '#757575',
  },
  filterButton: {
    padding: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  categoriesContainer: {
    marginBottom: 16,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
  },
  selectedCategoryChip: {
    backgroundColor: '#2196F3',
  },
  categoryChipText: {
    fontSize: 14,
  },
  selectedCategoryChipText: {
    color: '#FFFFFF',
  },
  listContainer: {
    marginBottom: 80, // Space for FAB
  },
  listHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  columnHeader: {
    fontWeight: '600',
    color: '#757575',
  },
  nameColumn: {
    flex: 3,
  },
  priceColumn: {
    flex: 1,
    textAlign: 'right',
  },
  stockColumn: {
    flex: 1,
    textAlign: 'center',
  },
  actionColumn: {
    width: 40,
    alignItems: 'flex-end',
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    alignItems: 'center',
  },
  skuText: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  lowStockText: {
    color: '#F44336',
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196F3',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
});
