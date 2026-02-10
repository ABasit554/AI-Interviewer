import styles from './AIAvatar.module.css';
import avatarImage from '../assets/avatar.png';

const AIAvatar = ({ isThinking, statusMessage }) => {
    return (
        <div className={styles.aiView}>
            <div className={styles.avatarPlaceholder}>
                { }
                <div className={`${styles.pulseRing} ${isThinking ? styles.paused : ''}`}></div>
                <div className={styles.avatarCircle}>
                    <img src={avatarImage} alt="AI Interviewer" className={styles.avatarImage} />
                </div>
            </div>
            <div className={styles.status}>
                <span className={`${styles.statusDot} ${isThinking ? styles.thinking : styles.online}`}></span>
                {statusMessage}
            </div>
        </div>
    );
};

export default AIAvatar;