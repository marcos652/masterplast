import { BicepsFlexed, CircleDollarSign, Recycle, Truck } from 'lucide-react';
import styles from './Features.module.css';

export function Features() {
  const features = [
    {
      icon: <BicepsFlexed size={26} className={styles.iconBiceps} />,
      title: 'Resistência industrial',
      description: 'Filme tubular de polietileno de alta densidade.',
    },
    {
      icon: <CircleDollarSign size={26} className={styles.iconDollar} />,
      title: 'Economia real',
      description: 'Preço imbatível direto da fonte, sem intermediários.',
    },
    {
      icon: <Recycle size={26} className={styles.iconRecycle} />,
      title: 'Sustentabilidade',
      description: 'Processos otimizados e material reciclável.',
    },
    {
      icon: <Truck size={26} className={styles.iconTruck} />,
      title: 'Entrega rápida',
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
