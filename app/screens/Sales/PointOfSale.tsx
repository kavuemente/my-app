import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import usePermissions from '@/hooks/usePermissions';
import { useSalesStore } from '@/store/salesStore';
import { sparePartRepository, SparePart } from '@/services/database/repositories';

export default function PointOfSaleScreen() {
  const { hasPermission } = usePermissions();
  const saleState = useSalesStore();
  const [cart, setCart] = useState<SparePart[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<SparePart | null>(null);

  if (!hasPermission('sales:create')) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen options={{ title: 'Point of Sale' }} />
        <ThemedText>Access denied. Contact admin for permissions.</ThemedText>
      </ThemedView>
    );
  }

  const addToCart = (item: SparePart) => {
    setCart([...cart, item]);
  };

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(item => item.part_id !== itemId));
  };

  const searchItems = async () => {
    // Implement search logic using sparePartRepository
    const results = await sparePartRepository.query('name LIKE ?', [`%${searchQuery}%`]);
    // For now, set selected item or display results
  };

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: 'Point of Sale' }} />
      <TextInput
        style={styles.searchInput}
        placeholder="Search for items"
        value={searchQuery}
        onChangeText={setSearchQuery}
        onSubmitEditing={searchItems}
      />
      <FlatList
        data={cart}
        keyExtractor={item => item.part_id}
        renderItem={({ item }) => (
          <View style={styles.cartItem}>
            <ThemedText>{item.name}</ThemedText>
            <TouchableOpacity onPress={() => removeFromCart(item.part_id)}>
              <MaterialCommunityIcons name="delete" size={20} color="#F44336" />
            </TouchableOpacity>
          </View>
        )}
      />
      <TouchableOpacity style={styles.addButton} onPress={searchItems}>
        <MaterialCommunityIcons name="magnify" size={20} color="#FFFFFF" />
        <ThemedText style={styles.addButtonText}>Search and Add Item</ThemedText>
      </TouchableOpacity>
      <TouchableOpacity style={styles.checkoutButton}>
        <ThemedText style={styles.checkoutButtonText}>Complete Sale</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  addButtonText: {
    color: '#FFFFFF',
    marginLeft: 8,
  },
  checkoutButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
