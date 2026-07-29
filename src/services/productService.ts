import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  type FirestoreError,
  type Unsubscribe,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface FirestoreProduct {
  id?: string;
  name: string;
  category: string;
  price: number;
  description: string;
  imageUrl: string;
  colorHex: string;
  badge: string;
  isActive: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  salePrice: number | null;
  saleEndsAt: string | null; // ISO string for date/time
  createdAt?: unknown;
  updatedAt?: unknown;
}

const COLLECTION = 'products';

export async function getAllProducts(): Promise<FirestoreProduct[]> {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreProduct));
}

export function subscribeToProducts(
  callback: (products: FirestoreProduct[]) => void,
  onError?: (error: FirestoreError) => void,
): Unsubscribe {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const products = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreProduct));
      callback(products);
    },
    (error) => {
      console.error('[productService] Falha ao ler a coleção "products":', error.code, error.message);
      onError?.(error);
    },
  );
}

export async function getProduct(id: string): Promise<FirestoreProduct | null> {
  const docRef = doc(db, COLLECTION, id);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as FirestoreProduct;
}

export async function createProduct(product: Omit<FirestoreProduct, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...product,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateProduct(id: string, data: Partial<FirestoreProduct>): Promise<void> {
  const docRef = doc(db, COLLECTION, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}

// Seed initial products from static data into Firestore (run once)
export async function seedProducts(products: Omit<FirestoreProduct, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<void> {
  for (const product of products) {
    await addDoc(collection(db, COLLECTION), {
      ...product,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}
