import { useEffect, useState } from 'react';
import { Package, Zap, Star, Eye } from 'lucide-react';
import { subscribeToProducts, type FirestoreProduct } from '../../services/productService';
import styles from './AdminDashboard.module.css';

export function AdminDashboard() {
  const [products, setProducts] = useState<FirestoreProduct[]>([]);

  useEffect(() => {
    const unsub = subscribeToProducts(setProducts);
    return unsub;
  }, []);

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.isActive).length;
  const onSale = products.filter((p) => p.salePrice && p.saleEndsAt && new Date(p.saleEndsAt) > new Date()).length;
  const bestSellers = products.filter((p) => p.isBestSeller).length;

  const stats = [
    { label: 'Total de Produtos', value: totalProducts, icon: <Package size={28} />, color: '#3b82f6' },
    { label: 'Produtos Ativos', value: activeProducts, icon: <Eye size={28} />, color: '#22c55e' },
    { label: 'Promoções Ativas', value: onSale, icon: <Zap size={28} />, color: '#f59e0b' },
    { label: 'Mais Vendidos', value: bestSellers, icon: <Star size={28} />, color: '#8b5cf6' },
  ];

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Dashboard</h1>
      <p className={styles.subtitle}>Resumo geral da sua loja Masterplast.</p>

      <div className={styles.statsGrid}>
        {stats.map((s) => (
          <div key={s.label} className={styles.statCard}>
            <div className={styles.statIcon} style={{ backgroundColor: `${s.color}15`, color: s.color }}>
              {s.icon}
            </div>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent products */}
      <div className={styles.recentSection}>
        <h2 className={styles.sectionTitle}>Últimos Produtos</h2>
        {products.length === 0 ? (
          <p className={styles.emptyMsg}>Nenhum produto cadastrado ainda. Vá em <strong>Produtos</strong> para começar.</p>
        ) : (
          <div className={styles.recentTable}>
            <div className={styles.tableHeader}>
              <span>Produto</span>
              <span>Categoria</span>
              <span>Preço</span>
              <span>Status</span>
            </div>
            {products.slice(0, 5).map((p) => (
              <div key={p.id} className={styles.tableRow}>
                <span className={styles.productName}>{p.name}</span>
                <span className={styles.productCategory}>{p.category}</span>
                <span className={styles.productPrice}>
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.price)}
                </span>
                <span className={`${styles.statusBadge} ${p.isActive ? styles.active : styles.inactive}`}>
                  {p.isActive ? 'Ativo' : 'Inativo'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
