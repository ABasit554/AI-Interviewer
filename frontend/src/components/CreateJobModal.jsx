import React, { useState, useEffect } from 'react';
import { X, Briefcase, FileText, Send, Save, MapPin } from 'lucide-react';
import apiClient from '../services/apiClient';
import styles from './CreateJobModal.module.css';

const CreateJobModal = ({ isOpen, onClose, onJobCreated, jobToEdit }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: 'Full-time',
        location: 'Remote'
    });

     
    useEffect(() => {
        if (isOpen) {
            if (jobToEdit) {
                setFormData({
                    title: jobToEdit.title || '',
                    description: jobToEdit.description || '',
                    type: jobToEdit.type || 'Full-time',
                    location: jobToEdit.location || 'Remote'
                });
            } else {
                setFormData({
                    title: '',
                    description: '',
                    type: 'Full-time',
                    location: 'Remote'
                });
            }
        }
    }, [isOpen, jobToEdit]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            let response;
            if (jobToEdit) {
                 
                response = await apiClient.patch(`/admin/jobs/${jobToEdit.id}`, formData);
            } else {
                 
                response = await apiClient.post('/admin/jobs', formData);
            }

            onJobCreated(response.data);  
            onClose();
        } catch (error) {
            console.error("Error saving job:", error);
            alert("Failed to save job. Please check the console.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <div className={styles.titleGroup}>
                        <div className={styles.iconCircle}>
                            <Briefcase size={20} />
                        </div>
                        <h2>{jobToEdit ? 'Edit Job Posting' : 'Create New Job Posting'}</h2>
                    </div>
                    <button onClick={onClose} className={styles.closeBtn}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.inputGroup}>
                        <label>Job Title</label>
                        <div className={styles.inputWrapper}>
                            <Briefcase size={16} className={styles.inputIcon} />
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="e.g. Senior Frontend Engineer"
                            />
                        </div>
                    </div>

                    <div className={styles.row}>
                        <div className={styles.inputGroup}>
                            <label>Employment Type</label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            >
                                <option value="Full-time">Full-time</option>
                                <option value="Part-time">Part-time</option>
                                <option value="Contract">Contract</option>
                                <option value="Freelance">Freelance</option>
                            </select>
                        </div>
                        <div className={styles.inputGroup}>
                            <label>Location</label>
                            <div className={styles.inputWrapper}>
                                <MapPin size={16} className={styles.inputIcon} />
                                <input
                                    type="text"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    placeholder="e.g. Remote, NYC"
                                />
                            </div>
                        </div>
                    </div>

                    <div className={styles.inputGroup}>
                        <label>Job Description</label>
                        <div className={styles.textareaWrapper}>
                            <FileText size={16} className={styles.textareaIcon} />
                            <textarea
                                required
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Paste the full job description here. This will be used by the AI to generate interview questions."
                                rows={8}
                            />
                        </div>
                    </div>

                    <div className={styles.footer}>
                        <button type="button" onClick={onClose} className={styles.cancelBtn}>
                            Cancel
                        </button>
                        <button type="submit" disabled={loading} className={styles.submitBtn}>
                            {loading ? "Processing..." : (
                                <>
                                    <span>{jobToEdit ? 'Save Changes' : 'Post Job'}</span>
                                    {jobToEdit ? <Save size={16} /> : <Send size={16} />}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateJobModal;