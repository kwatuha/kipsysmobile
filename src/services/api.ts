import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, STORAGE_KEYS } from '../config/api';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.client.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid, clear storage
          await AsyncStorage.multiRemove([
            STORAGE_KEYS.AUTH_TOKEN,
            STORAGE_KEYS.USER_DATA,
          ]);
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth methods
  async login(username: string, password: string) {
    const response = await this.client.post('/api/auth/login', {
      username,
      password,
    });

    if (response.data.token) {
      await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.data.token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data.user));
    }

    return response.data;
  }

  async logout() {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.AUTH_TOKEN,
      STORAGE_KEYS.USER_DATA,
    ]);
  }

  async getAuthToken(): Promise<string | null> {
    return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  }

  async getUserData(): Promise<any> {
    const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
    return userData ? JSON.parse(userData) : null;
  }

  // Inpatient methods
  async getAdmissions(params?: {
    status?: string;
    wardId?: string;
    page?: number;
    limit?: number;
  }) {
    const response = await this.client.get('/api/inpatient/admissions', { params });
    return response.data;
  }

  async getAdmission(id: string) {
    const response = await this.client.get(`/api/inpatient/admissions/${id}`);
    return response.data;
  }

  async getWards(params?: { wardType?: string; page?: number; limit?: number }) {
    const response = await this.client.get('/api/inpatient/wards', { params });
    return response.data;
  }

  async getBeds(params?: { wardId?: string; status?: string }) {
    const response = await this.client.get('/api/inpatient/beds', { params });
    return response.data;
  }

  async recordVitals(admissionId: string, vitalsData: any) {
    const response = await this.client.post(
      `/api/inpatient/admissions/${admissionId}/vitals`,
      vitalsData
    );
    return response.data;
  }

  async createNursingCare(admissionId: string, careData: any) {
    const response = await this.client.post(
      `/api/inpatient/admissions/${admissionId}/nursing-care`,
      careData
    );
    return response.data;
  }

  // Asset methods
  async getAssets(params?: {
    status?: string;
    category?: string;
    search?: string;
  }) {
    const response = await this.client.get('/api/assets', { params });
    return response.data;
  }

  async getAsset(id: string) {
    const response = await this.client.get(`/api/assets/${id}`);
    return response.data;
  }

  async getCriticalAssets() {
    const response = await this.client.get('/api/assets/critical/list');
    return response.data;
  }

  async verifyAsset(assetId: string, verificationData: any) {
    const user = await this.getUserData();
    const verifiedBy = user?.id ?? user?.userId;
    if (!verifiedBy) {
      throw new Error('User ID required for verification');
    }
    const response = await this.client.post(
      '/api/assets/critical/bulk-verify',
      {
        verifications: [
          {
            assetId: Number(assetId),
            isPresent: verificationData?.verified !== false,
            notes: verificationData?.notes ?? null,
            issues: verificationData?.issues ?? null,
            location: verificationData?.location ?? null,
            condition: verificationData?.condition ?? 'good',
          },
        ],
        verifiedBy: Number(verifiedBy),
      }
    );
    return response.data;
  }

  async getVerificationHistory(params?: {
    assetId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const response = await this.client.get('/api/assets/critical/verification-history', {
      params,
    });
    return response.data;
  }

  async createDailyLog(logData: any) {
    const response = await this.client.post('/api/assets/critical/daily-log', logData);
    return response.data;
  }
}

export default new ApiService();
