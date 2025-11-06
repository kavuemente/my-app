import { create } from 'zustand';

interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  stock: number;
  description?: string;
  imageUrl?: string;
  supplier?: string;
  lastUpdated: string;
}

interface ProductState {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  selectedProduct: Product | null;
  searchQuery: string;
  categoryFilter: string;
  
  // Actions
  fetchProducts: () => Promise<void>;
  getProductById: (id: string) => Product | undefined;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  selectProduct: (product: Product | null) => void;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: string) => void;
  updateStock: (id: string, quantity: number) => Promise<void>;
}

// Mock product data
const mockProducts: Product[] = [
  { 
    id: '1', 
    name: 'Brake Pad Set', 
    sku: 'BPS-2023', 
    category: 'Brakes', 
    price: 45.99, 
    stock: 24,
    description: 'High-quality ceramic brake pads for sedan models',
    supplier: 'AutoBrakes Inc.',
    lastUpdated: '2025-11-01'
  },
  { 
    id: '2', 
    name: 'Engine Oil Filter', 
    sku: 'EOF-102', 
    category: 'Engine', 
    price: 12.50, 
    stock: 36,
    supplier: 'FilterMaster',
    lastUpdated: '2025-11-03'
  },
  { 
    id: '3', 
    name: 'Spark Plug Set', 
    sku: 'SPS-440', 
    category: 'Ignition', 
    price: 28.75, 
    stock: 18,
    description: 'Set of 4 premium spark plugs',
    supplier: 'SparkTech',
    lastUpdated: '2025-10-28'
  },
  { 
    id: '4', 
    name: 'Timing Belt', 
    sku: 'TB-330', 
    category: 'Engine', 
    price: 54.25, 
    stock: 2,
    description: 'Heavy-duty timing belt for Toyota models',
    supplier: 'BeltWorks',
    lastUpdated: '2025-11-05'
  },
  { 
    id: '5', 
    name: 'Air Filter', 
    sku: 'AF-220', 
    category: 'Filtration', 
    price: 15.99, 
    stock: 3,
    supplier: 'FilterMaster',
    lastUpdated: '2025-11-02'
  },
];

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  isLoading: false,
  error: null,
  selectedProduct: null,
  searchQuery: '',
  categoryFilter: 'All',
  
  fetchProducts: async () => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // In a real app, this would be an API call
      set({ products: mockProducts, isLoading: false });
    } catch (error: any) {
      set({ error: error?.message || 'Failed to fetch products', isLoading: false });
    }
  },
  
  getProductById: (id) => {
    return get().products.find(product => product.id === id);
  },
  
  addProduct: async (product) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newProduct: Product = {
        ...product,
        id: `${Date.now()}`, // Generate simple ID
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      
      set(state => ({
        products: [...state.products, newProduct],
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error?.message || 'Failed to add product', isLoading: false });
    }
  },
  
  updateProduct: async (id, updates) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      set(state => ({
        products: state.products.map(product => 
          product.id === id 
            ? { ...product, ...updates, lastUpdated: new Date().toISOString().split('T')[0] } 
            : product
        ),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error?.message || 'Failed to update product', isLoading: false });
    }
  },
  
  deleteProduct: async (id) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      set(state => ({
        products: state.products.filter(product => product.id !== id),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error?.message || 'Failed to delete product', isLoading: false });
    }
  },
  
  selectProduct: (product) => {
    set({ selectedProduct: product });
  },
  
  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },
  
  setCategoryFilter: (category) => {
    set({ categoryFilter: category });
  },
  
  updateStock: async (id, quantity) => {
    set({ isLoading: true, error: null });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const product = get().products.find(p => p.id === id);
      
      if (!product) {
        throw new Error('Product not found');
      }
      
      // Update stock quantity
      set(state => ({
        products: state.products.map(p => 
          p.id === id 
            ? { ...p, stock: p.stock + quantity, lastUpdated: new Date().toISOString().split('T')[0] } 
            : p
        ),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error?.message || 'Failed to update stock', isLoading: false });
    }
  }
}));
