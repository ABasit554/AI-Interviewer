import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Linkedin, PlayCircle, FileJson, Loader2, CheckCircle, XCircle, Clock, Briefcase } from 'lucide-react';
import apiClient from '../services/apiClient';
import styles from './CandidateProfile.module.css';

const CandidateProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [candidate, setCandidate] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchCandidate = async () => {
        try {
            const res = await apiClient.get(`/admin/candidates/${id}`);
            setCandidate(res.data);
        } catch (err) {
            console.error("Error fetching candidate:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCandidate();
    }, [id]);

    const handleUpdateStatus = async (newStatus) => {
        try {
            await apiClient.patch(`/admin/candidates/${id}`, { status: newStatus });
            fetchCandidate();
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    if (loading) return (
        <div className={styles.loadingContainer}>
            <Loader2 className="animate-spin" size={32} color="#3b82f6" />
        </div>
    );

    if (!candidate) return <div className={styles.container}>Candidate not found.</div>;

    const interviewStatuses = ['Pending', 'In Progress', 'Completed'];
    const currentInterviewStatus = interviewStatuses.includes(candidate.status) ? candidate.status : 'Completed';

    return (
        <div className={styles.container}>
            <button onClick={() => navigate('/')} className={styles.backBtn} style={{ marginBottom: '2rem' }}>
                <ArrowLeft size={20} /> Back to Dashboard
            </button>

            <div className={styles.grid}>
                <div className={styles.profileCard}>
                    <div className={styles.avatarCircle}>
                        {candidate.name ? candidate.name[0].toUpperCase() : 'C'}
                    </div>
                    <h1 className={styles.name}>{candidate.name}</h1>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#3b82f6', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <Briefcase size={16} />
                        <span style={{ fontWeight: '500' }}>{candidate.job?.title || 'Unknown Role'}</span>
                    </div>

                    <div className={styles.contactList}>
                        <div className={styles.contactItem}>
                            <Mail size={18} color="#64748b" /> {candidate.email}
                        </div>
                        <div className={styles.contactItem}>
                            <Phone size={18} color="#64748b" /> {candidate.contact || 'Not Provided'}
                        </div>
                        {candidate.linkedin && (
                            <a href={candidate.linkedin} target="_blank" rel="noreferrer" className={styles.link}>
                                <Linkedin size={18} /> LinkedIn Profile
                            </a>
                        )}
                    </div>

                    <div className={styles.divider} style={{ marginTop: '2.5rem' }}>
                        <h4 className={styles.sectionTitle} style={{ marginBottom: '1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Selection Action</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <button
                                onClick={() => handleUpdateStatus('Hired')}
                                className={styles.backBtn}
                                style={{
                                    width: '100%', justifyContent: 'center', gap: '10px', padding: '12px',
                                    backgroundColor: candidate.status === 'Hired' ? '#10b981' : 'transparent',
                                    color: candidate.status === 'Hired' ? '#fff' : '#10b981',
                                    borderColor: '#10b981'
                                }}
                            >
                                <CheckCircle size={18} /> Hire Candidate
                            </button>
                            <button
                                onClick={() => handleUpdateStatus('Waitlist')}
                                className={styles.backBtn}
                                style={{
                                    width: '100%', justifyContent: 'center', gap: '10px', padding: '12px',
                                    backgroundColor: candidate.status === 'Waitlist' ? '#f59e0b' : 'transparent',
                                    color: candidate.status === 'Waitlist' ? '#fff' : '#f59e0b',
                                    borderColor: '#f59e0b'
                                }}
                            >
                                <Clock size={18} /> Move to Waitlist
                            </button>
                            <button
                                onClick={() => handleUpdateStatus('Rejected')}
                                className={styles.backBtn}
                                style={{
                                    width: '100%', justifyContent: 'center', gap: '10px', padding: '12px',
                                    backgroundColor: candidate.status === 'Rejected' ? '#ef4444' : 'transparent',
                                    color: candidate.status === 'Rejected' ? '#fff' : '#ef4444',
                                    borderColor: '#ef4444'
                                }}
                            >
                                <XCircle size={18} /> Reject Candidate
                            </button>
                        </div>
                    </div>
                </div>

                <div>
                    <div className={styles.statsGrid}>
                        <div className={styles.statCard}>
                            <p className={styles.statLabel}>AI Match Score</p>
                            <h2 className={styles.statValue} style={{ color: candidate.ai_score > 70 ? '#10b981' : '#f59e0b' }}>
                                {candidate.ai_score || 0}%
                            </h2>
                        </div>
                        <div className={styles.statCard}>
                            <p className={styles.statLabel}>Interview Status</p>
                            <h2 className={styles.statValue} style={{
                                color: currentInterviewStatus === 'Completed' ? '#10b981' :
                                    currentInterviewStatus === 'In Progress' ? '#3b82f6' : '#64748b'
                            }}>
                                {currentInterviewStatus}
                            </h2>
                        </div>
                        <div className={styles.statCard}>
                            <p className={styles.statLabel}>Applied Date</p>
                            <h2 className={styles.statValue} style={{ fontSize: '1.1rem', marginTop: '4px' }}>
                                {new Date(candidate.created_at).toLocaleDateString()}
                            </h2>
                        </div>
                    </div>

                    <div className={styles.mediaGrid}>
                        <div className={styles.mediaCard}>
                            <h3 className={styles.cardHeader}><PlayCircle color="#3b82f6" /> Video Playback</h3>
                            <div className={styles.videoBox}>
                                {candidate.recording_url ? <video src={candidate.recording_url} controls width="100%" height="100%" /> : "Recording unavailable"}
                            </div>
                        </div>
                        <div className={styles.mediaCard} style={{ height: '400px' }}>
                            <h3 className={styles.cardHeader}><FileJson color="#f59e0b" /> Interview Data</h3>
                            <div className={styles.jsonBox}>
                                <pre className={styles.code}>{JSON.stringify(candidate.interview_json || { status: "No data" }, null, 2)}</pre>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CandidateProfile;