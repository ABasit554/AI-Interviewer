import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Building, ArrowRight, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import apiClient from '../services/apiClient';
import styles from './Auth.module.css';

const SignupPage = () => {
    const [formData, setFormData] = useState({ email: '', password: '', full_name: '', company_name: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.post('/auth/signup', formData);
            localStorage.setItem('token', res.data.access_token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.detail || "Registration failed.");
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
            setError("Google signup failed.");
        }
    };

    return (
        <div className={styles.authPage}>
            <div className={styles.blobGlow} style={{ bottom: '-100px', left: '-100px', top: 'auto', right: 'auto' }}></div>
            <div className={styles.authContainer}>
                <div className={styles.brandSection}>
                    <div className={styles.logoWrapper}>
                        <div className={styles.logoIcon}><Sparkles size={28} color="#fff" fill="#fff" /></div>
                        <span className={styles.brandName}>TalentAI</span>
                    </div>
                    <h1 className={styles.heroTitle}>Scale Your <br /><span>Intelligence.</span></h1>
                    <p className={styles.heroSubtitle}>Join hundreds of forward-thinking companies using TalentAI to automate their technical screening.</p>
                    <div className={styles.featureList}>
                        <div className={styles.featureItem}><CheckCircle2 size={18} color="#10b981" /><span>Unlimited Job Postings</span></div>
                        <div className={styles.featureItem}><CheckCircle2 size={18} color="#10b981" /><span>AI-Powered Grading System</span></div>
                    </div>
                </div>

                <div className={styles.formSection}>
                    <div className={styles.formCard}>
                        <div className={styles.formHeader}>
                            <h2>Create Account</h2>
                            <p>Get started with your premium trial</p>
                        </div>

                        {error && <div className={styles.errorBanner}>{error}</div>}

                        <form onSubmit={handleSubmit} className={styles.authForm}>
                            <div className={styles.inputGroup}>
                                <label>Full Name</label>
                                <div className={styles.inputWrapper}>
                                    <User size={18} className={styles.fieldIcon} />
                                    <input type="text" placeholder="John Doe" required value={formData.full_name}
                                        onChange={e => setFormData({ ...formData, full_name: e.target.value })} />
                                </div>
                            </div>
                            <div className={styles.inputGroup}>
                                <label>Company Name</label>
                                <div className={styles.inputWrapper}>
                                    <Building size={18} className={styles.fieldIcon} />
                                    <input type="text" placeholder="TechCorp Inc." required value={formData.company_name}
                                        onChange={e => setFormData({ ...formData, company_name: e.target.value })} />
                                </div>
                            </div>
                            <div className={styles.inputGroup}>
                                <label>Work Email</label>
                                <div className={styles.inputWrapper}>
                                    <Mail size={18} className={styles.fieldIcon} />
                                    <input type="email" placeholder="name@company.com" required value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                            </div>
                            <div className={styles.inputGroup}>
                                <label>Password</label>
                                <div className={styles.inputWrapper}>
                                    <Lock size={18} className={styles.fieldIcon} />
                                    <input type="password" placeholder="Min. 8 characters" required value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })} />
                                </div>
                            </div>
                            <button type="submit" className={styles.submitBtn} disabled={loading}>
                                {loading ? <Loader2 className={styles.spinner} size={20} /> : <><span style={{ marginRight: '8px' }}>Create Admin Account</span><ArrowRight size={18} /></>}
                            </button>
                        </form>

                        <div className={styles.googleSection}>
                            <div className={styles.divider}><span>or join with</span></div>
                            <div className={styles.googleBtnWrapper}>
                                <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError("Google Signup Failed")}
                                    theme="outline" shape="rectangular" size="large" width="100%" />
                            </div>
                        </div>

                        <div className={styles.authFooter}>
                            <p>Already using TalentAI? <Link to="/login">Sign In</Link></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SignupPage;