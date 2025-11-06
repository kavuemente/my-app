import { create } from 'zustand';

interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
}

interface SaleItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
}

interface Sale {
  id: string;
  items: SaleItem[];
  customerId?: string;
  customerName?: string;
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: 'cash' | 'credit' | 'bank_transfer' | 'mobile_money';
  status: 'completed' | 'pending' | 'cancelled';
  date: string;
  staffId: string;
  staffName: string;
  notes?: string;
}

interface SalesState {
  sales: Sale[];
  currentSale: Sale | null;
  cartItems: SaleItem[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchSales: () => Promise<void>;
  getSaleById: (id: string) => Sale | undefined;
  addItemToCart: (item: SaleItem) => void;
  removeItemFromCart: (itemId: string) => void;
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  createSale: (sale: Omit<Sale, 'id'>) => Promise<string>;
  updateSaleStatus: (id: string, status: Sale['status']) => Promise<void>;
  calculateCartTotal: () => { subtotal: number; tax: number; total: number };
}

// Mock sales data
const mockSales: Sale[] = [
  {
    id: '1',
    items: [
      {
        id: '101',
        productId: '1',
        productName: 'Brake Pad Set',
        quantity: 1,
        price: 45.99,
        total: 45.99
      },
      {
        id: '102',
        productId: '3',
        productName: 'Spark Plug Set',
        quantity: 2,
        price: 28.75,
        total: 57.50
      }
    ],
    customerId: 'c1',
    customerName: 'John Smith',
    subtotal: 103.49,
    tax: 12.42,
    total: 115.91,
    paymentMethod: 'cash',
    status: 'completed',
    date: '2025-11-05',
    staffId: 's1',
    staffName: 'John Doe'
  },
  {
    id: '2',
    items: [
      {
        id: '201',
        productId: '2',
        productName: 'Engine Oil Filter',
        quantity: 3,
        price: 12.50,
        total: 37.50
      }
    ],
    customerName: 'Walk-in Customer',
    subtotal: 37.50,
    tax: 4.50,
    total: 42.00,
    paymentMethod: 'credit',
    status: 'completed',
    date: '2025-11-04',
    staffId: 's1',
    staffName: 'John Doe'
  }
];

export const useSalesStore = create<SalesState>((set, get) => ({
  sales: [],
  currentSale: null,
  cartItems: [],
  isLoading: false,
  error: null,
  
  fetchSales: async () => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // In a real app, this would be an API call
      set({ sales: mockSales, isLoading: false });
    } catch (error: any) {
      set({ error: error?.message || 'Failed to fetch sales', isLoading: false });
    }
  },
  
  getSaleById: (id) => {
    return get().sales.find(sale => sale.id === id);
  },
  
  addItemToCart: (item) => {
    const { cartItems } = get();
    const existingItem = cartItems.find(i => i.productId === item.productId);
    
    if (existingItem) {
      // Update quantity if item already exists in cart
      set(state => ({
        cartItems: state.cartItems.map(i => 
          i.productId === item.productId 
            ? { 
                ...i, 
                quantity: i.quantity + item.quantity,
                total: (i.quantity + item.quantity) * i.price 
              } 
            : i
        )
      }));
    } else {
      // Add new item to cart
      set(state => ({
        cartItems: [...state.cartItems, item]
      }));
    }
  },
  
  removeItemFromCart: (itemId) => {
    set(state => ({
      cartItems: state.cartItems.filter(item => item.id !== itemId)
    }));
  },
  
  updateCartItemQuantity: (itemId, quantity) => {
    if (quantity <= 0) return;
    
    set(state => ({
      cartItems: state.cartItems.map(item => 
        item.id === itemId 
          ? { ...item, quantity, total: quantity * item.price } 
          : item
      )
    }));
  },
  
  clearCart: () => {
    set({ cartItems: [] });
  },
  
  createSale: async (saleData) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newSale: Sale = {
        ...saleData,
        id: `sale_${Date.now()}`
      };
      
      set(state => ({
        sales: [newSale, ...state.sales],
        currentSale: newSale,
        cartItems: [], // Clear cart after sale
        isLoading: false
      }));
      
      return newSale.id;
    } catch (error: any) {
      set({ error: error?.message || 'Failed to create sale', isLoading: false });
      throw error;
    }
  },
  
  updateSaleStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      set(state => ({
        sales: state.sales.map(sale => 
          sale.id === id ? { ...sale, status } : sale
        ),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error?.message || 'Failed to update sale status', isLoading: false });
    }
  },
  
  calculateCartTotal: () => {
    const { cartItems } = get();
    const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);
    const taxRate = 0.12; // 12% tax rate
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    
    return { subtotal, tax, total };
  }
}));
