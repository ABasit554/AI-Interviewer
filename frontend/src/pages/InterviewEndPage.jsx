import React from 'react';
import { CheckCircle, Globe, ExternalLink } from 'lucide-react';
import styles from './InterviewEndPage.module.css';
import Header from '../components/Header';

const InterviewEndPage = () => {
     

    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.main}>
                <div className={styles.card}>
                    <div className={styles.iconWrapper}>
                        <CheckCircle size={64} color="#10b981" strokeWidth={1.5} />
                    </div>

                    <h1 className={styles.title}>Submission Successful</h1>

                    <p className={styles.message}>
                        Thank you for completing your AI interview. Your responses and video have been securely uploaded for review.
                    </p>

                    <div className={styles.infoBox}>
                        <h3 className={styles.infoTitle}>What's the timeline?</h3>
                        <p className={styles.infoText}>
                            The hiring team will review your AI-generated performance report.
                            Expect an update via email within 3-5 business days regarding your candidacy status.
                        </p>
                    </div>

                    { }
                    <div className={styles.footerActions}>
                        <p className={styles.closingText}>You may now safely close this browser window.</p>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default InterviewEndPage;