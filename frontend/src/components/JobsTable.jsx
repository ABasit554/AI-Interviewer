import React, { useState, useEffect, useRef } from 'react';
import {
    MoreHorizontal,
    Link as LinkIcon,
    Calendar,
    Loader2,
    Users,
    Briefcase,
    Edit,
    Trash2,
    PauseCircle,
    PlayCircle
} from 'lucide-react';
import styles from './TableStyles.module.css';

const JobsTable = ({ jobs, loading, onInvite, onEdit, onDelete, onToggleStatus }) => {
    const [activeMenuId, setActiveMenuId] = useState(null);
    const menuRef = useRef(null);

     
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setActiveMenuId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAction = (action, job) => {
        setActiveMenuId(null);  

        if (action === 'edit' && onEdit) {
            onEdit(job);
        } else if (action === 'delete' && onDelete) {
            onDelete(job.id);
        } else if (action === 'status' && onToggleStatus) {
            onToggleStatus(job.id, job.is_active);
        }
    };

    if (loading) {
        return (
            <div className={styles.tableWrapper} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '4rem' }}>
                <Loader2 className="animate-spin" size={32} color="#3b82f6" />
                <span style={{ marginLeft: '12px', color: '#94a3b8' }}>Loading job postings...</span>
            </div>
        );
    }

    if (!jobs || jobs.length === 0) {
        return (
            <div className={styles.tableWrapper} style={{ textAlign: 'center', padding: '4rem', color: '#64748b' }}>
                <Briefcase size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
                <p>No active job postings found.</p>
                <p style={{ fontSize: '0.8rem' }}>Click "Create New" to add your first job.</p>
            </div>
        );
    }

    return (
        <div className={styles.tableWrapper}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>Role & Type</th>
                        <th>Status</th>
                        <th>Candidates</th>
                        <th>Created</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {jobs.map(job => (
                        <tr key={job.id}>
                            <td>
                                <div className={styles.primaryText}>{job.title}</div>
                                <div className={styles.secondaryText}>
                                    {job.type || 'Full-time'} • {job.location || 'Remote'}
                                </div>
                            </td>
                            <td>
                                <span className={`${styles.badge} ${job.is_active ? styles.badgeActive : styles.badgeInactive}`}>
                                    {job.is_active ? 'Active' : 'Paused'}
                                </span>
                            </td>
                            <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div className={styles.iconWrapper}>
                                        <Users size={16} color="#3b82f6" />
                                    </div>
                                    <span style={{ fontSize: '0.9rem', color: '#f1f5f9', fontWeight: '600' }}>
                                        {job.candidate_count || 0}
                                    </span>
                                </div>
                            </td>
                            <td>
                                <div className={styles.dateWrapper}>
                                    <Calendar size={14} color="#64748b" />
                                    {new Date(job.created_at).toLocaleDateString(undefined, {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}
                                </div>
                            </td>
                            <td>
                                <div style={{ display: 'flex', gap: '0.5rem', position: 'relative' }}>
                                    <button
                                        className={styles.iconBtn}
                                        title="Invite Candidate"
                                        onClick={() => onInvite(job)}
                                    >
                                        <LinkIcon size={16} />
                                    </button>

                                    <button
                                        className={`${styles.iconBtn} ${activeMenuId === job.id ? styles.activeBtn : ''}`}
                                        title="More Settings"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveMenuId(activeMenuId === job.id ? null : job.id);
                                        }}
                                    >
                                        <MoreHorizontal size={16} />
                                    </button>

                                    { }
                                    {activeMenuId === job.id && (
                                        <div className={styles.dropdownMenu} ref={menuRef}>
                                            <button onClick={() => handleAction('edit', job)}>
                                                <Edit size={14} /> Edit Job
                                            </button>
                                            <button onClick={() => handleAction('status', job)}>
                                                {job.is_active ? <PauseCircle size={14} /> : <PlayCircle size={14} />}
                                                {job.is_active ? 'Pause Hiring' : 'Resume Hiring'}
                                            </button>
                                            <div className={styles.divider}></div>
                                            <button className={styles.deleteBtn} onClick={() => handleAction('delete', job)}>
                                                <Trash2 size={14} /> Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default JobsTable;