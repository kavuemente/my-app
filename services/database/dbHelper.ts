import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import { DB_SCHEMA, DEFAULT_ROLES, DEFAULT_ADMIN } from './schema';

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
    return (SQLite as any).openDatabase(DB_NAME);
  } catch (error) {
    console.error('Failed to open database:', error);
    return null;
  }
};

// Initialize the database with all tables
export const initDatabase = async (): Promise<void> => {
  const db = getDatabase();
  if (!db) return;
  
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: SQLTransaction) => {
        // Create all tables from schema
        Object.values(DB_SCHEMA).forEach(createTableStatement => {
          tx.executeSql(
            createTableStatement,
            [],
            () => {},
            (_, error: Error) => {
              console.error('Error creating table:', error);
              return true;
            }
          );
        });
      },
      (error: Error) => {
        console.error('Error setting up database:', error);
        reject(error);
      },
      () => {
        console.log('Database schema setup complete');
        seedInitialData()
          .then(() => resolve())
          .catch(reject);
      }
    );
  });
};

// Seed initial data (roles, admin user)
export const seedInitialData = async (): Promise<void> => {
  const db = getDatabase();
  if (!db) return;

  return new Promise((resolve, reject) => {
    db.transaction(
      (tx: SQLTransaction) => {
        // Check if roles exist already
        tx.executeSql(
          'SELECT * FROM roles',
          [],
          (_, { rows }) => {
            // If no roles exist, seed them
            if (rows.length === 0) {
              console.log('Seeding default roles...');
              DEFAULT_ROLES.forEach(role => {
                const now = new Date().toISOString();
                tx.executeSql(
                  'INSERT INTO roles (role_id, role_name, permissions, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
                  [role.role_id, role.role_name, role.permissions, now, now],
                  () => {},
                  (_, error: Error) => {
                    console.error('Error inserting role:', error);
                    return true;
                  }
                );
              });
            }
          },
          (_, error: Error) => {
            console.warn('Error checking roles:', error);
            return true;
          }
        );

        // Check if admin user exists
        tx.executeSql(
          'SELECT * FROM users WHERE role = ?',
          [DEFAULT_ADMIN.role],
          (_, { rows }) => {
            // If no admin exists, seed one
            if (rows.length === 0) {
              console.log('Seeding default admin user...');
              const now = new Date().toISOString();
              tx.executeSql(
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
                ],
                () => {},
                (_, error: Error) => {
                  console.error('Error inserting admin user:', error);
                  return true;
                }
              );
            }
          },
          (_, error: Error) => {
            console.warn('Error checking users:', error);
            return true;
          }
        );

        // Seed some demo data
        seedDemoData(tx);
      },
      (error: Error) => {
        console.error('Error in seeding data transaction:', error);
        reject(error);
      },
      () => {
        console.log('Initial data seeding complete');
        resolve();
      }
    );
  });
};

// Seed demo data for the app
const seedDemoData = async (tx: SQLTransaction): Promise<void> => {
  const now = new Date().toISOString();
  
  // Add some categories if none exist
  tx.executeSql(
    'SELECT * FROM categories',
    [],
    (_, { rows }) => {
      if (rows.length === 0) {
        const demoCategories = [
          { category_id: 'cat_engine', name: 'Engine Parts', description: 'All engine related parts' },
          { category_id: 'cat_brakes', name: 'Brake System', description: 'Brake pads, discs and related components' },
          { category_id: 'cat_electrical', name: 'Electrical', description: 'Electrical components and wiring' },
          { category_id: 'cat_suspension', name: 'Suspension', description: 'Suspension and steering components' },
          { category_id: 'cat_filters', name: 'Filters', description: 'Air, oil, and fuel filters' }
        ];

        demoCategories.forEach(category => {
          tx.executeSql(
            'INSERT INTO categories (category_id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
            [category.category_id, category.name, category.description, now, now],
            () => {},
            (_, error: Error) => {
              console.error('Error inserting category:', error);
              return true;
            }
          );
        });
      }
    },
    (_, error: Error) => {
      console.warn('Error checking categories:', error);
      return true;
    }
  );
  
  // Add some suppliers if none exist
  tx.executeSql(
    'SELECT * FROM suppliers',
    [],
    (_, { rows }) => {
      if (rows.length === 0) {
        const demoSuppliers = [
          { 
            supplier_id: 'sup_autoparts', 
            name: 'AutoParts Inc', 
            contact_person: 'John Smith',
            phone: '555-123-4567',
            email: 'info@autopartsinc.com',
            address: '123 Main St, Anytown',
            payment_terms: 'Net 30'
          },
          { 
            supplier_id: 'sup_toyota', 
            name: 'Toyota Genuine Parts', 
            contact_person: 'Alice Johnson',
            phone: '555-987-6543',
            email: 'sales@toyotageniune.com',
            address: '456 Market St, Somewhere',
            payment_terms: 'Net 45'
          }
        ];

        demoSuppliers.forEach(supplier => {
          tx.executeSql(
            'INSERT INTO suppliers (supplier_id, name, contact_person, phone, email, address, payment_terms, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
              supplier.supplier_id, 
              supplier.name, 
              supplier.contact_person,
              supplier.phone,
              supplier.email,
              supplier.address,
              supplier.payment_terms,
              now, 
              now
            ],
            () => {},
            (_, error: Error) => {
              console.error('Error inserting supplier:', error);
              return true;
            }
          );
        });
      }
    },
    (_, error: Error) => {
      console.warn('Error checking suppliers:', error);
      return true;
    }
  );
  
  // Add some spare parts if none exist
  tx.executeSql(
    'SELECT * FROM spare_parts',
    [],
    (_, { rows }) => {
      if (rows.length === 0) {
        const demoParts = [
          { 
            part_id: 'part_brakepad', 
            category_id: 'cat_brakes', 
            supplier_id: 'sup_autoparts',
            name: 'Brake Pad Set',
            model: 'Generic Sedan',
            serial_number: 'BPS-2023',
            barcode: '123456789012',
            cost_price: 35.00,
            selling_price: 45.99,
            quantity: 24,
            reorder_level: 5,
            description: 'High-quality ceramic brake pads for sedan models'
          },
          { 
            part_id: 'part_oilfilter', 
            category_id: 'cat_filters', 
            supplier_id: 'sup_toyota',
            name: 'Engine Oil Filter',
            model: 'Multiple',
            serial_number: 'EOF-102',
            barcode: '234567890123',
            cost_price: 8.50,
            selling_price: 12.50,
            quantity: 36,
            reorder_level: 10
          },
          { 
            part_id: 'part_sparkplug', 
            category_id: 'cat_engine', 
            supplier_id: 'sup_autoparts',
            name: 'Spark Plug Set',
            model: 'Multiple',
            serial_number: 'SPS-440',
            barcode: '345678901234',
            cost_price: 20.00,
            selling_price: 28.75,
            quantity: 18,
            reorder_level: 8,
            description: 'Set of 4 premium spark plugs'
          },
          { 
            part_id: 'part_timingbelt', 
            category_id: 'cat_engine', 
            supplier_id: 'sup_toyota',
            name: 'Timing Belt',
            model: 'Toyota Corolla',
            serial_number: 'TB-330',
            barcode: '456789012345',
            cost_price: 45.00,
            selling_price: 54.25,
            quantity: 2,
            reorder_level: 3,
            description: 'Heavy-duty timing belt for Toyota models'
          },
          { 
            part_id: 'part_airfilter', 
            category_id: 'cat_filters', 
            supplier_id: 'sup_autoparts',
            name: 'Air Filter',
            model: 'Multiple',
            serial_number: 'AF-220',
            barcode: '567890123456',
            cost_price: 10.50,
            selling_price: 15.99,
            quantity: 3,
            reorder_level: 7
          }
        ];

        demoParts.forEach(part => {
          tx.executeSql(
            `INSERT INTO spare_parts (
              part_id, category_id, supplier_id, name, model, serial_number, 
              barcode, cost_price, selling_price, quantity, reorder_level, 
              description, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              part.part_id, part.category_id, part.supplier_id, part.name,
              part.model, part.serial_number, part.barcode, part.cost_price,
              part.selling_price, part.quantity, part.reorder_level,
              part.description || null, now, now
            ],
            () => {},
            (_, error: Error) => {
              console.error('Error inserting spare part:', error);
              return true;
            }
          );
        });
      }
    },
    (_, error: Error) => {
      console.warn('Error checking spare parts:', error);
      return true;
    }
  );
};

// Generic data repository helper
export const createRepository = <T>(tableName: string, idField: string = 'id') => {
  return {
    // Get all records
    getAll: async (): Promise<T[]> => {
      const db = getDatabase();
      if (!db) return [];

      return new Promise((resolve, reject) => {
        db.transaction(
          (tx: SQLTransaction) => {
            tx.executeSql(
              `SELECT * FROM ${tableName};`,
              [],
              (_, result: SQLResultSet) => {
                resolve(result.rows._array);
              },
              (_, error: Error) => {
                console.error(`Error getting all ${tableName}:`, error);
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

    // Get by ID
    getById: async (id: string | number): Promise<T | null> => {
      const db = getDatabase();
      if (!db) return null;

      return new Promise((resolve, reject) => {
        db.transaction(
          (tx: SQLTransaction) => {
            tx.executeSql(
              `SELECT * FROM ${tableName} WHERE ${idField} = ?;`,
              [id],
              (_, result: SQLResultSet) => {
                if (result.rows.length > 0) {
                  resolve(result.rows.item(0) as T);
                } else {
                  resolve(null);
                }
              },
              (_, error: Error) => {
                console.error(`Error getting ${tableName} by id:`, error);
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

    // Create record
    create: async (data: Partial<T>, idValue?: string): Promise<string | number> => {
      const db = getDatabase();
      if (!db) throw new Error('Database not available');

      const fieldsObject = data as Record<string, any>;
      const fields = Object.keys(fieldsObject).filter(key => fieldsObject[key] !== undefined);
      const placeholders = fields.map(() => '?').join(', ');
      const values = fields.map(field => fieldsObject[field]);
      
      // Include timestamps
      const now = new Date().toISOString();
      fields.push('created_at', 'updated_at');
      values.push(now, now);

      // If an ID value is provided, add it to the fields/values
      if (idValue && idField) {
        fields.unshift(idField);
        values.unshift(idValue);
      }

      const query = `
        INSERT INTO ${tableName} (${fields.join(', ')})
        VALUES (${fields.map(() => '?').join(', ')});
      `;

      return new Promise((resolve, reject) => {
        db.transaction(
          (tx: SQLTransaction) => {
            tx.executeSql(
              query,
              values,
              (_, result) => {
                if (idValue) {
                  resolve(idValue);
                } else {
                  resolve(result.insertId);
                }
              },
              (_, error: Error) => {
                console.error(`Error creating ${tableName}:`, error);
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

    // Update record
    update: async (id: string | number, data: Partial<T>): Promise<void> => {
      const db = getDatabase();
      if (!db) throw new Error('Database not available');

      const fieldsObject = data as Record<string, any>;
      const fields = Object.keys(fieldsObject).filter(key => fieldsObject[key] !== undefined);
      
      // Add updated_at timestamp
      const now = new Date().toISOString();
      fields.push('updated_at');
      
      const values = [
        ...fields.map(field => fieldsObject[field]),
        now,
        id
      ];

      const query = `
        UPDATE ${tableName}
        SET ${fields.map(field => `${field} = ?`).join(', ')}, updated_at = ?
        WHERE ${idField} = ?;
      `;

      return new Promise((resolve, reject) => {
        db.transaction(
          (tx: SQLTransaction) => {
            tx.executeSql(
              query,
              values,
              () => {
                resolve();
              },
              (_, error: Error) => {
                console.error(`Error updating ${tableName}:`, error);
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

    // Delete record
    delete: async (id: string | number): Promise<void> => {
      const db = getDatabase();
      if (!db) throw new Error('Database not available');

      return new Promise((resolve, reject) => {
        db.transaction(
          (tx: SQLTransaction) => {
            tx.executeSql(
              `DELETE FROM ${tableName} WHERE ${idField} = ?;`,
              [id],
              () => {
                resolve();
              },
              (_, error: Error) => {
                console.error(`Error deleting from ${tableName}:`, error);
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

    // Query with custom filters
    query: async (whereClause: string, params: any[] = []): Promise<T[]> => {
      const db = getDatabase();
      if (!db) return [];

      return new Promise((resolve, reject) => {
        db.transaction(
          (tx: SQLTransaction) => {
            tx.executeSql(
              `SELECT * FROM ${tableName} WHERE ${whereClause};`,
              params,
              (_, result: SQLResultSet) => {
                resolve(result.rows._array);
              },
              (_, error: Error) => {
                console.error(`Error querying ${tableName}:`, error);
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

    // Raw SQL execution
    raw: async (sql: string, params: any[] = []): Promise<any> => {
      const db = getDatabase();
      if (!db) throw new Error('Database not available');

      return new Promise((resolve, reject) => {
        db.transaction(
          (tx: SQLTransaction) => {
            tx.executeSql(
              sql,
              params,
              (_, result: SQLResultSet) => {
                resolve(result);
              },
              (_, error: Error) => {
                console.error(`Error executing raw SQL for ${tableName}:`, error);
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
};
