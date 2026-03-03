import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export interface StartInterviewResponse {
    status: string;
    data: {
        interviewId: string;
        questions: string[];
    };
}

export const startInterview = async (role: string, difficulty: string): Promise<StartInterviewResponse> => {
    const response = await apiClient.post<StartInterviewResponse>('/interview/start', {
        role,
        difficulty,
    });
    return response.data;
};

export const submitAnswer = async (interviewId: string, questionIndex: number, answerText: string) => {
    const response = await apiClient.post(`/interview/${interviewId}/answer`, {
        questionIndex,
        answerText,
    });
    return response.data;
};

export const finishInterview = async (interviewId: string) => {
    const response = await apiClient.post(`/interview/${interviewId}/finish`);
    return response.data;
};

export const getInterviewResult = async (interviewId: string) => {
    const response = await apiClient.get(`/interview/${interviewId}`);
    return response.data;
};

export const transcribeAudioData = async (audioBlob: Blob) => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');

    const response = await apiClient.post('/interview/transcribe', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export default apiClient;
