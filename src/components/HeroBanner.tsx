import { ArrowDown, ShieldCheck, Truck, Factory } from 'lucide-react';
import styles from './HeroBanner.module.css';

export function HeroBanner() {
  const scrollToProducts = () => {
    document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className={styles.hero}>
      <div className={styles.overlay} />
      <div className={styles.content}>
        <span className={styles.badge}>
          <Factory size={14} /> Direto da Fábrica
        </span>
        <h1 className={styles.title}>
          Sacos de Lixo de Alta Qualidade<br />
          <span className={styles.highlight}>Preço de Atacado</span>
        </h1>
        <p className={styles.subtitle}>
          Linha Convencional, Super Reforçada e Colorida. Sem intermediários — você compra diretamente da fábrica.
        </p>
        <div className={styles.badges}>
          <div className={styles.badgeItem}>
            <ShieldCheck size={18} /> Garantia de Qualidade
          </div>
          <div className={styles.badgeItem}>
            <Truck size={18} /> Entrega Rápida
          </div>
        </div>
        <button className={styles.ctaBtn} onClick={scrollToProducts}>
          Ver Produtos
          <ArrowDown size={18} />
        </button>
      </div>
    </section>
  );
}
