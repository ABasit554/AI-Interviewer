import { Bot } from 'lucide-react';
import styles from './Header.module.css';
import { Link } from 'react-router-dom';

const Header = () => {
    return (
        <header className={styles.header}>
            <div className={`container ${styles.container}`}>
                <Link to="/" className={styles.logo}>
                    <Bot size={24} className={styles.icon} />
                    <span>AI Interviewer</span>
                </Link>
                <nav className={styles.nav}>
                    { }
                </nav>
            </div>
        </header>
    );
};

export default Header;
