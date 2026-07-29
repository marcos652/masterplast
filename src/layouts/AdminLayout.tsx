import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, LogOut, Store, Factory, Star } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import styles from './AdminLayout.module.css';

export function AdminLayout() {
  const { logout, user } = useAdminAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Factory size={28} />
          <div>
            <h2 className={styles.brandTitle}>MASTERPLAST</h2>
            <span className={styles.brandSub}>Admin</span>
          </div>
        </div>

        <nav className={styles.nav}>
          <NavLink to="/admin" end className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>
          <NavLink to="/admin/produtos" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <Package size={20} />
            Produtos
          </NavLink>
          <NavLink to="/admin/avaliacoes" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}>
            <Star size={20} />
            Avaliações
          </NavLink>
          <a href="/" target="_blank" rel="noopener noreferrer" className={styles.navItem}>
            <Store size={20} />
            Ver Loja
          </a>
        </nav>

        <div className={styles.sidebarFooter}>
          <span className={styles.userEmail}>{user?.email}</span>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
