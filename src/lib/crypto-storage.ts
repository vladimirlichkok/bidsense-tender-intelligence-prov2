// Client-side encryption utilities for BidSense
// Uses IndexedDB for storage and Web Crypto API (AES-GCM 256) for encryption
// Key derived from user password via PBKDF2

export interface EncryptedData {
  iv: string;        // base64 encoded initialization vector
  ciphertext: string; // base64 encoded encrypted data
  salt: string;      // base64 encoded salt for key derivation
}

export interface StoredItem {
  id: string;
  type: 'certificate' | 'policy' | 'case-study' | 'financial' | 'cv' | 'other';
  name: string;
  encryptedData: EncryptedData;
  createdAt: number;
  updatedAt: number;
  tags: string[];
  metadata?: Record<string, unknown>;
}

const DB_NAME = 'BidSenseEvidenceVault';
const DB_VERSION = 1;
const STORE_NAME = 'items';

let dbInstance: IDBDatabase | null = null;

// Initialize IndexedDB
export async function initDB(): Promise<IDBDatabase> {
  if (dbInstance) return dbInstance;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('type', 'type', { unique: false });
        store.createIndex('name', 'name', { unique: false });
        store.createIndex('tags', 'tags', { unique: false, multiEntry: true });
      }
    };
  });
}

// Derive encryption key from password using PBKDF2
async function deriveKey(password: string, salt: Uint8Array | ArrayBuffer): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  // Ensure salt is a proper BufferSource (Uint8Array)
  const saltBuffer = salt instanceof ArrayBuffer ? new Uint8Array(salt) : new Uint8Array(salt);

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// Encrypt data with AES-GCM 256
export async function encryptData(data: string, password: string): Promise<EncryptedData> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);

  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    dataBuffer
  );

  return {
    iv: arrayBufferToBase64(iv.buffer),
    ciphertext: arrayBufferToBase64(ciphertext),
    salt: arrayBufferToBase64(salt.buffer),
  };
}

// Decrypt data with AES-GCM 256
export async function decryptData(encrypted: EncryptedData, password: string): Promise<string> {
  const salt = base64ToArrayBuffer(encrypted.salt);
  const iv = base64ToArrayBuffer(encrypted.iv);
  const ciphertext = base64ToArrayBuffer(encrypted.ciphertext);
  const key = await deriveKey(password, salt);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(iv) },
    key,
    ciphertext
  );

  const decoder = new TextDecoder();
  return decoder.decode(decrypted);
}

// Store item in IndexedDB
export async function storeItem(item: Omit<StoredItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<string> {
  const db = await initDB();
  const id = item.id || crypto.randomUUID();
  const now = Date.now();

  const storedItem: StoredItem = {
    ...item,
    id,
    createdAt: item.id ? (await getItem(id))?.createdAt || now : now,
    updatedAt: now,
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(storedItem);

    request.onsuccess = () => resolve(id);
    request.onerror = () => reject(request.error);
  });
}

// Get item by ID
export async function getItem(id: string): Promise<StoredItem | null> {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

// Get all items
export async function getAllItems(): Promise<StoredItem[]> {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Get items by type
export async function getItemsByType(type: StoredItem['type']): Promise<StoredItem[]> {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('type');
    const request = index.getAll(type);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Delete item
export async function deleteItem(id: string): Promise<void> {
  const db = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// Search items by tags
export async function searchByTags(tags: string[]): Promise<StoredItem[]> {
  const allItems = await getAllItems();
  return allItems.filter(item => tags.some(tag => item.tags.includes(tag)));
}

// Utility functions
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// Export all data (for backup)
export async function exportAllData(password: string): Promise<string> {
  const items = await getAllItems();
  const exportData = {
    version: 1,
    exportedAt: Date.now(),
    items: items.map(item => ({
      ...item,
      // Re-encrypt with export password if needed
    })),
  };
  return JSON.stringify(exportData, null, 2);
}

// Import data
export async function importData(json: string, password: string): Promise<number> {
  const data = JSON.parse(json);
  let count = 0;
  for (const item of data.items) {
    await storeItem(item);
    count++;
  }
  return count;
}

// Generate a random password for demo purposes
export function generateDemoPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < 32; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}