import React from 'react';
import styles from './StatsCard.module.css';

const StatsCard = ({ title, value, change, icon: Icon, trend }) => {
    const isPositive = trend === 'up';

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <span className={styles.title}>{title}</span>
                <div className={styles.iconWrapper}>
                    <Icon size={20} className={styles.icon} />
                </div>
            </div>
            <div className={styles.content}>
                <div className={styles.value}>{value}</div>
                {change && (
                    <div className={`${styles.change} ${isPositive ? styles.positive : styles.negative}`}>
                        {isPositive ? '+' : ''}{change}
                        <span className={styles.period}>vs last month</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StatsCard;
