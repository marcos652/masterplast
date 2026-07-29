import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Star, Eye, EyeOff, Upload } from 'lucide-react';
import { subscribeToProducts, deleteProduct, updateProduct, seedProducts, type FirestoreProduct } from '../../services/productService';
import { products as staticProducts } from '../../data/products';
import styles from './AdminProducts.module.css';

export function AdminProducts() {
  const [products, setProducts] = useState<FirestoreProduct[]>([]);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const unsub = subscribeToProducts(setProducts);
    return unsub;
  }, []);

  // Importa o catálogo estático de src/data/products.ts para o Firestore.
  const handleSeed = async () => {
    if (!confirm(`Importar os ${staticProducts.length} produtos do catálogo padrão?`)) return;
    setSeeding(true);
    try {
      await seedProducts(
        staticProducts.map((p) => ({
          name: p.name,
          category: p.category,
          price: p.price,
          description: p.description,
          imageUrl: p.imageUrl ?? '',
          colorHex: p.colorHex ?? '#1e293b',
          badge: p.badge ?? '',
          isActive: true,
          isBestSeller: p.badge?.includes('Mais Vendido') ?? false,
          isFeatured: false,
          salePrice: null,
          saleEndsAt: null,
        })),
      );
    } catch (err) {
      alert(`Falha ao importar: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSeeding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;
    setDeleting(id);
    try {
      await deleteProduct(id);
    } finally {
      setDeleting(null);
    }
  };

  const toggleActive = async (p: FirestoreProduct) => {
    if (!p.id) return;
    await updateProduct(p.id, { isActive: !p.isActive });
  };

  const toggleBestSeller = async (p: FirestoreProduct) => {
    if (!p.id) return;
    await updateProduct(p.id, { isBestSeller: !p.isBestSeller });
  };

  const formatPrice = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Produtos</h1>
          <p className={styles.subtitle}>{products.length} produto(s) cadastrado(s)</p>
        </div>
        <Link to="/admin/produtos/novo" className={styles.addBtn}>
          <Plus size={20} />
          Novo Produto
        </Link>
      </div>

      {products.length === 0 ? (
        <div className={styles.empty}>
          <p>Nenhum produto cadastrado.</p>
          <Link to="/admin/produtos/novo" className={styles.addBtn}>
            <Plus size={20} /> Cadastrar primeiro produto
          </Link>
          <button onClick={handleSeed} className={styles.addBtn} disabled={seeding}>
            <Upload size={20} />
            {seeding ? 'Importando...' : `Importar catálogo padrão (${staticProducts.length} produtos)`}
          </button>
        </div>
      ) : (
        <div className={styles.tableCard}>
          <div className={styles.tableHeader}>
            <span>Produto</span>
            <span>Categoria</span>
            <span>Preço</span>
            <span>Status</span>
            <span>Ações</span>
          </div>
          {products.map((p) => (
            <div key={p.id} className={styles.tableRow}>
              <div className={styles.productCell}>
                <span className={styles.productName}>{p.name}</span>
                {p.isBestSeller && <span className={styles.bestBadge}>🔥 Vendido</span>}
                {p.salePrice && p.saleEndsAt && new Date(p.saleEndsAt) > new Date() && (
                  <span className={styles.saleBadge}>⚡ Promo</span>
                )}
              </div>
              <span className={styles.cellText}>{p.category}</span>
              <div className={styles.priceCell}>
                {p.salePrice ? (
                  <>
                    <span className={styles.oldPrice}>{formatPrice(p.price)}</span>
                    <span className={styles.salePrice}>{formatPrice(p.salePrice)}</span>
                  </>
                ) : (
                  <span className={styles.normalPrice}>{formatPrice(p.price)}</span>
                )}
              </div>
              <span className={`${styles.statusBadge} ${p.isActive ? styles.active : styles.inactive}`}>
                {p.isActive ? 'Ativo' : 'Inativo'}
              </span>
              <div className={styles.actions}>
                <button
                  onClick={() => toggleActive(p)}
                  className={styles.iconBtn}
                  title={p.isActive ? 'Desativar' : 'Ativar'}
                >
                  {p.isActive ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                <button
                  onClick={() => toggleBestSeller(p)}
                  className={`${styles.iconBtn} ${p.isBestSeller ? styles.starActive : ''}`}
                  title={p.isBestSeller ? 'Remover destaque' : 'Mais vendido'}
                >
                  <Star size={16} />
                </button>
                <Link to={`/admin/produtos/${p.id}`} className={styles.iconBtn} title="Editar">
                  <Pencil size={16} />
                </Link>
                <button
                  onClick={() => handleDelete(p.id!)}
                  className={`${styles.iconBtn} ${styles.deleteBtn}`}
                  disabled={deleting === p.id}
                  title="Excluir"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
