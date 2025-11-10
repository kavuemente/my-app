/**
 * Database Schema for Luhega Auto Spare Management System
 */

// Table creation statements for the complete schema
export const DB_SCHEMA = {
  users: `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT UNIQUE,
      name TEXT NOT NULL,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      contact TEXT,
      email TEXT,
      branch TEXT,
      status TEXT DEFAULT 'active',
      last_login TEXT,
      created_at TEXT,
      updated_at TEXT
    );
  `,
  
  roles: `
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role_id TEXT UNIQUE,
      role_name TEXT NOT NULL,
      permissions TEXT NOT NULL,
      created_at TEXT,
      updated_at TEXT
    );
  `,
  
  suppliers: `
    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      supplier_id TEXT UNIQUE,
      name TEXT NOT NULL,
      contact_person TEXT,
      phone TEXT,
      email TEXT,
      address TEXT,
      payment_terms TEXT,
      notes TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT,
      updated_at TEXT
    );
  `,
  
  categories: `
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id TEXT UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      parent_id TEXT,
      created_at TEXT,
      updated_at TEXT
    );
  `,
  
  spare_parts: `
    CREATE TABLE IF NOT EXISTS spare_parts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      part_id TEXT UNIQUE,
      category_id TEXT,
      supplier_id TEXT,
      name TEXT NOT NULL,
      model TEXT,
      serial_number TEXT,
      barcode TEXT,
      cost_price REAL NOT NULL,
      selling_price REAL NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      reorder_level INTEGER NOT NULL DEFAULT 5,
      location TEXT,
      description TEXT,
      image_url TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (category_id) REFERENCES categories (category_id),
      FOREIGN KEY (supplier_id) REFERENCES suppliers (supplier_id)
    );
  `,
  
  sales: `
    CREATE TABLE IF NOT EXISTS sales (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id TEXT UNIQUE,
      user_id TEXT NOT NULL,
      customer_name TEXT,
      customer_contact TEXT,
      date TEXT NOT NULL,
      payment_mode TEXT NOT NULL,
      subtotal REAL NOT NULL,
      tax REAL NOT NULL,
      discount REAL DEFAULT 0,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'completed',
      notes TEXT,
      sync_status TEXT DEFAULT 'not_synced',
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users (user_id)
    );
  `,
  
  sale_items: `
    CREATE TABLE IF NOT EXISTS sale_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_item_id TEXT UNIQUE,
      sale_id TEXT NOT NULL,
      part_id TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price REAL NOT NULL,
      subtotal REAL NOT NULL,
      created_at TEXT,
      FOREIGN KEY (sale_id) REFERENCES sales (sale_id),
      FOREIGN KEY (part_id) REFERENCES spare_parts (part_id)
    );
  `,
  
  returns: `
    CREATE TABLE IF NOT EXISTS returns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      return_id TEXT UNIQUE,
      sale_item_id TEXT,
      user_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      approved_by TEXT,
      date_returned TEXT NOT NULL,
      notes TEXT,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (sale_item_id) REFERENCES sale_items (sale_item_id),
      FOREIGN KEY (user_id) REFERENCES users (user_id),
      FOREIGN KEY (approved_by) REFERENCES users (user_id)
    );
  `,
  
  purchase_orders: `
    CREATE TABLE IF NOT EXISTS purchase_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      po_id TEXT UNIQUE,
      supplier_id TEXT NOT NULL,
      created_by TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      expected_delivery TEXT,
      date_created TEXT NOT NULL,
      total_cost REAL NOT NULL,
      notes TEXT,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (supplier_id) REFERENCES suppliers (supplier_id),
      FOREIGN KEY (created_by) REFERENCES users (user_id)
    );
  `,
  
  purchase_items: `
    CREATE TABLE IF NOT EXISTS purchase_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      po_item_id TEXT UNIQUE,
      po_id TEXT NOT NULL,
      part_id TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_cost REAL NOT NULL,
      subtotal REAL NOT NULL,
      received_quantity INTEGER DEFAULT 0,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (po_id) REFERENCES purchase_orders (po_id),
      FOREIGN KEY (part_id) REFERENCES spare_parts (part_id)
    );
  `,
  
  unauthorized_spares: `
    CREATE TABLE IF NOT EXISTS unauthorized_spares (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      incident_id TEXT UNIQUE,
      part_id TEXT,
      reported_by TEXT NOT NULL,
      description TEXT NOT NULL,
      action_taken TEXT,
      status TEXT DEFAULT 'pending',
      date_reported TEXT NOT NULL,
      resolved_by TEXT,
      date_resolved TEXT,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (part_id) REFERENCES spare_parts (part_id),
      FOREIGN KEY (reported_by) REFERENCES users (user_id),
      FOREIGN KEY (resolved_by) REFERENCES users (user_id)
    );
  `,
  
  inventory_audit: `
    CREATE TABLE IF NOT EXISTS inventory_audit (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      audit_id TEXT UNIQUE,
      performed_by TEXT NOT NULL,
      part_id TEXT NOT NULL,
      physical_count INTEGER NOT NULL,
      system_count INTEGER NOT NULL,
      adjustment INTEGER NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      created_at TEXT,
      updated_at TEXT,
      FOREIGN KEY (performed_by) REFERENCES users (user_id),
      FOREIGN KEY (part_id) REFERENCES spare_parts (part_id)
    );
  `,
  
  notifications: `
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      notification_id TEXT UNIQUE,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT DEFAULT 'unread',
      created_at TEXT,
      read_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users (user_id)
    );
  `,
  
  user_activity_log: `
    CREATE TABLE IF NOT EXISTS user_activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      log_id TEXT UNIQUE,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      device_info TEXT,
      ip_address TEXT,
      created_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users (user_id)
    );
  `,

  sync_queue: `
    CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      queue_id TEXT UNIQUE,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      action TEXT NOT NULL,
      data TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      retry_count INTEGER DEFAULT 0,
      error TEXT,
      created_at TEXT,
      updated_at TEXT
    );
  `
};

// Default roles and permissions
export const DEFAULT_ROLES = [
  {
    role_id: 'role_admin',
    role_name: 'Admin',
    permissions: JSON.stringify({
      inventory: ['create', 'read', 'update', 'delete'],
      sales: ['create', 'read', 'update', 'delete'],
      returns: ['create', 'read', 'update', 'delete', 'approve'],
      procurement: ['create', 'read', 'update', 'delete'],
      reports: ['read', 'export'],
      users: ['create', 'read', 'update', 'delete'],
      settings: ['read', 'update']
    })
  },
  {
    role_id: 'role_staff',
    role_name: 'Staff',
    permissions: JSON.stringify({
      inventory: ['read'],
      sales: ['create', 'read'],
      returns: ['create', 'read'],
      procurement: ['read'],
      reports: ['read'],
      users: [],
      settings: []
    })
  }
];

// Default admin user

export const DEFAULT_ADMIN = {
  user_id: 'user_admin',
  name: 'Admin User',
  username: 'admin',
  // This is a hashed version of 'password' - in production, generate this properly
  password_hash: '$2a$12$l6xwLDTW.GYuDVnqr720ZuU6HiM/yeGMO3tTMgNLNf7k132b1YQ/O', 
  role: 'role_admin',
  contact: '123-456-7890',
  email: 'admin@luhegaautospare.com',
  branch: 'Headquarters'
};
