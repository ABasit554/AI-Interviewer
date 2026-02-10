import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, Users, BarChart3, Settings, LogOut } from 'lucide-react';
import styles from './Sidebar.module.css';

const Sidebar = ({ activeTab, setActiveTab }) => {
    const navigate = useNavigate();

    const navItems = [
        { id: 'jobs', label: 'Jobs', icon: Briefcase },
        { id: 'candidates', label: 'Candidates', icon: Users },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    ];

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login', { replace: true });
    };

    return (
        <aside className={styles.sidebar}>
            <div className={styles.logoContainer}>
                <div className={styles.logoabc}>
                    <LayoutDashboard className={styles.icon} size={28} />
                    <span className={styles.logoText}>TalentAI</span>
                </div>
                <div className={styles.institutionBadge}>PREMIUM DASHBOARD</div>
            </div>

            <nav className={styles.nav}>
                <div className={styles.navSection}>
                    <h3 className={styles.sectionTitle}>Main Menu</h3>
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.id}
                                className={`${styles.navItem} ${activeTab === item.id ? styles.active : ''}`}
                                onClick={() => setActiveTab(item.id)}
                            >
                                <Icon size={20} />
                                <span>{item.label}</span>
                                {activeTab === item.id && <div className={styles.activeIndicator} />}
                            </button>
                        );
                    })}
                </div>

                <div className={styles.navSection}>
                    <h3 className={styles.sectionTitle}>System</h3>
                    <button className={styles.navItem} onClick={() => setActiveTab('settings')}>
                        <Settings size={20} />
                        <span>Settings</span>
                    </button>
                </div>
            </nav>

            <div className={styles.userProfile}>
                <div className={styles.avatar}>AD</div>
                <div className={styles.userInfo}>
                    <span className={styles.userName}>Admin User</span>
                    <span className={styles.userRole}>Hiring Manager</span>
                </div>
                <button
                    className={styles.logoutBtn}
                    onClick={handleLogout}
                    title="Logout"
                >
                    <LogOut size={18} />
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;