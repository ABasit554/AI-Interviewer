import apiClient from './apiClient';

export const adminService = {
    async getJobs() {
        const response = await apiClient.get('/admin/jobs');
        return response.data;
    },

    async createJob(jobData) {
        const response = await apiClient.post('/admin/jobs', jobData);
        return response.data;
    },

    async getCandidates() {
        const response = await apiClient.get('/admin/candidates');
        return response.data;
    },

    async generateInvite(jobId, candidateName) {
        const response = await apiClient.post('/admin/invites', { job_id: jobId, name: candidateName });
        return response.data;  
    }
};