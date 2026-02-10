import React, { useState, useEffect } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { Target, Activity, Award, TrendingUp } from 'lucide-react';
import apiClient from '../services/apiClient';
import styles from './AnalyticsView.module.css';

const AnalyticsView = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await apiClient.get('/admin/analytics/overview');
                setData(res.data);
            } catch (err) {
                console.error("Analytics fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    if (loading) {
        return (
            <div className={styles.loader}>
                <Activity className={styles.spinnerIcon} size={32} />
                <span>Generating prestigious insights...</span>
            </div>
        );
    }

    if (!data) return <div className={styles.loader}>No analytics data available.</div>;

    const funnelData = Object.entries(data.funnel).map(([name, value]) => ({
        name,
        value
    }));

    return (
        <div className={styles.container}>
            <div className={styles.topRow}>
                <div className={styles.chartCard}>
                    <div className={styles.cardHeader}>
                        <Target size={20} className={styles.headerIconBlue} />
                        <h3>Hiring Pipeline Funnel</h3>
                    </div>
                    <div className={styles.chartWrapper}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={funnelData} layout="vertical" margin={{ left: 20, right: 30 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                <XAxis type="number" hide />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    stroke="#94a3b8"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid #334155',
                                        borderRadius: '8px',
                                        color: '#f8fafc'
                                    }}
                                />
                                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={30} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className={styles.scoreCard}>
                    <div className={styles.iconCircle}>
                        <Award size={32} color="#f59e0b" />
                    </div>
                    <span className={styles.scoreValue}>{data.average_score}%</span>
                    <span className={styles.scoreLabel}>Average AI Match Score</span>
                    <div className={styles.scoreTrend}>
                        <TrendingUp size={14} />
                        <span>Based on all processed candidates</span>
                    </div>
                </div>
            </div>

            <div className={styles.bottomRow}>
                <div className={styles.chartCardFull}>
                    <div className={styles.cardHeader}>
                        <Activity size={20} className={styles.headerIconGreen} />
                        <h3>Monthly Recruitment Velocity</h3>
                    </div>
                    <div className={styles.chartWrapper}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.trends}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid #334155',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#3b82f6"
                                    strokeWidth={3}
                                    fillOpacity={1}
                                    fill="url(#colorCount)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsView;