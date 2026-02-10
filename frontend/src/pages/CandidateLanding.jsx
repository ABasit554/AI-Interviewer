import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Linkedin, AlertCircle, Play, Loader2 } from 'lucide-react';
import apiClient from '../services/apiClient';
import styles from './CandidateLanding.module.css';

const CandidateLanding = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const candidateId = searchParams.get('candidate_id');
    const jobId = searchParams.get('job_id');

    const [jobTitle, setJobTitle] = useState('AI Interview');
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        contact: '',
        linkedin: '',
        additionalInfo: ''
    });

    useEffect(() => {
        const fetchJobDetails = async () => {
            try {
                const res = await apiClient.get(`/public/jobs/${jobId}`);
                setJobTitle(res.data.title);
            } catch (err) {
                console.error("Could not fetch job info");
            }
        };
        if (jobId) fetchJobDetails();
    }, [jobId]);

    const handleStart = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
             
            await apiClient.patch(`/public/candidates/${candidateId}/start`, formData);

             
             
             
            const targetUrl = `/interview/${candidateId}?job_id=${jobId}&name=${encodeURIComponent(formData.name)}`;

            navigate(targetUrl);
        } catch (err) {
            console.error(err);
            alert("Error starting interview. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <header className={styles.header}>
                    <h1>Interview for {jobTitle}</h1>
                    <p>Please confirm your details to begin the session.</p>
                </header>

                <form onSubmit={handleStart} className={styles.form}>
                    <div className={styles.inputGrid}>
                        <div className={styles.inputGroup}>
                            <label><User size={14} /> Full Name</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter your full name"
                            />
                        </div>
                        <div className={styles.inputGroup}>
                            <label><Mail size={14} /> Email Address</label>
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                placeholder="name@example.com"
                            />
                        </div>
                    </div>

                    <div className={styles.inputGrid}>
                        <div className={styles.inputGroup}>
                            <label><Phone size={14} /> Contact Number</label>
                            <input
                                type="text"
                                required
                                value={formData.contact}
                                onChange={e => setFormData({ ...formData, contact: e.target.value })}
                                placeholder="+1 234 567 890"
                            />
                        </div>
                        <div className={styles.inputGroup}>
                            <label><Linkedin size={14} /> LinkedIn Profile (Optional)</label>
                            <input
                                type="url"
                                value={formData.linkedin}
                                onChange={e => setFormData({ ...formData, linkedin: e.target.value })}
                                placeholder="https://linkedin.com/in/username"
                            />
                        </div>
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Additional Information</label>
                        <textarea
                            value={formData.additionalInfo}
                            onChange={e => setFormData({ ...formData, additionalInfo: e.target.value })}
                            placeholder="Briefly describe your relevant experience..."
                            rows={3}
                        />
                    </div>

                    <div className={styles.instructions}>
                        <h3><AlertCircle size={18} color="#f59e0b" /> Important Instructions</h3>
                        <ul>
                            <li>Ensure you are in a <b>quiet environment</b> with stable internet.</li>
                            <li>Your <b>camera and microphone</b> will be recorded throughout.</li>
                            <li>Do not use external aids or switch browser tabs.</li>
                            <li>Once started, the timer cannot be paused.</li>
                        </ul>
                    </div>

                    <button type="submit" className={styles.startBtn} disabled={loading}>
                        {loading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <>
                                <span>Start Interview</span>
                                <Play size={18} fill="currentColor" />
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CandidateLanding;