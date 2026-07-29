import {
  collection,
  doc,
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

export interface FirestoreReview {
  id?: string;
  /** ID do documento do produto avaliado. */
  productId: string;
  author: string;
  /** 1 a 5. */
  rating: number;
  comment: string;
  /** Data da avaliação em ISO (yyyy-mm-dd). */
  date: string;
  /** Marca "Compra verificada" no card. */
  verified: boolean;
  /** Controla se aparece na loja. */
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ReviewInput = Omit<FirestoreReview, 'id' | 'createdAt' | 'updatedAt'>;

const COLLECTION = 'reviews';

/**
 * Escuta todas as avaliações. A filtragem por produto é feita em memória para
 * não exigir índice composto no Firestore — o volume de avaliações é pequeno.
 */
export function subscribeToReviews(
  callback: (reviews: FirestoreReview[]) => void,
  onError?: (error: FirestoreError) => void,
): Unsubscribe {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      callback(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as FirestoreReview)));
    },
    (error) => {
      console.error('[reviewService] Falha ao ler a coleção "reviews":', error.code, error.message);
      onError?.(error);
    },
  );
}

/** Limites validados aqui e também nas regras do Firestore. */
export const REVIEW_LIMITS = {
  authorMin: 2,
  authorMax: 60,
  commentMin: 10,
  commentMax: 1000,
} as const;

export interface PublicReviewInput {
  productId: string;
  author: string;
  rating: number;
  comment: string;
}

/**
 * Envio feito por um visitante da loja (sem login). A avaliação entra como
 * `isActive: false` e só aparece na vitrine depois de aprovada no painel —
 * é o que impede spam de ir direto ao ar.
 */
export async function submitPublicReview(input: PublicReviewInput): Promise<string> {
  const author = input.author.trim();
  const comment = input.comment.trim();

  if (author.length < REVIEW_LIMITS.authorMin || author.length > REVIEW_LIMITS.authorMax) {
    throw new Error(`O nome deve ter entre ${REVIEW_LIMITS.authorMin} e ${REVIEW_LIMITS.authorMax} caracteres.`);
  }
  if (comment.length < REVIEW_LIMITS.commentMin || comment.length > REVIEW_LIMITS.commentMax) {
    throw new Error(`O comentário deve ter entre ${REVIEW_LIMITS.commentMin} e ${REVIEW_LIMITS.commentMax} caracteres.`);
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw new Error('Escolha uma nota de 1 a 5 estrelas.');
  }
  if (!input.productId) {
    throw new Error('Produto não identificado.');
  }

  const now = new Date();
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const docRef = await addDoc(collection(db, COLLECTION), {
    productId: input.productId,
    author,
    rating: input.rating,
    comment,
    date,
    verified: false,
    isActive: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function createReview(review: ReviewInput): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...review,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateReview(id: string, data: Partial<FirestoreReview>): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteReview(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
