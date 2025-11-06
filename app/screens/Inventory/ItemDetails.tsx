import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Text, Alert } from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { sparePartRepository, supplierRepository, SparePart, Supplier } from '@/services/database/repositories';
import usePermissions from '@/hooks/usePermissions';

export default function ItemDetailsScreen() {
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  const [item, setItem] = useState<SparePart | null>(null);
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { hasPermission } = usePermissions();

  // Load item data
  useEffect(() => {
    async function loadItem() {
      if (!itemId) {
        setError('No item ID provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const part = await sparePartRepository.getById(itemId);
        
        if (!part) {
          setError(`Item with ID ${itemId} not found`);
          setLoading(false);
          return;
        }
        
        setItem(part);
        
        // Load supplier info if available
        if (part.supplier_id) {
          const supplierData = await supplierRepository.getById(part.supplier_id);
          setSupplier(supplierData);
        }
        
        setLoading(false);
      } catch (e) {
        console.error('Error loading item:', e);
        setError('Failed to load item details');
        setLoading(false);
      }
    }
    
    loadItem();
  }, [itemId]);

  // Function to handle editing the item
  const handleEdit = () => {
    if (item) {
      // TODO: Create EditItem screen
      Alert.alert('Info', 'Edit functionality will be implemented');
      // router.push({
      //   pathname: '/screens/Inventory/EditItem',
      //   params: { itemId: item.part_id }
      // });
    }
  };

  // Function to handle stock adjustment
  const handleAdjustStock = () => {
    if (item) {
      // TODO: Create StockAdjustment screen  
      Alert.alert('Info', 'Stock adjustment will be implemented');
      // router.push({
      //   pathname: '/screens/Inventory/StockAdjustment',
      //   params: { itemId: item.part_id }
      // });
    }
  };

  // Function to handle item deletion
  const handleDelete = () => {
    if (!item) return;

    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete ${item.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await sparePartRepository.update(item.part_id, { status: 'inactive' });
              Alert.alert('Success', 'Item marked as inactive');
              router.back();
            } catch (e) {
              console.error('Error deleting item:', e);
              Alert.alert('Error', 'Failed to delete item');
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color="#2196F3" />
        <ThemedText style={styles.loadingText}>Loading item details...</ThemedText>
      </ThemedView>
    );
  }

  if (error || !item) {
    return (
      <ThemedView style={styles.centered}>
        <MaterialCommunityIcons name="alert-circle" size={48} color="#F44336" />
        <ThemedText style={styles.errorText}>{error || 'Item not found'}</ThemedText>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  const isLowStock = item.quantity <= item.reorder_level;

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          title: item.name,
          headerShown: true,
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.header}>
          <ThemedView style={styles.iconContainer}>
            <MaterialCommunityIcons
              name={item.category_id.includes('engine') ? 'engine' : 
                   item.category_id.includes('brake') ? 'car-brake-abs' :
                   item.category_id.includes('filter') ? 'air-filter' :
                   item.category_id.includes('electrical') ? 'flash' : 'car-cog'}
              size={40}
              color="#2196F3"
            />
          </ThemedView>
          
          <ThemedView style={styles.headerContent}>
            <ThemedText style={styles.itemName}>{item.name}</ThemedText>
            <ThemedView style={styles.chipContainer}>
              <ThemedView style={styles.chip}>
                <ThemedText style={styles.chipText}>{item.category_id.replace('cat_', '')}</ThemedText>
              </ThemedView>
              
              <ThemedView style={[styles.chip, isLowStock ? styles.warningChip : styles.successChip]}>
                <MaterialCommunityIcons 
                  name={isLowStock ? 'alert-circle' : 'check-circle'} 
                  size={14} 
                  color="white" 
                  style={{marginRight: 4}}
                />
                <ThemedText style={styles.chipTextWhite}>
                  {isLowStock ? 'Low Stock' : 'In Stock'}
                </ThemedText>
              </ThemedView>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Details</ThemedText>
          
          <ThemedView style={styles.detailsContainer}>
            <ThemedView style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>ID/SKU</ThemedText>
              <ThemedText style={styles.detailValue}>{item.serial_number || item.part_id}</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Cost Price</ThemedText>
              <ThemedText style={styles.detailValue}>${item.cost_price.toFixed(2)}</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Selling Price</ThemedText>
              <ThemedText style={styles.detailValue}>${item.selling_price.toFixed(2)}</ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Stock Level</ThemedText>
              <ThemedText style={[
                styles.detailValue, 
                isLowStock ? styles.alertText : {}
              ]}>
                {item.quantity} units
              </ThemedText>
            </ThemedView>
            
            <ThemedView style={styles.detailRow}>
              <ThemedText style={styles.detailLabel}>Reorder Level</ThemedText>
              <ThemedText style={styles.detailValue}>{item.reorder_level} units</ThemedText>
            </ThemedView>
            
            {item.location && (
              <ThemedView style={styles.detailRow}>
                <ThemedText style={styles.detailLabel}>Location</ThemedText>
                <ThemedText style={styles.detailValue}>{item.location}</ThemedText>
              </ThemedView>
            )}
          </ThemedView>
        </ThemedView>
        
        {item.description && (
          <ThemedView style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Description</ThemedText>
            <ThemedText style={styles.description}>{item.description}</ThemedText>
          </ThemedView>
        )}
        
        {supplier && (
          <ThemedView style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Supplier</ThemedText>
            
            <ThemedView style={styles.supplierCard}>
              <ThemedText style={styles.supplierName}>{supplier.name}</ThemedText>
              
              {supplier.contact_person && (
                <ThemedView style={styles.supplierDetail}>
                  <MaterialCommunityIcons name="account" size={16} color="#757575" />
                  <ThemedText style={styles.supplierText}>{supplier.contact_person}</ThemedText>
                </ThemedView>
              )}
              
              {supplier.phone && (
                <ThemedView style={styles.supplierDetail}>
                  <MaterialCommunityIcons name="phone" size={16} color="#757575" />
                  <ThemedText style={styles.supplierText}>{supplier.phone}</ThemedText>
                </ThemedView>
              )}
              
              {supplier.email && (
                <ThemedView style={styles.supplierDetail}>
                  <MaterialCommunityIcons name="email" size={16} color="#757575" />
                  <ThemedText style={styles.supplierText}>{supplier.email}</ThemedText>
                </ThemedView>
              )}
            </ThemedView>
          </ThemedView>
        )}
        
        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Actions</ThemedText>
          
          <ThemedView style={styles.actionsContainer}>
            {hasPermission('inventory:update') && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.primaryButton]} 
                onPress={handleEdit}
              >
                <MaterialCommunityIcons name="pencil" size={20} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Edit Item</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={[styles.actionButton, styles.secondaryButton]} 
              onPress={handleAdjustStock}
            >
              <MaterialCommunityIcons name="package-variant-closed" size={20} color="#2196F3" />
              <Text style={styles.secondaryButtonText}>Adjust Stock</Text>
            </TouchableOpacity>
            
            {hasPermission('inventory:delete') && (
              <TouchableOpacity 
                style={[styles.actionButton, styles.dangerButton]} 
                onPress={handleDelete}
              >
                <MaterialCommunityIcons name="trash-can" size={20} color="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Delete</Text>
              </TouchableOpacity>
            )}
          </ThemedView>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorText: {
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
    fontSize: 16,
    color: '#757575',
  },
  header: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    marginBottom: 8,
  },
  chipText: {
    fontSize: 12,
    color: '#212121',
  },
  chipTextWhite: {
    fontSize: 12,
    color: 'white',
  },
  successChip: {
    backgroundColor: '#4CAF50',
  },
  warningChip: {
    backgroundColor: '#FF9800',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingBottom: 8,
  },
  detailsContainer: {
    backgroundColor: '#FAFAFA',
    borderRadius: 8,
    padding: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  detailLabel: {
    color: '#757575',
    fontWeight: '500',
  },
  detailValue: {
    fontWeight: 'bold',
  },
  alertText: {
    color: '#F44336',
  },
  description: {
    lineHeight: 22,
  },
  supplierCard: {
    backgroundColor: '#FAFAFA',
    borderRadius: 8,
    padding: 16,
  },
  supplierName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  supplierDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  supplierText: {
    marginLeft: 8,
    color: '#212121',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    flex: 1,
    minWidth: '30%',
    marginHorizontal: 4,
  },
  primaryButton: {
    backgroundColor: '#2196F3',
  },
  secondaryButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dangerButton: {
    backgroundColor: '#F44336',
  },
  primaryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  secondaryButtonText: {
    color: '#2196F3',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  button: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
