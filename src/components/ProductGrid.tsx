import { useEffect, useState } from 'react';
import { subscribeToProducts, type FirestoreProduct } from '../services/productService';
import { ProductCard } from './ProductCard';
import { categorySlug } from '../lib/styleUtils';
import styles from './ProductGrid.module.css';
import type { Product } from '../context/CartContext';

/** Quantos cards fantasma mostrar enquanto o Firestore responde. */
const SKELETON_COUNT = 6;

// Converts Firestore product to the shape ProductCard expects
function toProduct(fp: FirestoreProduct): Product {
  return {
    id: fp.id || '',
    name: fp.name,
    category: fp.category,
    price: fp.salePrice && fp.saleEndsAt && new Date(fp.saleEndsAt) > new Date() ? fp.salePrice : fp.price,
    description: fp.description,
    colorHex: fp.colorHex,
    imageUrl: fp.imageUrl,
    badge: fp.isBestSeller ? '🔥 Mais Vendido' : fp.badge || undefined,
    originalPrice: fp.salePrice && fp.saleEndsAt && new Date(fp.saleEndsAt) > new Date() ? fp.price : undefined,
    saleEndsAt: fp.saleEndsAt || undefined,
  };
}

export function ProductGrid() {
  const [firestoreProducts, setFirestoreProducts] = useState<FirestoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<string>('Todas');

  useEffect(() => {
    const unsub = subscribeToProducts(
      (products) => {
        setFirestoreProducts(products);
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(
          err.code === 'permission-denied'
            ? 'Não foi possível carregar os produtos: leitura da coleção "products" bloqueada pelas regras do Firestore.'
            : `Não foi possível carregar os produtos (${err.code}).`,
        );
        setLoading(false);
      },
    );
    return unsub;
  }, []);

  const activeProducts = firestoreProducts.filter((p) => p.isActive);
  const categories = [...new Set(activeProducts.map((p) => p.category))];

  // Rola até a linha pedida na URL (ex.: vindo do header em outra página).
  // Só depois de carregar, porque antes disso a seção ainda não existe.
  useEffect(() => {
    if (loading) return;
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [loading]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.section}>
          <div className={styles.skeletonTitle} />
          <div className={styles.grid} aria-busy="true" aria-label="Carregando produtos">
            {Array.from({ length: SKELETON_COUNT }, (_, i) => (
              <div key={i} className={styles.skeletonCard}>
                <div className={styles.skeletonImage} />
                <div className={styles.skeletonBody}>
                  <div className={`${styles.skeletonLine} ${styles.short}`} />
                  <div className={styles.skeletonLine} />
                  <div className={styles.skeletonFooter}>
                    <div className={`${styles.skeletonLine} ${styles.price}`} />
                    <div className={`${styles.skeletonLine} ${styles.pill}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.loading}>
        <p>{error}</p>
      </div>
    );
  }

  if (activeProducts.length === 0) {
    return (
      <div className={styles.loading}>
        <p>Nenhum produto disponível no momento.</p>
      </div>
    );
  }

  return (
    <div className={styles.container} id="products-section">
      <div className={styles.head}>
        <h2 className={styles.sectionTitle}>Nossos produtos</h2>
        <div className={styles.tabs} role="tablist" aria-label="Filtrar por linha">
          {['Todas', ...categories].map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={active === c}
              className={`${styles.tab} ${active === c ? styles.tabActive : ''}`}
              onClick={() => setActive(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      {categories.filter((c) => active === 'Todas' || c === active).map((category) => (
        <div key={category} id={categorySlug(category)} className={styles.section}>
          <h3 className={styles.lineTitle}>Linha {category}</h3>
          <div className={styles.grid}>
            {activeProducts
              .filter((p) => p.category === category)
              .map((fp) => (
                <ProductCard key={fp.id} product={toProduct(fp)} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
