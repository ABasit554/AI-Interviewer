import React, { useState, useEffect } from 'react';
import { Plus, Search, Users, Briefcase, FileText, TrendingUp, Sparkles } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import StatsCard from '../components/StatsCard';
import JobsTable from '../components/JobsTable';
import CandidatesTable from '../components/CandidatesTable';
import AnalyticsView from '../components/AnalyticsView';  
import CreateJobModal from '../components/CreateJobModal';
import InviteCandidateModal from '../components/InviteCandidateModal';
import apiClient from '../services/apiClient';
import styles from './Dashboard.module.css';

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('jobs');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingJob, setEditingJob] = useState(null);
    const [selectedJobForInvite, setSelectedJobForInvite] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        try {
             
            const [jobsRes, statsRes] = await Promise.all([
                apiClient.get('/admin/jobs'),
                apiClient.get('/admin/stats')
            ]);
            setJobs(jobsRes.data || []);
            setStats(statsRes.data);
        } catch (error) {
            console.error("Dashboard fetch error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <div className={styles.dashboardContainer}>
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            <main className={styles.mainContent}>
                <header className={styles.header}>
                    <div>
                        <div className={styles.titleWrapper}>
                            <h1 className={styles.pageTitle}>Dashboard Overview</h1>
                            <Sparkles size={20} color="#f59e0b" />
                        </div>
                        <p className={styles.subtitle}>Real-time hiring pipeline analytics.</p>
                    </div>

                    <div className={styles.headerActions}>
                        <div className={styles.searchBar}>
                            <Search size={18} className={styles.searchIcon} />
                            <input type="text" placeholder="Search analytics..." />
                        </div>
                        <button
                            className={styles.createBtn}
                            onClick={() => { setEditingJob(null); setIsModalOpen(true); }}
                        >
                            <Plus size={18} />
                            <span>Create Job</span>
                        </button>
                    </div>
                </header>

                {stats && (
                    <section className={styles.statsGrid}>
                        <StatsCard
                            title="Total Candidates"
                            value={stats.total_candidates.value}
                            change={stats.total_candidates.change}
                            trend={stats.total_candidates.trend}
                            icon={Users}
                        />
                        <StatsCard
                            title="Active Jobs"
                            value={stats.active_jobs.value}
                            change={stats.active_jobs.change}
                            trend={stats.active_jobs.trend}
                            icon={Briefcase}
                        />
                        <StatsCard
                            title="Interviews Done"
                            value={stats.interviews_completed.value}
                            change={stats.interviews_completed.change}
                            trend={stats.interviews_completed.trend}
                            icon={FileText}
                        />
                        <StatsCard
                            title="Offer Rate"
                            value={stats.offer_rate.value}
                            change={stats.offer_rate.change}
                            trend={stats.offer_rate.trend}
                            icon={TrendingUp}
                        />
                    </section>
                )}

                <section className={styles.contentSection}>
                    <div className={styles.tableContainer}>
                        { }
                        {activeTab === 'jobs' && (
                            <JobsTable
                                jobs={jobs}
                                loading={loading}
                                onInvite={setSelectedJobForInvite}
                                onDelete={async (id) => {
                                    await apiClient.delete(`/admin/jobs/${id}`);
                                    fetchData();
                                }}
                                onToggleStatus={async (id, s) => {
                                    await apiClient.patch(`/admin/jobs/${id}`, { is_active: !s });
                                    fetchData();
                                }}
                                onEdit={(j) => {
                                    setEditingJob(j);
                                    setIsModalOpen(true);
                                }}
                            />
                        )}

                        {activeTab === 'candidates' && <CandidatesTable />}

                        {activeTab === 'analytics' && <AnalyticsView />}
                    </div>
                </section>
            </main>

            { }
            <CreateJobModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onJobCreated={fetchData}
                jobToEdit={editingJob}
            />

            <InviteCandidateModal
                isOpen={!!selectedJobForInvite}
                onClose={() => setSelectedJobForInvite(null)}
                jobId={selectedJobForInvite?.id}
                jobTitle={selectedJobForInvite?.title}
            />
        </div>
    );
};

export default Dashboard;