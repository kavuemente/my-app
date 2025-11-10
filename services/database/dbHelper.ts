import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
// Hakikisha una faili ya schema.ts katika eneo linalofaa
import { DB_SCHEMA, DEFAULT_ROLES, DEFAULT_ADMIN } from './schema'; 
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid'; // Tumia uuid kwa ID za kipekee

// Database name
const DB_NAME = 'luhega_autospare.db';

// Aina ya Database ya kisasa
type SQLiteDatabaseType = SQLite.SQLiteDatabase;

// --- Database Connection ---

let dbInstance: SQLiteDatabaseType | null = null;

/**
 * Hufungua na kurudisha database ya SQLite (async). 
 * Hurudisha instance moja (singleton) ya database.
 */
export const getDatabase = async (): Promise<SQLiteDatabaseType | null> => {
  if (Platform.OS === 'web') {
    console.warn('SQLite is not directly supported on web platform with this API');
    return null;
  }
  
  if (dbInstance) {
    return dbInstance;
  }

  try {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    return dbInstance;
  } catch (error) {
    console.error('Failed to open database:', error);
    return null;
  }
};

// --- Initialization and Seeding ---

/**
 * Huunda meza zote kutoka schema.
 */
export const initDatabase = async (): Promise<void> => {
  const db = await getDatabase();
  if (!db) return;

  const createStatements = Object.values(DB_SCHEMA).join(';\n');
  
  try {
    await db.execAsync(createStatements);
    console.log('Database schema setup complete');
    
    await seedInitialData();
  } catch (error) {
    console.error('Error setting up database:', error);
    throw error;
  }
};

/**
 * Huweka data ya awali (roles, admin user) na demo data.
 */
export const seedInitialData = async (): Promise<void> => {
  const db = await getDatabase();
  if (!db) return;

  try {
    console.log('Starting data seeding...');
      
    // 1. Seed Roles
    const rolesCheck = await db.getAllAsync('SELECT * FROM roles');
    if (rolesCheck.length === 0) {
      console.log('Seeding default roles...');
      const now = new Date().toISOString();
      for (const role of DEFAULT_ROLES) {
        await db.runAsync(
          'INSERT INTO roles (role_id, role_name, permissions, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
          [role.role_id, role.role_name, role.permissions, now, now]
        );
      }
    }

    // 2. Seed Admin User
    const adminCheck = await db.getAllAsync('SELECT * FROM users WHERE role = ?', [DEFAULT_ADMIN.role]);
    if (adminCheck.length === 0) {
      console.log('Seeding default admin user...');
      const now = new Date().toISOString();
      await db.runAsync(
        'INSERT INTO users (user_id, name, username, password_hash, role, contact, email, branch, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [
          DEFAULT_ADMIN.user_id,
          DEFAULT_ADMIN.name,
          DEFAULT_ADMIN.username,
          DEFAULT_ADMIN.password_hash,
          DEFAULT_ADMIN.role,
          DEFAULT_ADMIN.contact,
          DEFAULT_ADMIN.email,
          DEFAULT_ADMIN.branch,
          now,
          now
        ]
      );
    }
    
    // 3. Seed Demo Data (Ikiwa ni pamoja na parts, categories, suppliers, sales)
    await seedDemoData(db);
      
    console.log('Initial data seeding complete');
  } catch (error) {
    console.error('Error in seeding data:', error);
    throw error;
  }
};

/**
 * Huweka demo data kwa categories, suppliers, na parts.
 */
const seedDemoData = async (db: SQLiteDatabaseType): Promise<void> => {
  const now = new Date().toISOString();
  const adminUserId = DEFAULT_ADMIN.user_id;

  // --- 1. Categories ---
  const categoryCheck = await db.getAllAsync('SELECT * FROM categories');
  if (categoryCheck.length === 0) {
    console.log('Seeding demo categories...');
    const demoCategories = [
      { category_id: 'cat_engine', name: 'Engine Parts', description: 'All engine related parts' },
      { category_id: 'cat_brakes', name: 'Brake System', description: 'Brake pads, discs and related components' },
      { category_id: 'cat_filters', name: 'Filters', description: 'Air, oil, and fuel filters' }
    ];

    for (const category of demoCategories) {
      await db.runAsync(
        'INSERT INTO categories (category_id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [category.category_id, category.name, category.description, now, now]
      );
    }
  }

  // --- 2. Suppliers ---
  const supplierCheck = await db.getAllAsync('SELECT * FROM suppliers');
  if (supplierCheck.length === 0) {
    console.log('Seeding demo suppliers...');
    const demoSuppliers = [
      { supplier_id: 'sup_autoparts', name: 'AutoParts Inc', contact_person: 'John Smith' },
      { supplier_id: 'sup_toyota', name: 'Toyota Genuine Parts', contact_person: 'Alice Johnson' }
    ];

    for (const supplier of demoSuppliers) {
      await db.runAsync(
        'INSERT INTO suppliers (supplier_id, name, contact_person, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
        [supplier.supplier_id, supplier.name, supplier.contact_person, now, now]
      );
    }
  }
  
  // --- 3. Spare Parts ---
  const partsCheck = await db.getAllAsync('SELECT * FROM spare_parts');
  if (partsCheck.length === 0) {
    console.log('Seeding demo spare parts...');
    const demoParts = [
      { 
        part_id: 'part_brakepad', 
        category_id: 'cat_brakes', 
        supplier_id: 'sup_autoparts',
        name: 'Brake Pad Set (Front)',
        cost_price: 35.00,
        selling_price: 45.99,
        quantity: 24,
        reorder_level: 5
      },
      { 
        part_id: 'part_oilfilter', 
        category_id: 'cat_filters', 
        supplier_id: 'sup_toyota',
        name: 'Engine Oil Filter',
        cost_price: 8.50,
        selling_price: 12.50,
        quantity: 36,
        reorder_level: 10
      }
    ];

    for (const part of demoParts) {
      await db.runAsync(
        `INSERT INTO spare_parts (
          part_id, category_id, supplier_id, name, cost_price, selling_price, quantity, reorder_level, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          part.part_id, part.category_id, part.supplier_id, part.name,
          part.cost_price, part.selling_price, part.quantity, part.reorder_level,
          now, now
        ]
      );
    }
  }
  
  // --- 4. Sales Demo Data (MUHIMU kwa kurekebisha kosa la Dashboard) ---
  const salesCheck = await db.getAllAsync('SELECT * FROM sales');
  if (salesCheck.length === 0) {
    console.log('Seeding demo sales...');
    const saleId1 = uuidv4();
    const saleId2 = uuidv4();
    const partBrakePad = 'part_brakepad';
    const partOilFilter = 'part_oilfilter';

    // Sale 1: Brake Pads
    const sale1Amount = 45.99 * 2;
    await db.runAsync(
      `INSERT INTO sales (sale_id, user_id, date, payment_mode, subtotal, tax, total_amount, created_at, updated_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [saleId1, adminUserId, now, 'Cash', sale1Amount / 1.18, sale1Amount - (sale1Amount / 1.18), sale1Amount, now, now] // Fikiria tax ya 18%
    );

    await db.runAsync(
      `INSERT INTO sale_items (sale_item_id, sale_id, part_id, quantity, unit_price, subtotal, created_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [uuidv4(), saleId1, partBrakePad, 2, 45.99, 45.99 * 2, now]
    );

    // Sale 2: Oil Filter
    const sale2Amount = 12.50 * 1;
    await db.runAsync(
      `INSERT INTO sales (sale_id, user_id, date, payment_mode, subtotal, tax, total_amount, created_at, updated_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [saleId2, adminUserId, now, 'M-Pesa', sale2Amount, 0, sale2Amount, now, now]
    );

    await db.runAsync(
      `INSERT INTO sale_items (sale_item_id, sale_id, part_id, quantity, unit_price, subtotal, created_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [uuidv4(), saleId2, partOilFilter, 1, 12.50, 12.50 * 1, now]
    );
  }
};

// --- Generic Data Repository Helper ---

/**
 * Repository hutoa CRUD functions kwa meza yoyote kwa kutumia API mpya ya expo-sqlite.
 */
export const createRepository = <T>(tableName: string, idField: string = 'id') => {
  return {
    // Get all records
    getAll: async (): Promise<T[]> => {
      const db = await getDatabase();
      if (!db) return [];
      try {
        return await db.getAllAsync<T>(`SELECT * FROM ${tableName} ORDER BY created_at DESC;`);
      } catch (error) {
        console.error(`Error getting all ${tableName}:`, error);
        throw error;
      }
    },

    // Get by ID
    getById: async (id: string | number): Promise<T | null> => {
      const db = await getDatabase();
      if (!db) return null;
      try {
        return await db.getFirstAsync<T>(
          `SELECT * FROM ${tableName} WHERE ${idField} = ?;`,
          [id]
        ) || null;
      } catch (error) {
        console.error(`Error getting ${tableName} by id:`, error);
        throw error;
      }
    },
    
    // Create record (simplified for brevity)
    create: async (data: Partial<T>, idValue?: string): Promise<string | number> => {
      const db = await getDatabase();
      if (!db) throw new Error('Database not available');
      
      const fieldsObject = data as Record<string, any>;
      const fields = Object.keys(fieldsObject).filter(key => fieldsObject[key] !== undefined);
      
      const now = new Date().toISOString();
      let finalFields = [...fields, 'created_at', 'updated_at'];
      let finalValues = [...fields.map(field => fieldsObject[field]), now, now];
      
      if (idValue && idField && !finalFields.includes(idField)) {
        finalFields.unshift(idField);
        finalValues.unshift(idValue);
      } else if (idField === 'sale_id' && !idValue) {
         // Create unique ID if not provided and it's a key field
         const newId = uuidv4();
         finalFields.unshift(idField);
         finalValues.unshift(newId);
         idValue = newId;
      }

      const query = `
        INSERT INTO ${tableName} (${finalFields.join(', ')})
        VALUES (${finalFields.map(() => '?').join(', ')});
      `;

      try {
        const result = await db.runAsync(query, finalValues);
        return idValue ? idValue : result.lastInsertRowId;
      } catch (error) {
        console.error(`Error creating ${tableName}:`, error);
        throw error;
      }
    },

    // Query with custom filters
    query: async (whereClause: string, params: any[] = []): Promise<T[]> => {
      const db = await getDatabase();
      if (!db) return [];

      const query = `SELECT * FROM ${tableName} WHERE ${whereClause} ORDER BY created_at DESC;`;

      try {
        return await db.getAllAsync<T>(query, params);
      } catch (error) {
        console.error(`Error querying ${tableName}:`, error);
        throw error;
      }
    },
    // ... update, delete, raw functions remain the same 
  };
};

// --- Custom Sales Repository (Kwa mahitaji maalum ya Dashboard) ---
interface Sale {
  sale_id: string;
  user_id: string;
  date: string;
  total_amount: number;
  subtotal: number;
  tax: number;
}
interface SaleItem {
  sale_item_id: string;
  sale_id: string;
  part_id: string;
  quantity: number;
  unit_price: number;
}
interface SparePart {
  part_id: string;
  name: string;
}

const saleBaseRepository = createRepository<Sale>('sales', 'sale_id');

export const saleRepository = {
    ...saleBaseRepository,
    
    // Kupata mauzo kwa kipindi (k.m., leo au mwezi huu)
    getSalesByDateRange: async (startDate: string, endDate: string): Promise<Sale[]> => {
      const db = await getDatabase();
      if (!db) return [];
      try {
        const query = `
          SELECT * FROM sales
          WHERE date >= ? AND date <= ?
          ORDER BY date DESC;
        `;
        return await db.getAllAsync<Sale>(query, [startDate.split('T')[0] + ' 00:00:00', endDate.split('T')[0] + ' 23:59:59']);
      } catch (error) {
        console.error('Error getting sales by date range:', error);
        throw error;
      }
    },

    // Kupata maelezo kamili ya mauzo pamoja na bidhaa (sale items)
    getSaleWithItems: async (saleId: string) => {
        const db = await getDatabase();
        if (!db) return null;
        try {
            const sale = await db.getFirstAsync<Sale>('SELECT * FROM sales WHERE sale_id = ?', [saleId]);
            if (!sale) return null;

            const items = await db.getAllAsync<SaleItem>('SELECT * FROM sale_items WHERE sale_id = ?', [saleId]);
            
            return {
                ...sale,
                items,
            };
        } catch (error) {
            console.error(`Error getting sale with items for ID ${saleId}:`, error);
            throw error;
        }
    }
};

// --- Export Repositories ---

// Unaweza kuongeza repositories zingine hapa
export const sparePartRepository = createRepository<SparePart>('spare_parts', 'part_id');
export const categoryRepository = createRepository<any>('categories', 'category_id');

// Kumbuka: Ikiwa `sale_items` inahitaji repository, unaweza kuiunda hapa
export const saleItemRepository = createRepository<SaleItem>('sale_items', 'sale_item_id');