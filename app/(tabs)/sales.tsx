import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, TextInput } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Imports ya Themed Components
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';

// RANGI ZA DARK THEME
const LOGIN_SCREEN_BACKGROUND = '#121212';
const CARD_BACKGROUND = '#1E1E1E';
const PRIMARY_COLOR = '#03DAC6'; // Teal
const ACCENT_COLOR = '#BB86FC'; // Purple
const ALERT_COLOR = '#FF4081'; // Pink/Red kwa alerts
const SUCCESS_COLOR = '#4CAF50'; // Kijani kwa Checkout/Success

// Utendaji wa kutengeneza format ya pesa
const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'TZS',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};


// Interface kwa ajili ya Cart Item
interface CartItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    total: number;
}

// Mock cart data
const initialCart: CartItem[] = [
    { id: '1', name: 'Brake Pad Set (Front)', price: 45000, quantity: 2, total: 90000 },
    { id: '2', name: 'Engine Oil Filter (Synthetic)', price: 12500, quantity: 1, total: 12500 },
];

// Mock product suggestions
const productSuggestions = [
    { id: '3', name: 'Spark Plug Set', price: 28750, image: '🔧' },
    { id: '4', name: 'Timing Belt Kit', price: 54250, image: '⚙️' },
    { id: '5', name: 'Air Filter Standard', price: 15990, image: '📦' },
    { id: '6', name: 'Shock Absorber Set', price: 89990, image: '🔩' },
];

export default function SalesScreen() {
    const [cart, setCart] = useState(initialCart);
    const [activeTab, setActiveTab] = useState('pos');
    const [searchQuery, setSearchQuery] = useState('');

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0);
    const taxRate = 0.18; // VAT 18% kwa Tanzania (Mfano)
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    // Handle quantity change
    const updateQuantity = (id: string, newQuantity: number) => {
        if (newQuantity < 1) {
            removeItem(id); // Ondoa ikiwa quantity ni 0
            return;
        }
        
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
    
    // Clear all items from cart
    const clearCart = () => {
        setCart([]);
    };

    // Filter suggestions based on search query
    const filteredSuggestions = productSuggestions.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase())
    );


    return (
        <ThemedView style={[styles.container, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}>
            <ThemedView style={[styles.header, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}>
                <ThemedText style={[styles.titleText, { color: PRIMARY_COLOR }]} type="title">Sales Terminal</ThemedText>
            </ThemedView>

            {/* Tab Navigation */}
            <ThemedView style={[styles.tabBar, { borderBottomColor: '#3A3A3A' }]}>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'pos' && [styles.activeTab, { borderBottomColor: PRIMARY_COLOR }]]}
                    onPress={() => setActiveTab('pos')}
                >
                    <MaterialCommunityIcons 
                        name="cash-register" 
                        size={20} 
                        color={activeTab === 'pos' ? PRIMARY_COLOR : '#757575'} 
                    />
                    <ThemedText style={[styles.tabText, activeTab === 'pos' && { color: PRIMARY_COLOR }]}>
                        POS
                    </ThemedText>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'history' && [styles.activeTab, { borderBottomColor: PRIMARY_COLOR }]]}
                    onPress={() => setActiveTab('history')}
                >
                    <MaterialCommunityIcons 
                        name="history" 
                        size={20} 
                        color={activeTab === 'history' ? PRIMARY_COLOR : '#757575'} 
                    />
                    <ThemedText style={[styles.tabText, activeTab === 'history' && { color: PRIMARY_COLOR }]}>
                        History
                    </ThemedText>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'invoices' && [styles.activeTab, { borderBottomColor: PRIMARY_COLOR }]]}
                    onPress={() => setActiveTab('invoices')}
                >
                    <MaterialCommunityIcons 
                        name="file-document-outline" 
                        size={20} 
                        color={activeTab === 'invoices' ? PRIMARY_COLOR : '#757575'} 
                    />
                    <ThemedText style={[styles.tabText, activeTab === 'invoices' && { color: PRIMARY_COLOR }]}>
                        Invoices
                    </ThemedText>
                </TouchableOpacity>
            </ThemedView>

            {/* POS Content */}
            {activeTab === 'pos' && (
                <View style={styles.posContent}>
                    {/* Search Bar */}
                    <ThemedView style={[styles.searchBar, { backgroundColor: CARD_BACKGROUND, borderColor: '#3A3A3A' }]}>
                        <MaterialCommunityIcons name="magnify" size={20} color="#AAAAAA" />
                        <TextInput
                            style={[styles.searchInput, { color: 'white' }]}
                            placeholder="Search product name or SKU..."
                            placeholderTextColor="#757575"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoCapitalize="none"
                        />
                        {/* Kitufe cha barcode kimeondolewa */}
                    </ThemedView>

                    {/* Product Suggestions/Results */}
                    <ThemedText style={[styles.sectionTitle, { color: ACCENT_COLOR }]}>
                        {searchQuery ? `Search Results (${filteredSuggestions.length})` : 'Quick Add Suggestions'}
                    </ThemedText>
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false}
                        style={styles.suggestionsContainer}
                    >
                        {filteredSuggestions.length > 0 ? (
                            filteredSuggestions.map(product => (
                                <TouchableOpacity 
                                    key={product.id} 
                                    style={[styles.productCard, { backgroundColor: CARD_BACKGROUND, borderColor: '#3A3A3A' }]}
                                    onPress={() => addToCart(product)}
                                >
                                    <ThemedText style={styles.productImage}>{product.image}</ThemedText>
                                    <ThemedText style={[styles.productName, { color: 'white' }]} numberOfLines={1}>
                                        {product.name}
                                    </ThemedText>
                                    <ThemedText style={[styles.productPrice, { color: PRIMARY_COLOR }]}>
                                        {formatCurrency(product.price)}
                                    </ThemedText>
                                    <View style={styles.productAddIcon}>
                                        <MaterialCommunityIcons name="plus-circle" size={20} color={PRIMARY_COLOR} />
                                    </View>
                                </TouchableOpacity>
                            ))
                        ) : (
                            <ThemedText style={{ color: '#757575', marginLeft: 8 }}>No products found.</ThemedText>
                        )}
                    </ScrollView>

                    {/* Cart Section */}
                    <ThemedView style={[styles.cartContainer, { backgroundColor: CARD_BACKGROUND, borderColor: '#3A3A3A' }]}>
                        <ThemedView style={[styles.cartHeader, { backgroundColor: CARD_BACKGROUND }]}>
                            <ThemedText style={{ color: 'white' }} type="subtitle">Current Cart ({cart.length})</ThemedText>
                            {cart.length > 0 && (
                                <TouchableOpacity onPress={clearCart}>
                                    <MaterialCommunityIcons name="delete-sweep-outline" size={20} color={ALERT_COLOR} />
                                </TouchableOpacity>
                            )}
                        </ThemedView>

                        {cart.length === 0 ? (
                            <ThemedView style={styles.emptyCart}>
                                <MaterialCommunityIcons name="cart-off" size={40} color="#757575" />
                                <ThemedText style={[styles.emptyCartText, { color: '#757575' }]}>Cart is empty. Add items to proceed.</ThemedText>
                            </ThemedView>
                        ) : (
                            <ScrollView style={styles.cartItems}>
                                {cart.map(item => (
                                    <ThemedView key={item.id} style={[styles.cartItem, { borderBottomColor: '#2C2C2C' }]}>
                                        <View style={styles.itemLeft}>
                                            <ThemedText style={[styles.itemName, { color: 'white' }]}>{item.name}</ThemedText>
                                            <ThemedText style={styles.itemPrice}>{formatCurrency(item.price)} each</ThemedText>
                                        </View>
                                        
                                        <View style={styles.itemDetails}>
                                            <ThemedView style={styles.quantityControl}>
                                                <TouchableOpacity 
                                                    style={[styles.quantityButton, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}
                                                    onPress={() => updateQuantity(item.id, item.quantity - 1)}
                                                >
                                                    <MaterialCommunityIcons name="minus" size={16} color={ACCENT_COLOR} />
                                                </TouchableOpacity>
                                                
                                                <ThemedText style={[styles.quantityText, { color: 'white' }]}>{item.quantity}</ThemedText>
                                                
                                                <TouchableOpacity 
                                                    style={[styles.quantityButton, { backgroundColor: LOGIN_SCREEN_BACKGROUND }]}
                                                    onPress={() => updateQuantity(item.id, item.quantity + 1)}
                                                >
                                                    <MaterialCommunityIcons name="plus" size={16} color={ACCENT_COLOR} />
                                                </TouchableOpacity>
                                            </ThemedView>
                                            
                                            <ThemedText style={[styles.itemTotal, { color: PRIMARY_COLOR }]}>{formatCurrency(item.total)}</ThemedText>
                                            
                                            <TouchableOpacity onPress={() => removeItem(item.id)} style={styles.removeButton}>
                                                <MaterialCommunityIcons name="close" size={16} color={ALERT_COLOR} />
                                            </TouchableOpacity>
                                        </View>
                                    </ThemedView>
                                ))}
                            </ScrollView>
                        )}

                        {/* Cart Summary */}
                        {cart.length > 0 && (
                            <ThemedView style={[styles.cartSummary, { borderTopColor: '#3A3A3A' }]}>
                                <ThemedView style={styles.summaryRow}>
                                    <ThemedText style={{ color: '#CCCCCC' }}>Subtotal</ThemedText>
                                    <ThemedText style={{ color: '#CCCCCC' }}>{formatCurrency(subtotal)}</ThemedText>
                                </ThemedView>
                                <ThemedView style={styles.summaryRow}>
                                    <ThemedText style={{ color: '#CCCCCC' }}>VAT ({taxRate * 100}%)</ThemedText>
                                    <ThemedText style={{ color: '#CCCCCC' }}>{formatCurrency(tax)}</ThemedText>
                                </ThemedView>
                                <ThemedView style={[styles.summaryRow, styles.totalRow, { borderTopColor: '#3A3A3A' }]}>
                                    <ThemedText type="defaultSemiBold" style={{ color: PRIMARY_COLOR, fontSize: 18 }}>Total</ThemedText>
                                    <ThemedText type="defaultSemiBold" style={{ color: PRIMARY_COLOR, fontSize: 18 }}>{formatCurrency(total)}</ThemedText>
                                </ThemedView>
                            </ThemedView>
                        )}
                    </ThemedView>

                    {/* Checkout Button */}
                    {cart.length > 0 && (
                        <TouchableOpacity style={[styles.checkoutButton, { backgroundColor: PRIMARY_COLOR }]} onPress={() => { /* Handle Checkout Logic */ }}>
                            <MaterialCommunityIcons name="cash-register" size={20} color={LOGIN_SCREEN_BACKGROUND} />
                            <ThemedText style={[styles.checkoutText, { color: LOGIN_SCREEN_BACKGROUND }]}>Proceed to Payment</ThemedText>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {/* History Content */}
            {activeTab === 'history' && (
                <ThemedView style={styles.centeredContent}>
                    <MaterialCommunityIcons name="history" size={60} color={ACCENT_COLOR} />
                    <ThemedText style={[styles.placeholderText, { color: '#CCCCCC' }]}>Sales History Coming Soon</ThemedText>
                </ThemedView>
            )}

            {/* Invoices Content */}
            {activeTab === 'invoices' && (
                <ThemedView style={styles.centeredContent}>
                    <MaterialCommunityIcons name="file-document-outline" size={60} color={ACCENT_COLOR} />
                    <ThemedText style={[styles.placeholderText, { color: '#CCCCCC' }]}>Invoices Coming Soon</ThemedText>
                </ThemedView>
            )}
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        // Background color imewekwa inline
    },
    titleText: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    header: {
        paddingHorizontal: 16,
        paddingTop: 40,
        marginBottom: 8,
    },
    // --- TAB BAR ---
    tabBar: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 16,
        borderBottomWidth: 1,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 10,
        marginRight: 16,
    },
    activeTab: {
        borderBottomWidth: 2,
    },
    tabText: {
        marginLeft: 6,
        fontSize: 14,
        color: '#757575',
    },
    // --- POS CONTENT ---
    posContent: {
        flex: 1,
        paddingHorizontal: 16,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 16,
        paddingVertical: 0,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 10,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
    },
    sectionTitle: {
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 10,
    },
    suggestionsContainer: {
        marginBottom: 16,
    },
    productCard: {
        width: 110,
        height: 140,
        borderRadius: 12,
        padding: 8,
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        position: 'relative',
    },
    productImage: {
        fontSize: 28,
        marginTop: 4,
    },
    productName: {
        fontSize: 13,
        textAlign: 'center',
        fontWeight: '600',
        height: 34, // Fixed height for two lines
    },
    productPrice: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    productAddIcon: {
        position: 'absolute',
        top: -10,
        right: -10,
        backgroundColor: LOGIN_SCREEN_BACKGROUND,
        borderRadius: 15,
        padding: 2,
        // kuongeza shadow/elevation inaweza kuonekana vizuri hapa
    },
    // --- CART ---
    cartContainer: {
        flex: 1,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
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
        marginTop: 12,
        fontSize: 16,
    },
    cartItems: {
        maxHeight: 250, // Limit height of cart scroll view
    },
    cartItem: {
        flexDirection: 'column', // Badilisha kuwa column ili kugawa majina na details
        paddingVertical: 12,
        borderBottomWidth: 1,
        // borderBottomColor imewekwa inline
    },
    itemLeft: {
        marginBottom: 4,
    },
    itemName: {
        fontWeight: '700',
        fontSize: 15,
    },
    itemDetails: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    itemPrice: {
        flex: 1,
        fontSize: 12,
        color: '#757575',
    },
    quantityControl: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: LOGIN_SCREEN_BACKGROUND,
        borderRadius: 8,
        padding: 4,
    },
    quantityButton: {
        width: 28,
        height: 28,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    quantityText: {
        paddingHorizontal: 8,
        fontSize: 16,
        fontWeight: '600',
    },
    itemTotal: {
        width: 100,
        textAlign: 'right',
        fontWeight: 'bold',
        fontSize: 16,
    },
    removeButton: {
        paddingLeft: 10,
    },
    // --- SUMMARY ---
    cartSummary: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    totalRow: {
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
    },
    // --- CHECKOUT ---
    checkoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
        padding: 18,
    },
    checkoutText: {
        fontWeight: 'bold',
        fontSize: 18,
        marginLeft: 8,
    },
    // --- PLACEHOLDER ---
    centeredContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        backgroundColor: LOGIN_SCREEN_BACKGROUND,
    },
    placeholderText: {
        marginTop: 16,
        fontSize: 18,
    },
});