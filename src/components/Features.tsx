import { BicepsFlexed, CircleDollarSign, Recycle, Truck } from 'lucide-react';
import styles from './Features.module.css';

export function Features() {
  const features = [
    {
      icon: <BicepsFlexed size={36} className={styles.iconBiceps} />,
      title: 'RESISTÊNCIA INDUSTRIAL',
      description: 'Filme tubular de polietileno de alta densidade.',
    },
    {
      icon: <CircleDollarSign size={36} className={styles.iconDollar} />,
      title: 'ECONOMIA REAL',
      description: 'Preço imbatível direto da fonte, sem intermediários.',
    },
    {
      icon: <Recycle size={36} className={styles.iconRecycle} />,
      title: 'SUSTENTABILIDADE',
      description: 'Processos otimizados e material reciclável.',
    },
    {
      icon: <Truck size={36} className={styles.iconTruck} />,
      title: 'ENTREGA RÁPIDA',
      description: 'Logística eficiente para sua empresa não parar.',
    },
  ];

  return (
    <section className={styles.features}>
      {features.map((feature, index) => (
        <div key={index} className={styles.card}>
          <div className={styles.iconWrapper}>{feature.icon}</div>
          <h3 className={styles.title}>{feature.title}</h3>
          <p className={styles.description}>{feature.description}</p>
        </div>
      ))}
    </section>
  );
}
