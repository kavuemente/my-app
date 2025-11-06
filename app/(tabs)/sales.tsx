import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

// Mock cart data
const initialCart = [
  { id: '1', name: 'Brake Pad Set', price: 45.99, quantity: 2, total: 91.98 },
  { id: '2', name: 'Engine Oil Filter', price: 12.50, quantity: 1, total: 12.50 },
];

// Mock product suggestions
const productSuggestions = [
  { id: '3', name: 'Spark Plug Set', price: 28.75, image: '🔧' },
  { id: '4', name: 'Timing Belt', price: 54.25, image: '⚙️' },
  { id: '5', name: 'Air Filter', price: 15.99, image: '📦' },
  { id: '6', name: 'Shock Absorber', price: 89.99, image: '🔩' },
];

export default function SalesScreen() {
  const [cart, setCart] = useState(initialCart);
  const [activeTab, setActiveTab] = useState('pos');

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.12; // 12% tax
  const total = subtotal + tax;

  // Handle quantity change
  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setCart(cart.map(item => {
      if (item.id === id) {
        return {
          ...item,
          quantity: newQuantity,
          total: item.price * newQuantity
        };
      }
      return item;
    }));
  };

  // Remove item from cart
  const removeItem = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  // Add product to cart
  const addToCart = (product: { id: string; name: string; price: number; }) => {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      updateQuantity(product.id, existingItem.quantity + 1);
    } else {
      setCart([...cart, {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        total: product.price
      }]);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Sales Terminal</ThemedText>
      </ThemedView>

      {/* Tab Navigation */}
      <ThemedView style={styles.tabBar}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'pos' && styles.activeTab]}
          onPress={() => setActiveTab('pos')}
        >
          <MaterialCommunityIcons 
            name="cash-register" 
            size={20} 
            color={activeTab === 'pos' ? '#2196F3' : '#757575'} 
          />
          <ThemedText style={[styles.tabText, activeTab === 'pos' && styles.activeTabText]}>
            POS
          </ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'history' && styles.activeTab]}
          onPress={() => setActiveTab('history')}
        >
          <MaterialCommunityIcons 
            name="history" 
            size={20} 
            color={activeTab === 'history' ? '#2196F3' : '#757575'} 
          />
          <ThemedText style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
            History
          </ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'invoices' && styles.activeTab]}
          onPress={() => setActiveTab('invoices')}
        >
          <MaterialCommunityIcons 
            name="file-document-outline" 
            size={20} 
            color={activeTab === 'invoices' ? '#2196F3' : '#757575'} 
          />
          <ThemedText style={[styles.tabText, activeTab === 'invoices' && styles.activeTabText]}>
            Invoices
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {activeTab === 'pos' && (
        <View style={styles.posContent}>
          {/* Search Bar */}
          <ThemedView style={styles.searchBar}>
            <MaterialCommunityIcons name="magnify" size={20} color="#757575" />
            <ThemedText style={styles.searchText}>Search products...</ThemedText>
            <TouchableOpacity style={styles.barcodeButton}>
              <MaterialCommunityIcons name="barcode-scan" size={20} color="#2196F3" />
            </TouchableOpacity>
          </ThemedView>

          {/* Product Suggestions */}
          <ThemedText style={styles.sectionTitle}>Quick Add</ThemedText>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.suggestionsContainer}
          >
            {productSuggestions.map(product => (
              <TouchableOpacity 
                key={product.id} 
                style={styles.productCard}
                onPress={() => addToCart(product)}
              >
                <ThemedText style={styles.productImage}>{product.image}</ThemedText>
                <ThemedText style={styles.productName} numberOfLines={1}>
                  {product.name}
                </ThemedText>
                <ThemedText style={styles.productPrice}>${product.price.toFixed(2)}</ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Cart Section */}
          <ThemedView style={styles.cartContainer}>
            <ThemedView style={styles.cartHeader}>
              <ThemedText type="subtitle">Current Cart</ThemedText>
              {cart.length > 0 && (
                <TouchableOpacity>
                  <MaterialCommunityIcons name="delete-outline" size={20} color="#F44336" />
                </TouchableOpacity>
              )}
            </ThemedView>

            {cart.length === 0 ? (
              <ThemedView style={styles.emptyCart}>
                <MaterialCommunityIcons name="cart-outline" size={40} color="#BDBDBD" />
                <ThemedText style={styles.emptyCartText}>Cart is empty</ThemedText>
              </ThemedView>
            ) : (
              <ScrollView style={styles.cartItems}>
                {cart.map(item => (
                  <ThemedView key={item.id} style={styles.cartItem}>
                    <ThemedText style={styles.itemName}>{item.name}</ThemedText>
                    <ThemedView style={styles.itemDetails}>
                      <ThemedText style={styles.itemPrice}>${item.price.toFixed(2)}</ThemedText>
                      
                      <ThemedView style={styles.quantityControl}>
                        <TouchableOpacity 
                          style={styles.quantityButton}
                          onPress={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <MaterialCommunityIcons name="minus" size={16} color="#757575" />
                        </TouchableOpacity>
                        
                        <ThemedText style={styles.quantityText}>{item.quantity}</ThemedText>
                        
                        <TouchableOpacity 
                          style={styles.quantityButton}
                          onPress={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <MaterialCommunityIcons name="plus" size={16} color="#757575" />
                        </TouchableOpacity>
                      </ThemedView>
                      
                      <ThemedText style={styles.itemTotal}>${item.total.toFixed(2)}</ThemedText>
                      
                      <TouchableOpacity onPress={() => removeItem(item.id)}>
                        <MaterialCommunityIcons name="close" size={16} color="#F44336" />
                      </TouchableOpacity>
                    </ThemedView>
                  </ThemedView>
                ))}
              </ScrollView>
            )}

            {/* Cart Summary */}
            {cart.length > 0 && (
              <ThemedView style={styles.cartSummary}>
                <ThemedView style={styles.summaryRow}>
                  <ThemedText>Subtotal</ThemedText>
                  <ThemedText>${subtotal.toFixed(2)}</ThemedText>
                </ThemedView>
                <ThemedView style={styles.summaryRow}>
                  <ThemedText>Tax (12%)</ThemedText>
                  <ThemedText>${tax.toFixed(2)}</ThemedText>
                </ThemedView>
                <ThemedView style={[styles.summaryRow, styles.totalRow]}>
                  <ThemedText type="defaultSemiBold">Total</ThemedText>
                  <ThemedText type="defaultSemiBold">${total.toFixed(2)}</ThemedText>
                </ThemedView>
              </ThemedView>
            )}
          </ThemedView>

          {/* Checkout Button */}
          {cart.length > 0 && (
            <TouchableOpacity style={styles.checkoutButton}>
              <MaterialCommunityIcons name="cash-register" size={20} color="#FFFFFF" />
              <ThemedText style={styles.checkoutText}>Checkout</ThemedText>
            </TouchableOpacity>
          )}
        </View>
      )}

      {activeTab === 'history' && (
        <ThemedView style={styles.centeredContent}>
          <MaterialCommunityIcons name="history" size={60} color="#BDBDBD" />
          <ThemedText style={styles.placeholderText}>Sales History Coming Soon</ThemedText>
        </ThemedView>
      )}

      {activeTab === 'invoices' && (
        <ThemedView style={styles.centeredContent}>
          <MaterialCommunityIcons name="file-document-outline" size={60} color="#BDBDBD" />
          <ThemedText style={styles.placeholderText}>Invoices Coming Soon</ThemedText>
        </ThemedView>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingTop: 40,
    marginBottom: 8,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    borderRadius: 4,
  },
  activeTab: {
    backgroundColor: '#E3F2FD',
  },
  tabText: {
    marginLeft: 4,
    color: '#757575',
  },
  activeTabText: {
    color: '#2196F3',
  },
  posContent: {
    flex: 1,
    padding: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  searchText: {
    flex: 1,
    marginLeft: 8,
    color: '#757575',
  },
  barcodeButton: {
    padding: 4,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  suggestionsContainer: {
    marginBottom: 16,
  },
  productCard: {
    width: 100,
    height: 130,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 8,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productImage: {
    fontSize: 24,
    marginBottom: 8,
  },
  productName: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
  },
  productPrice: {
    fontWeight: 'bold',
  },
  cartContainer: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyCart: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCartText: {
    marginTop: 8,
    color: '#757575',
  },
  cartItems: {
    flex: 1,
  },
  cartItem: {
    marginBottom: 16,
  },
  itemName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemPrice: {
    flex: 1,
    color: '#757575',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EEEEEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    paddingHorizontal: 8,
  },
  itemTotal: {
    flex: 1,
    textAlign: 'right',
    paddingRight: 8,
    fontWeight: 'bold',
  },
  cartSummary: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  totalRow: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 16,
  },
  checkoutText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  centeredContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  placeholderText: {
    marginTop: 16,
    color: '#757575',
  },
});
