import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { subscribeToProducts, type FirestoreProduct } from '../services/productService';
import { categorySlug } from '../lib/styleUtils';
import styles from './Header.module.css';

export function Header() {
  const { cartCount, toggleCart } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [products, setProducts] = useState<FirestoreProduct[]>([]);

  // O SDK do Firestore compartilha o stream de queries idênticas, então esta
  // assinatura não custa uma segunda escuta além da do ProductGrid.
  useEffect(() => {
    const unsub = subscribeToProducts(setProducts, () => setProducts([]));
    return unsub;
  }, []);

  // Só categorias que têm produto ativo — link para seção vazia é link morto.
  const categories = [...new Set(products.filter((p) => p.isActive).map((p) => p.category))];

  const goToCategory = (category: string) => {
    const slug = categorySlug(category);
    if (pathname === '/') {
      document.getElementById(slug)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      // Fora da home, navega com hash; o ProductGrid rola ao terminar de carregar.
      navigate(`/#${slug}`);
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <button className={styles.logoArea} onClick={() => navigate('/')}>
          <h1 className={styles.title}>MASTERPLAST</h1>
          <p className={styles.subtitle}>DIRETO DA FÁBRICA</p>
        </button>

        {categories.length > 0 && (
          <nav className={styles.nav} aria-label="Linhas de produto">
            {categories.map((category) => (
              <button
                key={category}
                className={styles.navChip}
                onClick={() => goToCategory(category)}
              >
                {category}
              </button>
            ))}
          </nav>
        )}

        <button className={styles.cartButton} onClick={toggleCart} aria-label="Abrir carrinho">
          <ShoppingCart size={24} />
          {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
        </button>
      </div>
    </header>
  );
}
