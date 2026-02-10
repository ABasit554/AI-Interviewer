import React, { useState, useEffect } from 'react';
import { X, UserPlus, Mail, Copy, Check, Send, Sparkles } from 'lucide-react';
import apiClient from '../services/apiClient';
import styles from './InviteCandidateModal.module.css';

const InviteCandidateModal = ({ isOpen, onClose, jobId, jobTitle }) => {
    const [formData, setFormData] = useState({ name: '', email: '' });
    const [inviteLink, setInviteLink] = useState('');
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(false);

     
    useEffect(() => {
        if (!isOpen) {
            setInviteLink('');
            setFormData({ name: '', email: '' });
            setCopied(false);
        }
    }, [isOpen]);

    const handleInvite = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
             
            const res = await apiClient.post(`/admin/jobs/${jobId}/candidates`, formData);

             
            const link = `${window.location.origin}/interview?job_id=${jobId}&candidate_id=${res.data.id}`;
            setInviteLink(link);
        } catch (err) {
            console.error("Invite Error:", err);
            alert("Connection error. Please ensure the backend is running and the 'candidates' table exists.");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        if (inviteLink) {
            navigator.clipboard.writeText(inviteLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <div className={styles.titleGroup}>
                        <div className={styles.iconCircle}>
                            <UserPlus size={20} />
                        </div>
                        <h2 className={styles.headerTitle}>Invite Candidate</h2>
                    </div>
                    <button onClick={onClose} className={styles.closeBtn}>
                        <X size={22} />
                    </button>
                </div>

                <div className={styles.formContent}>
                    {!inviteLink ? (
                        <form onSubmit={handleInvite} className={styles.mainForm}>
                            <div className={styles.contextBox}>
                                <p className={styles.contextLabel}>Position</p>
                                <p className={styles.contextValue}>{jobTitle}</p>
                            </div>

                            <div className={styles.inputGroup}>
                                <label className={styles.label}>Candidate Name</label>
                                <div className={styles.inputWrapper}>
                                    <UserPlus size={16} className={styles.inputIcon} />
                                    <input
                                        type="text"
                                        required
                                        placeholder="Full Name"
                                        className={styles.inputField}
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className={styles.inputGroup}>
                                <label className={styles.label}>Email Address</label>
                                <div className={styles.inputWrapper}>
                                    <Mail size={16} className={styles.inputIcon} />
                                    <input
                                        type="email"
                                        required
                                        placeholder="email@example.com"
                                        className={styles.inputField}
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className={styles.footer}>
                                <button type="button" onClick={onClose} className={styles.cancelBtn}>
                                    Cancel
                                </button>
                                <button type="submit" className={styles.submitBtn} disabled={loading}>
                                    {loading ? (
                                        "Generating..."
                                    ) : (
                                        <>
                                            <span>Generate Link</span>
                                            <Sparkles size={16} />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className={styles.successView}>
                            <div className={styles.successIconBadge}>
                                <Check size={32} />
                            </div>
                            <h3 className={styles.successTitle}>Invitation Link Ready</h3>
                            <p className={styles.successSubtitle}>
                                A unique session has been created for {formData.name}.
                            </p>

                            <div className={styles.linkContainer}>
                                <div className={styles.linkBox}>
                                    <span className={styles.linkText}>{inviteLink}</span>
                                </div>
                                <button
                                    onClick={copyToClipboard}
                                    className={styles.copyBtn}
                                    title="Copy to clipboard"
                                >
                                    {copied ? <Check size={20} color="#10b981" /> : <Copy size={20} />}
                                    <span>{copied ? "Copied!" : "Copy"}</span>
                                </button>
                            </div>

                            <button onClick={onClose} className={styles.doneBtn}>
                                Return to Dashboard
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InviteCandidateModal;