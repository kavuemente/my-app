import { createRepository } from './dbHelper'; 
import { generateUniqueId } from '../utils/helpers'; 

// --- INTERFACES ZAKO ZOTE ---
export interface User {
  id: number;
  user_id: string;
  name: string;
  username: string;
  password_hash: string;
  role: string;
  contact?: string;
  email?: string;
  branch?: string;
  status: 'active' | 'inactive';
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface Role {
  id: number;
  role_id: string;
  role_name: string;
  permissions: string; 
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: number;
  supplier_id: string;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  address?: string;
  payment_terms?: string;
  notes?: string;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  category_id: string;
  name: string;
  description?: string;
  parent_id?: string;
  created_at: string;
  updated_at: string;
}

export interface SparePart {
  id: number;
  part_id: string;
  category_id: string;
  supplier_id: string;
  name: string;
  model?: string;
  serial_number?: string;
  barcode?: string;
  cost_price: number;
  selling_price: number;
  quantity: number;
  reorder_level: number;
  location?: string;
  description?: string;
  image_url?: string;
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: number;
  sale_id: string;
  user_id: string;
  customer_name?: string;
  customer_contact?: string;
  date: string;
  payment_mode: string;
  subtotal: number;
  tax: number;
  discount: number;
  total_amount: number;
  status: 'pending' | 'completed' | 'cancelled';
  notes?: string;
  sync_status: 'synced' | 'not_synced';
  created_at: string;
  updated_at: string;
}

export interface SaleItem {
  id: number;
  sale_item_id: string;
  sale_id: string;
  part_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: string;
}

export interface Return {
  id: number;
  return_id: string;
  sale_item_id: string;
  user_id: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approved_by?: string;
  date_returned: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrder {
  id: number;
  po_id: string;
  supplier_id: string;
  created_by: string;
  status: 'pending' | 'approved' | 'received' | 'cancelled';
  expected_delivery?: string;
  date_created: string;
  total_cost: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PurchaseItem {
  id: number;
  po_item_id: string;
  po_id: string;
  part_id: string;
  quantity: number;
  unit_cost: number;
  subtotal: number;
  received_quantity: number;
  created_at: string;
  updated_at: string;
}

export interface UnauthorizedSpare {
  id: number;
  incident_id: string;
  part_id?: string;
  reported_by: string;
  description: string;
  action_taken?: string;
  status: 'pending' | 'resolved' | 'closed';
  date_reported: string;
  resolved_by?: string;
  date_resolved?: string;
  created_at: string;
  updated_at: string;
}

export interface InventoryAudit {
  id: number;
  audit_id: string;
  performed_by: string;
  part_id: string;
  physical_count: number;
  system_count: number;
  adjustment: number;
  date: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: number;
  notification_id: string;
  user_id: string;
  type: string;
  message: string;
  status: 'read' | 'unread';
  created_at: string;
  read_at?: string;
}

export interface UserActivityLog {
  id: number;
  log_id: string;
  user_id: string;
  action: string;
  timestamp: string;
  device_info?: string;
  ip_address?: string;
  created_at: string;
}

export interface SyncQueueItem {
  id: number;
  queue_id: string;
  entity_type: string;
  entity_id: string;
  action: 'create' | 'update' | 'delete';
  data: string;  
  status: 'pending' | 'processing' | 'success' | 'error';
  retry_count: number;
  error?: string;
  created_at: string;
  updated_at: string;
}

// --- REPOSITORY BASE DECLARATIONS ---
const userBaseRepository = createRepository<User>('users', 'user_id');
const roleBaseRepository = createRepository<Role>('roles', 'role_id');
const supplierBaseRepository = createRepository<Supplier>('suppliers', 'supplier_id');
const categoryBaseRepository = createRepository<Category>('categories', 'category_id');
const sparePartBaseRepository = createRepository<SparePart>('spare_parts', 'part_id');
const saleBaseRepository = createRepository<Sale>('sales', 'sale_id');
const saleItemBaseRepository = createRepository<SaleItem>('sale_items', 'sale_item_id'); 


// --- EXPORT REPOSITORIES (ZILIZOREKEBISHWA) ---

export const userRepository = {
  ...userBaseRepository,
  
  // KAZI YA ZAMANI (findByEmail) imebaki kwa sababu inaweza kutumika kwingine
  findByEmail: async (email: string): Promise<User | null> => {
    const users = await userBaseRepository.query('email = ?', [email]);
    return users.length > 0 ? users[0] : null;
  },

  // KAZI MPYA: Tafuta mtumiaji kwa username
  findByUsername: async (username: string): Promise<User | null> => {
    const users = await userBaseRepository.query('username = ?', [username]);
    return users.length > 0 ? users[0] : null;
  },
  
  createUser: async (userData: Omit<User, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<string> => {
    const user_id = `user_${generateUniqueId()}`;
    const result = await userBaseRepository.create(userData, user_id);
    return typeof result === 'number' ? String(result) : result;
  },

  verifyCredentials: async (loginIdentifier: string, passwordHash: string): Promise<User | null> => {
    // Inafanya kazi kutafuta kwa email au username
    const users = await userBaseRepository.query('(username = ? OR email = ?) AND password_hash = ?', [loginIdentifier, loginIdentifier, passwordHash]);
    return users.length > 0 ? users[0] : null;
  },

  updateLastLogin: async (userId: string): Promise<void> => {
    await userBaseRepository.update(userId, { last_login: new Date().toISOString() });
  }
};

export const roleRepository = {
  ...roleBaseRepository,
  
  createRole: async (roleData: Omit<Role, 'id' | 'role_id' | 'created_at' | 'updated_at'>): Promise<string> => {
    const role_id = `role_${generateUniqueId()}`;
    const result = await roleBaseRepository.create(roleData, role_id);
    return typeof result === 'number' ? String(result) : result;
  }
};

export const supplierRepository = {
  ...supplierBaseRepository,
  
  createSupplier: async (supplierData: Omit<Supplier, 'id' | 'supplier_id' | 'created_at' | 'updated_at'>): Promise<string> => {
    const supplier_id = `sup_${generateUniqueId()}`;
    const result = await supplierBaseRepository.create(supplierData, supplier_id);
    return typeof result === 'number' ? String(result) : result;
  }
};

export const categoryRepository = {
  ...categoryBaseRepository,
  
  createCategory: async (categoryData: Omit<Category, 'id' | 'category_id' | 'created_at' | 'updated_at'>): Promise<string> => {
    const category_id = `cat_${generateUniqueId()}`;
    const result = await categoryBaseRepository.create(categoryData, category_id);
    return typeof result === 'number' ? String(result) : result;
  },

  getCategoryWithSubcategories: async (parentId: string | null): Promise<Category[]> => {
    if (parentId) {
      return categoryBaseRepository.query('parent_id = ?', [parentId]);
    } else {
      return categoryBaseRepository.query('parent_id IS NULL OR parent_id = ""', []);
    }
  }
};

export const sparePartRepository = {
  ...sparePartBaseRepository,
  
  createPart: async (partData: Omit<SparePart, 'id' | 'part_id' | 'created_at' | 'updated_at'>): Promise<string> => {
    const part_id = `part_${generateUniqueId()}`;
    const result = await sparePartBaseRepository.create(partData, part_id);
    return typeof result === 'number' ? String(result) : result;
  },
  
  getLowStockParts: async (): Promise<SparePart[]> => {
    return sparePartBaseRepository.query('quantity <= reorder_level AND status = "active"', []);
  },
  
  searchParts: async (searchTerm: string, categoryId?: string): Promise<SparePart[]> => {
    let query = 'name LIKE ? OR serial_number LIKE ? OR barcode LIKE ?';
    const params = [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`];
    
    if (categoryId) {
      query += ' AND category_id = ?';
      params.push(categoryId);
    }
    
    return sparePartBaseRepository.query(query, params);
  },
  
  updateStock: async (partId: string, quantity: number): Promise<void> => {
    const part = await sparePartBaseRepository.getById(partId);
    if (!part) throw new Error(`Part with ID ${partId} not found`);
    
    const newQuantity = Math.max(0, part.quantity + quantity);
    await sparePartBaseRepository.update(partId, { quantity: newQuantity });
  }
};

export const saleRepository = {
  ...saleBaseRepository,
  
  // Create sale with items
  createSale: async (
    saleData: Omit<Sale, 'id' | 'sale_id' | 'created_at' | 'updated_at'>, 
    items: Omit<SaleItem, 'id' | 'sale_item_id' | 'sale_id' | 'created_at'>[]
  ): Promise<string> => {
    const db = require('./dbHelper').getDatabase(); // Hakikisha hapa unapata database
    if (!db) throw new Error('Database not available');
    
    const sale_id = `sale_${generateUniqueId()}`;
    const now = new Date().toISOString();

    // Aina ya SQLTransaction (Inaweza kuwa tofauti kulingana na toleo la expo-sqlite)
    interface SQLTransaction {
      executeSql(
        sqlStatement: string,
        args: any[],
        callback: (tx: SQLTransaction, resultSet: any) => void,
        errorCallback: (tx: SQLTransaction, error: Error) => boolean
      ): void;
    }
    
    return new Promise((resolve, reject) => {
      // Hii ni API ya zamani ya Expo-SQLite (callback based). 
      // Kama unatumia toleo jipya (expo-sqlite/next) unapaswa kutumia db.withTxn.
      // Kwa sasa, naendelea na msimbo wako wa transaction.
      db.transaction(
        (tx: SQLTransaction) => {
          // 1. Insert sale record
          tx.executeSql(
            `INSERT INTO sales (
              sale_id, user_id, customer_name, customer_contact, date, payment_mode, subtotal, tax, discount, total_amount, status, sync_status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              sale_id, saleData.user_id, saleData.customer_name, saleData.customer_contact, 
              saleData.date || now, saleData.payment_mode, saleData.subtotal, saleData.tax, 
              saleData.discount, saleData.total_amount, saleData.status || 'completed', 
              'not_synced', now, now
            ],
            () => {},
            (tx, error) => { console.error('Error inserting sale:', error); return true; }
          );

          // 2. Insert each sale item & Update product stock
          items.forEach((item, i) => {
            const sale_item_id = `item_${sale_id}_${i + 1}`;
            
            // Insert sale item
            tx.executeSql(
              `INSERT INTO sale_items (
                sale_item_id, sale_id, part_id, quantity, unit_price, subtotal, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [sale_item_id, sale_id, item.part_id, item.quantity, item.unit_price, item.subtotal, now],
              () => {},
              (tx, error) => { console.error('Error inserting sale item:', error); return true; }
            );
            
            // Update product stock (Subtract)
            tx.executeSql(
              'UPDATE spare_parts SET quantity = quantity - ?, updated_at = ? WHERE part_id = ?',
              [item.quantity, now, item.part_id],
              () => {},
              (tx, error) => { console.error('Error updating product stock:', error); return true; }
            );
          });
          
          // 3. Add to sync queue (Kama unahitaji sync queue)
          tx.executeSql(
            `INSERT INTO sync_queue (
              queue_id, entity_type, entity_id, action, data, status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              `sync_${generateUniqueId()}`,
              'sale',
              sale_id,
              'create',
              JSON.stringify({ sale: { ...saleData, sale_id }, items }),
              'pending',
              now,
              now
            ],
            () => {},
            (tx, error) => { console.error('Error adding to sync queue:', error); return true; }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        },
        () => {
          resolve(sale_id);
        }
      );
    });
  },
  
  // Get sale with items
  getSaleWithItems: async (saleId: string): Promise<{ sale: Sale; items: SaleItem[] } | null> => {
    const sale = await saleBaseRepository.getById(saleId);
    if (!sale) return null;
    
    const items = await saleItemBaseRepository.query('sale_id = ?', [saleId]);
    return { sale, items };
  },
  
  // Get sales by date range
  getSalesByDateRange: async (startDate: string, endDate: string, userId?: string): Promise<Sale[]> => {
    let query = 'date >= ? AND date <= ?';
    const params = [startDate, endDate];
    
    if (userId) {
      query += ' AND user_id = ?';
      params.push(userId);
    }
    
    return saleBaseRepository.query(query, params);
  }
};

// Add repositories for other entities (Hizi hazihitaji mabadiliko ya findByEmail)
export const returnRepository = createRepository<Return>('returns', 'return_id');
export const purchaseOrderRepository = createRepository<PurchaseOrder>('purchase_orders', 'po_id');
export const purchaseItemRepository = createRepository<PurchaseItem>('purchase_items', 'po_item_id');
export const unauthorizedSpareRepository = createRepository<UnauthorizedSpare>('unauthorized_spares', 'incident_id');
export const inventoryAuditRepository = createRepository<InventoryAudit>('inventory_audit', 'audit_id');
export const notificationRepository = createRepository<Notification>('notifications', 'notification_id');
export const userActivityLogRepository = createRepository<UserActivityLog>('user_activity_log', 'log_id');
export const syncQueueRepository = createRepository<SyncQueueItem>('sync_queue', 'queue_id');

// Export a function to get a repository by entity name
export function getRepository(entityName: string): any {
  switch (entityName) {
    case 'users': return userRepository;
    case 'roles': return roleRepository;
    case 'suppliers': return supplierRepository;
    case 'categories': return categoryRepository;
    case 'spare_parts': return sparePartRepository;
    case 'sales': return saleRepository;
    case 'returns': return returnRepository;
    case 'purchase_orders': return purchaseOrderRepository;
    case 'purchase_items': return purchaseItemRepository;
    case 'unauthorized_spares': return unauthorizedSpareRepository;
    case 'inventory_audit': return inventoryAuditRepository;
    case 'notifications': return notificationRepository;
    case 'user_activity_log': return userActivityLogRepository;
    case 'sync_queue': return syncQueueRepository;
    default: throw new Error(`Repository for entity ${entityName} not found`);
  }
}