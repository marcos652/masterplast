import styles from './PricingTables.module.css';

interface Product {
  name: string;
  price: string;
}

interface TableProps {
  title: string;
  subtitle: string;
  products: Product[];
}

function PricingTable({ title, subtitle, products }: TableProps) {
  return (
    <div className={styles.tableContainer}>
      <div className={styles.tableHeader}>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>PRODUTO / TAMANHO</th>
            <th className={styles.textRight}>PREÇO</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product, index) => (
            <tr key={index}>
              <td>{product.name}</td>
              <td className={styles.textRight}>{product.price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PricingTables() {
  const table1 = {
    title: 'LINHA CONVENCIONAL | 100 UNIDADES',
    subtitle: 'Pacotes fechados e padronizados.',
    products: [
      { name: 'Saco para Lixo 20 Litros', price: 'R$ 25,00' },
      { name: 'Saco para Lixo 40 Litros', price: 'R$ 40,00' },
      { name: 'Saco para Lixo 60 Litros', price: 'R$ 45,00' },
      { name: 'Saco para Lixo 100 Litros', price: 'R$ 55,00' },
    ],
  };

  const table2 = {
    title: 'LINHA SUPER REFORÇADA | FÁBRICA 5KG',
    subtitle: 'Embalagens industriais pesadas de alta resistência.',
    products: [
      { name: 'Saco Reforçado 60 Litros', price: 'R$ 65,00' },
      { name: 'Saco Reforçado 100 Litros', price: 'R$ 65,00' },
      { name: 'Saco Reforçado 200 Litros', price: 'R$ 65,00' },
    ],
  };

  const table3 = {
    title: 'LINHA COLORIDA | 100 UNIDADES',
    subtitle: 'Branco, Azul e Verde - Organize seu descarte.',
    products: [
      { name: 'Saco Colorido 20 Litros', price: 'R$ 35,00' },
      { name: 'Saco Colorido 40 Litros', price: 'R$ 40,00' },
      { name: 'Saco Colorido 60 Litros', price: 'R$ 55,00' },
      { name: 'Saco Colorido 100 Litros', price: 'R$ 65,00' },
    ],
  };

  return (
    <section className={styles.pricingSection}>
      <PricingTable {...table1} />
      <PricingTable {...table2} />
      <PricingTable {...table3} />
    </section>
  );
}
