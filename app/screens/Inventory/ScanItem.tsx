import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Stack, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BarcodeScanner } from '@/app/components/BarcodeScanner';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { sparePartRepository, SparePart } from '@/services/database/repositories';

export default function ScanItemScreen() {
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scannedItem, setScannedItem] = useState<SparePart | null>(null);

  const handleScan = async (data: string, type: string) => {
    try {
      setLoading(true);
      setScanning(false);
      setError(null);
      
      // Search by barcode
      const items = await sparePartRepository.query('barcode = ?', [data]);
      
      if (items.length === 0) {
        setError(`No item found with barcode: ${data}`);
        setScannedItem(null);
        return;
      }
      
      setScannedItem(items[0]);
    } catch (e) {
      setError('Failed to search item');
      console.error('Scan error:', e);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = () => {
    if (scannedItem) {
      // Here you would add to cart using your sales store
      // For now, navigate back with the item data
      router.back();
    }
  };

  const viewDetails = () => {
    if (scannedItem) {
      // Navigate to item details page
      router.push({
        pathname: '/screens/Inventory/ItemDetails',
        params: { itemId: scannedItem.part_id }
      });
    }
  };

  const startScan = () => {
    setScanning(true);
    setScannedItem(null);
    setError(null);
  };

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen 
        options={{
          title: 'Scan Item',
          headerShown: true,
        }} 
      />

      {scanning ? (
        <BarcodeScanner
          onScan={handleScan}
          onClose={() => setScanning(false)}
        />
      ) : (
        <ThemedView style={styles.content}>
          {loading ? (
            <ThemedView style={styles.centered}>
              <ActivityIndicator size="large" color="#2196F3" />
              <ThemedText style={styles.loadingText}>Searching for item...</ThemedText>
            </ThemedView>
          ) : scannedItem ? (
            <ThemedView style={styles.resultContainer}>
              <ThemedView style={styles.itemHeader}>
                <MaterialCommunityIcons name="check-circle" size={32} color="#4CAF50" />
                <ThemedText style={styles.itemTitle}>{scannedItem.name}</ThemedText>
              </ThemedView>
              
              <ThemedView style={styles.itemDetails}>
                <ThemedView style={styles.itemRow}>
                  <ThemedText style={styles.itemLabel}>SKU/Serial:</ThemedText>
                  <ThemedText style={styles.itemValue}>{scannedItem.serial_number}</ThemedText>
                </ThemedView>
                
                <ThemedView style={styles.itemRow}>
                  <ThemedText style={styles.itemLabel}>Price:</ThemedText>
                  <ThemedText style={styles.itemValue}>${scannedItem.selling_price.toFixed(2)}</ThemedText>
                </ThemedView>
                
                <ThemedView style={styles.itemRow}>
                  <ThemedText style={styles.itemLabel}>In Stock:</ThemedText>
                  <ThemedText style={styles.itemValue}>
                    <Text style={{
                      color: scannedItem.quantity <= scannedItem.reorder_level ? '#F44336' : '#4CAF50'
                    }}>
                      {scannedItem.quantity} units
                    </Text>
                  </ThemedText>
                </ThemedView>
                
                <ThemedView style={styles.itemRow}>
                  <ThemedText style={styles.itemLabel}>Category:</ThemedText>
                  <ThemedText style={styles.itemValue}>{scannedItem.category_id}</ThemedText>
                </ThemedView>
                
                {scannedItem.description && (
                  <ThemedView style={styles.itemRow}>
                    <ThemedText style={styles.itemLabel}>Description:</ThemedText>
                    <ThemedText style={styles.itemValue}>{scannedItem.description}</ThemedText>
                  </ThemedView>
                )}
              </ThemedView>
              
              <ThemedView style={styles.actionsContainer}>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.secondaryButton]} 
                  onPress={viewDetails}
                >
                  <MaterialCommunityIcons name="information-outline" size={20} color="#2196F3" />
                  <Text style={styles.secondaryButtonText}>View Details</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.actionButton, styles.primaryButton]}
                  onPress={addToCart}
                  disabled={scannedItem.quantity <= 0}
                >
                  <MaterialCommunityIcons name="cart-plus" size={20} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>Add to Cart</Text>
                </TouchableOpacity>
              </ThemedView>
              
              <TouchableOpacity 
                style={styles.scanAgainButton} 
                onPress={startScan}
              >
                <MaterialCommunityIcons name="barcode-scan" size={20} color="#757575" />
                <Text style={styles.scanAgainText}>Scan Another Item</Text>
              </TouchableOpacity>
            </ThemedView>
          ) : (
            <ThemedView style={styles.centered}>
              {error ? (
                <ThemedView style={styles.errorContainer}>
                  <MaterialCommunityIcons name="alert-circle" size={48} color="#F44336" />
                  <ThemedText style={styles.errorText}>{error}</ThemedText>
                  <TouchableOpacity 
                    style={styles.tryAgainButton} 
                    onPress={startScan}
                  >
                    <Text style={styles.tryAgainText}>Try Again</Text>
                  </TouchableOpacity>
                </ThemedView>
              ) : (
                <ThemedView style={styles.startScanContainer}>
                  <MaterialCommunityIcons name="barcode-scan" size={80} color="#2196F3" style={styles.scanIcon} />
                  <ThemedText style={styles.scanPrompt}>
                    Scan a barcode to check item details
                  </ThemedText>
                  <TouchableOpacity 
                    style={styles.startScanButton} 
                    onPress={startScan}
                  >
                    <Text style={styles.startScanText}>Start Scanning</Text>
                  </TouchableOpacity>
                </ThemedView>
              )}
            </ThemedView>
          )}
        </ThemedView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  resultContainer: {
    flex: 1,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  itemTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
    flex: 1,
  },
  itemDetails: {
    marginBottom: 24,
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  itemLabel: {
    width: 100,
    fontWeight: 'bold',
  },
  itemValue: {
    flex: 1,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 8,
  },
  primaryButton: {
    backgroundColor: '#2196F3',
  },
  primaryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  secondaryButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  secondaryButtonText: {
    color: '#2196F3',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  scanAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
  },
  scanAgainText: {
    marginLeft: 8,
    color: '#757575',
    fontWeight: '500',
  },
  errorContainer: {
    alignItems: 'center',
    padding: 16,
  },
  errorText: {
    marginTop: 16,
    marginBottom: 24,
    textAlign: 'center',
    fontSize: 16,
    color: '#757575',
  },
  tryAgainButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  tryAgainText: {
    color: 'white',
    fontWeight: 'bold',
  },
  startScanContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  scanIcon: {
    marginBottom: 16,
  },
  scanPrompt: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 32,
    textAlign: 'center',
    color: '#212121',
  },
  startScanButton: {
    paddingVertical: 16,
    paddingHorizontal: 32,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  startScanText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
