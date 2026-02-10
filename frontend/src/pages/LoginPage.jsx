import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Loader2, Sparkles, ShieldCheck } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import apiClient from '../services/apiClient';
import styles from './Auth.module.css';

const LoginPage = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.post('/auth/login', formData);
            localStorage.setItem('token', res.data.access_token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.detail || "Invalid email or password.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = async (credentialResponse) => {
        try {
            const res = await apiClient.post('/auth/google', {
                token: credentialResponse.credential
            });
            localStorage.setItem('token', res.data.access_token);
            navigate('/');
        } catch (err) {
            setError("Google authentication failed.");
        }
    };

    return (
        <div className={styles.authPage}>
            <div className={styles.blobGlow}></div>
            <div className={styles.authContainer}>
                <div className={styles.brandSection}>
                    <div className={styles.logoWrapper}>
                        <div className={styles.logoIcon}><Sparkles size={28} color="#fff" fill="#fff" /></div>
                        <span className={styles.brandName}>TalentAI</span>
                    </div>
                    <h1 className={styles.heroTitle}>Welcome to the <br /><span>Future of Hiring.</span></h1>
                    <p className={styles.heroSubtitle}>Log in to access your premium recruitment dashboard and manage your AI-driven interview pipeline.</p>
                    <div className={styles.featureList}>
                        <div className={styles.featureItem}><ShieldCheck size={18} color="#3b82f6" /><span>Enterprise-grade Security</span></div>
                    </div>
                </div>

                <div className={styles.formSection}>
                    <div className={styles.formCard}>
                        <div className={styles.formHeader}>
                            <h2>Admin Login</h2>
                            <p>Enter your credentials to continue</p>
                        </div>

                        {error && <div className={styles.errorBanner}>{error}</div>}

                        <form onSubmit={handleSubmit} className={styles.authForm}>
                            <div className={styles.inputGroup}>
                                <label>Email Address</label>
                                <div className={styles.inputWrapper}>
                                    <Mail size={18} className={styles.fieldIcon} />
                                    <input type="email" placeholder="admin@company.com" required value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                            </div>

                            <div className={styles.inputGroup}>
                                <div className={styles.labelRow}><label>Password</label><a href="#" className={styles.forgotLink}>Forgot?</a></div>
                                <div className={styles.inputWrapper}>
                                    <Lock size={18} className={styles.fieldIcon} />
                                    <input type="password" placeholder="••••••••" required value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })} />
                                </div>
                            </div>

                            <button type="submit" className={styles.submitBtn} disabled={loading}>
                                {loading ? <Loader2 className={styles.spinner} size={20} /> : <><span style={{ marginRight: '8px' }}>Sign In to Dashboard</span><ArrowRight size={18} /></>}
                            </button>
                        </form>

                        <div className={styles.googleSection}>
                            <div className={styles.divider}><span>or continue with</span></div>
                            <div className={styles.googleBtnWrapper}>
                                <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError("Google Login Failed")}
                                    theme="outline" shape="rectangular" size="large" width="100%" />
                            </div>
                        </div>

                        <div className={styles.authFooter}>
                            <p>Don't have an account? <Link to="/signup">Request Access</Link></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;