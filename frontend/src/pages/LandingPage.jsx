import styles from './LandingPage.module.css';
import Button from '../components/Button';
import Header from '../components/Header';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.main}>
                <div className="container flex-center">
                    <div className={styles.heroContent}>
                        <div className={styles.badge}>
                            <Sparkles size={16} />
                            <span>AI-Powered Screening</span>
                        </div>
                        <h1 className={styles.title}>
                            Master Your Interview <br />
                            <span className={styles.gradientText}>Skills with AI</span>
                        </h1>
                        <p className={styles.subtitle}>
                            Experience a realistic interview simulation powered by advanced AI.
                            Get real-time feedback and improve your confidence before the real deal.
                        </p>
                        <div className={styles.actions}>
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={() => navigate('/interview')}
                            >
                                Start Interview <ArrowRight size={20} style={{ marginLeft: '8px' }} />
                            </Button>
                            <Button variant="secondary" size="lg">
                                Learn More
                            </Button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default LandingPage;
