import { useState, useEffect } from 'react';
import { adminService } from '../services/adminService';

export const useDashboardData = () => {
    const [jobs, setJobs] = useState([]);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const refreshData = async () => {
        setLoading(true);
        try {
            const [jobsData, candidatesData] = await Promise.all([
                adminService.getJobs(),
                adminService.getCandidates()
            ]);
            setJobs(jobsData);
            setCandidates(candidatesData);
        } catch (err) {
            setError("Failed to fetch dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshData();
    }, []);

    return { jobs, candidates, loading, error, refreshData };
};