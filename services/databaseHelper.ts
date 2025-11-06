import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

// Database name
const DB_NAME = 'luhega_autospare.db';

// Define proper typings for SQLite
type SQLResultSet = {
  insertId: number;
  rows: {
    length: number;
    item: (idx: number) => any;
    _array: any[];
  };
  rowsAffected: number;
};

type SQLTxCallback = (transaction: SQLTransaction) => void;
type SQLErrorCallback = (error: Error) => void;
type SQLSuccessCallback = () => void;

interface SQLTransaction {
  executeSql(
    sqlStatement: string,
    args?: any[],
    callback?: (tx: SQLTransaction, resultSet: SQLResultSet) => void,
    errorCallback?: (tx: SQLTransaction, error: Error) => boolean
  ): void;
}

interface SQLiteDatabaseType {
  transaction(txCallback: SQLTxCallback, errorCallback?: SQLErrorCallback, successCallback?: SQLSuccessCallback): void;
  readTransaction(txCallback: SQLTxCallback, errorCallback?: SQLErrorCallback, successCallback?: SQLSuccessCallback): void;
}

// Get the database instance
export const getDatabase = (): SQLiteDatabaseType | null => {
  if (Platform.OS === 'web') {
    // SQLite is not supported on web
    console.warn('SQLite is not supported on web platform');
    return null;
  }
  try {
    // Use the current version of expo-sqlite API
    // Cast to any first to avoid TypeScript errors
    return (SQLite as any).openDatabase(DB_NAME);
  } catch (error) {
    console.error('Failed to open database:', error);
    return null;
  }
};

// Initialize the database with necessary tables
export const initDatabase = async (): Promise<void> => {
  const db = getDatabase();
  if (!db) return;
  
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: SQLTransaction) => {
        // Users table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT UNIQUE,
            name TEXT NOT NULL,
            email TEXT UNIQUE,
            role TEXT NOT NULL,
            branch TEXT,
            last_login TEXT,
            created_at TEXT
          );`,
          [],
          () => {},
          (_: SQLTransaction, error: Error) => {
            console.error('Error creating users table:', error);
            return true;
          }
        );

        // Products table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id TEXT UNIQUE,
            name TEXT NOT NULL,
            sku TEXT UNIQUE,
            category TEXT,
            price REAL NOT NULL,
            stock INTEGER DEFAULT 0,
            description TEXT,
            supplier TEXT,
            image_url TEXT,
            last_updated TEXT,
            sync_status TEXT DEFAULT 'synced',
            created_at TEXT
          );`,
          [],
          () => {},
          (_: SQLTransaction, error: Error) => {
            console.error('Error creating products table:', error);
            return true;
          }
        );

        // Categories table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_id TEXT UNIQUE,
            name TEXT NOT NULL,
            description TEXT,
            created_at TEXT
          );`,
          [],
          () => {},
          (_: SQLTransaction, error: Error) => {
            console.error('Error creating categories table:', error);
            return true;
          }
        );

        // Suppliers table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS suppliers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            supplier_id TEXT UNIQUE,
            name TEXT NOT NULL,
            contact_person TEXT,
            phone TEXT,
            email TEXT,
            address TEXT,
            created_at TEXT
          );`,
          [],
          () => {},
          (_: SQLTransaction, error: Error) => {
            console.error('Error creating suppliers table:', error);
            return true;
          }
        );

        // Sales table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS sales (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sale_id TEXT UNIQUE,
            customer_name TEXT,
            customer_id TEXT,
            subtotal REAL NOT NULL,
            tax REAL NOT NULL,
            total REAL NOT NULL,
            payment_method TEXT NOT NULL,
            status TEXT NOT NULL,
            staff_id TEXT,
            staff_name TEXT,
            notes TEXT,
            sync_status TEXT DEFAULT 'not_synced',
            created_at TEXT
          );`,
          [],
          () => {},
          (_: SQLTransaction, error: Error) => {
            console.error('Error creating sales table:', error);
            return true;
          }
        );

        // Sale items table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS sale_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            item_id TEXT UNIQUE,
            sale_id TEXT,
            product_id TEXT,
            product_name TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL,
            total REAL NOT NULL,
            created_at TEXT,
            FOREIGN KEY (sale_id) REFERENCES sales (sale_id)
          );`,
          [],
          () => {},
          (_: SQLTransaction, error: Error) => {
            console.error('Error creating sale_items table:', error);
            return true;
          }
        );

        // Sync logs table
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS sync_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            entity_type TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            action TEXT NOT NULL,
            status TEXT NOT NULL,
            error TEXT,
            created_at TEXT
          );`,
          [],
          () => {},
          (_: SQLTransaction, error: Error) => {
            console.error('Error creating sync_logs table:', error);
            return true;
          }
        );
      },
      (error: Error) => {
        console.error('Error setting up database:', error);
        reject(error);
      },
      () => {
        console.log('Database setup complete');
        resolve();
      }
    );
  });
};

// Database repository for products
export const productRepository = {
  // Get all products
  getAll: async (): Promise<any[]> => {
    const db = getDatabase();
    if (!db) return [];

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: SQLTransaction) => {
          tx.executeSql(
            'SELECT * FROM products ORDER BY name ASC;',
            [],
            (_: SQLTransaction, result: SQLResultSet) => {
              resolve(result.rows._array);
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error getting products:', error);
              reject(error);
              return true;
            }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        }
      );
    });
  },

  // Get product by ID
  getById: async (productId: string): Promise<any | null> => {
    const db = getDatabase();
    if (!db) return null;

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: SQLTransaction) => {
          tx.executeSql(
            'SELECT * FROM products WHERE product_id = ?;',
            [productId],
            (_: SQLTransaction, result: SQLResultSet) => {
              if (result.rows.length > 0) {
                resolve(result.rows.item(0));
              } else {
                resolve(null);
              }
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error getting product:', error);
              reject(error);
              return true;
            }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        }
      );
    });
  },

  // Create product
  create: async (product: any): Promise<string> => {
    const db = getDatabase();
    if (!db) throw new Error('Database not available');

    const productId = `prod_${Date.now()}`;
    const now = new Date().toISOString();

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: SQLTransaction) => {
          tx.executeSql(
            `INSERT INTO products (
              product_id, name, sku, category, price, stock, 
              description, supplier, image_url, last_updated, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            [
              productId,
              product.name,
              product.sku,
              product.category,
              product.price,
              product.stock || 0,
              product.description || null,
              product.supplier || null,
              product.imageUrl || null,
              now,
              now
            ],
            () => {
              resolve(productId);
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error creating product:', error);
              reject(error);
              return true;
            }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        }
      );
    });
  },

  // Update product
  update: async (productId: string, updates: any): Promise<void> => {
    const db = getDatabase();
    if (!db) throw new Error('Database not available');

    const now = new Date().toISOString();

    // Build update query dynamically based on provided fields
    const updateFields: string[] = [];
    const params: any[] = [];

    if (updates.name !== undefined) {
      updateFields.push('name = ?');
      params.push(updates.name);
    }

    if (updates.sku !== undefined) {
      updateFields.push('sku = ?');
      params.push(updates.sku);
    }

    if (updates.category !== undefined) {
      updateFields.push('category = ?');
      params.push(updates.category);
    }

    if (updates.price !== undefined) {
      updateFields.push('price = ?');
      params.push(updates.price);
    }

    if (updates.stock !== undefined) {
      updateFields.push('stock = ?');
      params.push(updates.stock);
    }

    if (updates.description !== undefined) {
      updateFields.push('description = ?');
      params.push(updates.description);
    }

    if (updates.supplier !== undefined) {
      updateFields.push('supplier = ?');
      params.push(updates.supplier);
    }

    if (updates.imageUrl !== undefined) {
      updateFields.push('image_url = ?');
      params.push(updates.imageUrl);
    }

    // Always update last_updated and sync_status
    updateFields.push('last_updated = ?');
    params.push(now);
    
    updateFields.push('sync_status = ?');
    params.push('not_synced');

    // Add the product_id to the params array for the WHERE clause
    params.push(productId);

    // If no fields to update, return early
    if (updateFields.length === 0) {
      return Promise.resolve();
    }

    const updateQuery = `UPDATE products SET ${updateFields.join(', ')} WHERE product_id = ?;`;

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: SQLTransaction) => {
          tx.executeSql(
            updateQuery,
            params,
            () => {
              resolve();
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error updating product:', error);
              reject(error);
              return true;
            }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        }
      );
    });
  },

  // Delete product
  delete: async (productId: string): Promise<void> => {
    const db = getDatabase();
    if (!db) throw new Error('Database not available');

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: SQLTransaction) => {
          tx.executeSql(
            'DELETE FROM products WHERE product_id = ?;',
            [productId],
            () => {
              resolve();
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error deleting product:', error);
              reject(error);
              return true;
            }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        }
      );
    });
  }
};

// Database repository for sales
export const salesRepository = {
  // Create sale transaction with items
  createSale: async (sale: any): Promise<string> => {
    const db = getDatabase();
    if (!db) throw new Error('Database not available');

    const saleId = `sale_${Date.now()}`;
    const now = new Date().toISOString();

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: SQLTransaction) => {
          // Insert the sale record
          tx.executeSql(
            `INSERT INTO sales (
              sale_id, customer_name, customer_id, subtotal, tax, total,
              payment_method, status, staff_id, staff_name, notes, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
            [
              saleId,
              sale.customerName || 'Walk-in Customer',
              sale.customerId || null,
              sale.subtotal,
              sale.tax,
              sale.total,
              sale.paymentMethod,
              sale.status || 'completed',
              sale.staffId,
              sale.staffName,
              sale.notes || null,
              now
            ],
            () => {
              // Insert each sale item
              sale.items.forEach((item: any, index: number) => {
                const itemId = `item_${saleId}_${index}`;
                
                tx.executeSql(
                  `INSERT INTO sale_items (
                    item_id, sale_id, product_id, product_name, quantity, price, total, created_at
                  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
                  [
                    itemId,
                    saleId,
                    item.productId,
                    item.productName,
                    item.quantity,
                    item.price,
                    item.total,
                    now
                  ],
                  () => {},
                  (_: SQLTransaction, error: Error) => {
                    console.error('Error inserting sale item:', error);
                    return true;
                  }
                );

                // Update the product stock
                tx.executeSql(
                  'UPDATE products SET stock = stock - ?, last_updated = ? WHERE product_id = ?;',
                  [item.quantity, now, item.productId],
                  () => {},
                  (_: SQLTransaction, error: Error) => {
                    console.error('Error updating product stock:', error);
                    return true;
                  }
                );
              });
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error creating sale:', error);
              reject(error);
              return true;
            }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        },
        () => {
          resolve(saleId);
        }
      );
    });
  },

  // Get all sales
  getAllSales: async (): Promise<any[]> => {
    const db = getDatabase();
    if (!db) return [];

    return new Promise((resolve, reject) => {
      db.transaction(
        (tx: SQLTransaction) => {
          tx.executeSql(
            'SELECT * FROM sales ORDER BY created_at DESC;',
            [],
            (_: SQLTransaction, result: SQLResultSet) => {
              resolve(result.rows._array);
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error getting sales:', error);
              reject(error);
              return true;
            }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        }
      );
    });
  },

  // Get sale with items by ID
  getSaleById: async (saleId: string): Promise<any | null> => {
    const db = getDatabase();
    if (!db) return null;

    return new Promise((resolve, reject) => {
      let sale: any = null;
      let items: any[] = [];

      db.transaction(
        (tx: SQLTransaction) => {
          // Get the sale
          tx.executeSql(
            'SELECT * FROM sales WHERE sale_id = ?;',
            [saleId],
            (_: SQLTransaction, result: SQLResultSet) => {
              if (result.rows.length > 0) {
                sale = result.rows.item(0);
              }
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error getting sale:', error);
              reject(error);
              return true;
            }
          );

          // Get the sale items
          tx.executeSql(
            'SELECT * FROM sale_items WHERE sale_id = ?;',
            [saleId],
            (_: SQLTransaction, result: SQLResultSet) => {
              for (let i = 0; i < result.rows.length; i++) {
                items.push(result.rows.item(i));
              }
            },
            (_: SQLTransaction, error: Error) => {
              console.error('Error getting sale items:', error);
              reject(error);
              return true;
            }
          );
        },
        (error: Error) => {
          console.error('Transaction error:', error);
          reject(error);
        },
        () => {
          if (sale) {
            sale.items = items;
            resolve(sale);
          } else {
            resolve(null);
          }
        }
      );
    });
  }
};

// Function to seed initial data
export const seedDemoData = async (): Promise<void> => {
  const db = getDatabase();
  if (!db) return;

  try {
    // Check if we already have products
    const existingProducts = await productRepository.getAll();
    if (existingProducts.length > 0) {
      console.log('Data already seeded, skipping...');
      return;
    }
  } catch (error) {
    // If error occurs (likely because table doesn't exist yet), continue with seeding
    console.log('Proceeding with data seeding...');
  }

  const now = new Date().toISOString();
  
  // Demo products
  const demoProducts = [
    {
      name: 'Brake Pad Set',
      sku: 'BPS-2023',
      category: 'Brakes',
      price: 45.99,
      stock: 24,
      description: 'High-quality ceramic brake pads for sedan models',
      supplier: 'AutoBrakes Inc.',
    },
    {
      name: 'Engine Oil Filter',
      sku: 'EOF-102',
      category: 'Engine',
      price: 12.50,
      stock: 36,
      supplier: 'FilterMaster',
    },
    {
      name: 'Spark Plug Set',
      sku: 'SPS-440',
      category: 'Ignition',
      price: 28.75,
      stock: 18,
      description: 'Set of 4 premium spark plugs',
      supplier: 'SparkTech',
    },
    {
      name: 'Timing Belt',
      sku: 'TB-330',
      category: 'Engine',
      price: 54.25,
      stock: 2,
      description: 'Heavy-duty timing belt for Toyota models',
      supplier: 'BeltWorks',
    },
    {
      name: 'Air Filter',
      sku: 'AF-220',
      category: 'Filtration',
      price: 15.99,
      stock: 3,
      supplier: 'FilterMaster',
    },
  ];

  // Insert demo products
  for (const product of demoProducts) {
    await productRepository.create(product);
  }

  console.log('Demo data seeded successfully');
};
