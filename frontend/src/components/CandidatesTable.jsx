import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Eye, Loader2, Award, User, Briefcase, Calendar,
    CheckCircle, XCircle, Clock, AlertCircle
} from 'lucide-react';
import apiClient from '../services/apiClient';
import styles from './TableStyles.module.css';

const CandidatesTable = () => {
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCandidates = async () => {
            try {
                const response = await apiClient.get('/admin/candidates');
                setCandidates(response.data || []);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchCandidates();
    }, []);

    const getStatusConfig = (status) => {
        switch (status) {
            case 'Hired':
                return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', icon: <CheckCircle size={14} />, label: 'HIRED' };
            case 'Rejected':
                return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', icon: <XCircle size={14} />, label: 'REJECTED' };
            case 'Waitlist':
                return { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', icon: <Clock size={14} />, label: 'WAITLIST' };
            default:
                return { color: '#64748b', bg: 'rgba(100, 116, 139, 0.1)', icon: <AlertCircle size={14} />, label: 'UNDER REVIEW' };
        }
    };

    if (loading) return (
        <div className={styles.tableWrapper} style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <Loader2 className="animate-spin" size={32} color="#3b82f6" />
        </div>
    );

    return (
        <div className={styles.tableWrapper}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Candidate</th>
                        <th>Applied Position</th>
                        <th>AI Score</th>
                        <th>Candidate Status</th>
                        <th>Applied Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {candidates.map((candidate) => {
                        const config = getStatusConfig(candidate.status);
                        return (
                            <tr key={candidate.id}>
                                <td>
                                    <div className={styles.primaryText}>{candidate.name}</div>
                                    <div className={styles.secondaryText}>{candidate.email}</div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#e2e8f0', fontWeight: '500' }}>
                                        <Briefcase size={14} color="#3b82f6" />
                                        {candidate.job?.title || 'Unknown Position'}
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Award size={16} color={candidate.ai_score > 70 ? '#10b981' : '#3b82f6'} />
                                        <span style={{ fontWeight: '600', color: '#fff' }}>{candidate.ai_score}%</span>
                                    </div>
                                </td>
                                <td>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        color: config.color,
                                        backgroundColor: config.bg,
                                        padding: '5px 10px',
                                        borderRadius: '6px',
                                        width: 'fit-content'
                                    }}>
                                        {config.icon}
                                        <span style={{
                                            fontSize: '0.7rem',
                                            fontWeight: '700',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.5px'
                                        }}>
                                            {config.label}
                                        </span>
                                    </div>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.85rem' }}>
                                        <Calendar size={14} />
                                        {new Date(candidate.created_at).toLocaleDateString()}
                                    </div>
                                </td>
                                <td>
                                    <button
                                        className={styles.iconBtn}
                                        onClick={() => navigate(`/candidates/${candidate.id}`)}
                                        title="View Profile"
                                    >
                                        <Eye size={18} />
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default CandidatesTable;