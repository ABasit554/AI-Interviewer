import apiClient from './apiClient';

export const interviewService = {
    startInterview: async (jobId, name) => {
         
        const response = await apiClient.post('/interview/start', {
            job_id: jobId,
            candidate_name: name
        });
        return response.data;
    },

    sendChat: async (threadId, message) => {
         
        const response = await apiClient.post('/interview/chat', {
            thread_id: threadId,
            message: message
        });
        return response.data;
    }
};