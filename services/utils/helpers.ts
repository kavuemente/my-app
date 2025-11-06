/**
 * Utility helper functions
 */

// Generate a unique ID based on timestamp and random characters
export const generateUniqueId = (): string => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `${timestamp}_${randomStr}`;
};

// Format date to ISO string
export const formatDate = (date: Date | string): string => {
  if (typeof date === 'string') {
    date = new Date(date);
  }
  return date.toISOString();
};

// Format currency
export const formatCurrency = (amount: number): string => {
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  });
};

// Generate barcode/serial number
export const generateSerialNumber = (prefix: string): string => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}-${timestamp}-${random}`;
};

// Format phone number
export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Check if the number has the right length
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  
  // Return as is if it doesn't match expected format
  return phone;
};

// Truncate text to a specified length
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
};

// Safely parse JSON with error handling
export const safeJsonParse = (json: string): any => {
  try {
    return JSON.parse(json);
  } catch (error) {
    console.error('Error parsing JSON:', error);
    return null;
  }
};

// Deep clone an object
export const deepClone = <T>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

// Delay execution (sleep)
export const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Check if a value is empty (null, undefined, empty string, empty array, empty object)
export const isEmpty = (value: any): boolean => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  if (Array.isArray(value) && value.length === 0) return true;
  if (typeof value === 'object' && Object.keys(value).length === 0) return true;
  return false;
};

// Safely access nested properties in an object without causing errors
export const getNestedProperty = (obj: any, path: string, defaultValue: any = null): any => {
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result === undefined || result === null) return defaultValue;
    result = result[key];
  }
  
  return result === undefined ? defaultValue : result;
};

// Filter array by search term
export const filterArrayBySearchTerm = <T>(array: T[], searchTerm: string, searchFields: (keyof T)[]): T[] => {
  if (!searchTerm) return array;
  
  const lowercaseSearchTerm = searchTerm.toLowerCase();
  
  return array.filter(item => {
    return searchFields.some(field => {
      const value = item[field];
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(lowercaseSearchTerm);
    });
  });
};

// Group array by key
export const groupByKey = <T>(array: T[], key: keyof T): Record<string, T[]> => {
  return array.reduce((result, item) => {
    const groupValue = String(item[key]);
    if (!result[groupValue]) {
      result[groupValue] = [];
    }
    result[groupValue].push(item);
    return result;
  }, {} as Record<string, T[]>);
};
