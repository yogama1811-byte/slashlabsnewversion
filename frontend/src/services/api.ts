import axios from 'axios';

// Environment variable global string dynamic endpoint tracking logic
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';


/* ======================================================== */
/* 1. DATA MODELS & TYPES DEFINITIONS (MVC MODEL LAYER)     */
/* ======================================================== */

export interface ContactFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
  [key: string]: any; 
}

export interface ProductData {
  id?: string | number;
  name: string;
  description: string;
  price: number;
  imageUrl?: string;
  category?: string;
}

export interface JobData {
  id: string | number;
  title: string;
  department: string;
  location: string;
  description: string;
}

export interface ApplicationData {
  id: string | number;
  jobId: string | number;
  applicantName: string;
  applicantEmail: string;
  resumeUrl: string;
  appliedDate: string;
}

export interface UserData {
  id?: string | number;
  username: string;
  email: string;
  role: 'admin' | 'user';
  status?: string;
}

export interface ServiceItemData {
  id: string | number;
  title: string;
  description: string;
  iconName?: string;
}

export interface AdminUser {
  id: string | number;
  email: string;
  name?: string;
  role: string;
}

export interface LoginResponse {
  token: string;
  user: AdminUser;
}

/* ======================================================== */
/* 2. CORE CENTRAL REUSABLE TOKEN HEADERS LOGIC             */
/* ======================================================== */
const getAuthHeaders = () => {
  const token = localStorage.getItem('adminToken');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

/* ======================================================== */
/* 3. API METHODS OBJECT EXPORTATION                        */
/* ======================================================== */
const api = {
    // Test connection
    testConnection: async (): Promise<any> => {
        try {
            const response = await axios.get(`${API_URL}/test`);
            return response.data;
        } catch (error) {
            console.error('API Error:', error);
            return null;
        }
    },

    // ============ 1. CONTACT FORM ============
    submitContact: async (formData: ContactFormData): Promise<any> => {
        try {
            const response = await axios.post(`${API_URL}/contacts`, formData);
            return response.data;
        } catch (error) {
            console.error('Contact submission error:', error);
            throw error;
        }
    },

    // ============ 2. PRODUCT MANAGEMENT ============
    getProducts: async (): Promise<ProductData[]> => {
        try {
            const response = await axios.get<ProductData[]>(`${API_URL}/products`);
            return response.data;
        } catch (error) {
            console.error('Get products error:', error);
            return [];
        }
    },

    getJobs: async (): Promise<JobData[]> => {
        try {
            const response = await axios.get<JobData[]>(`${API_URL}/jobs/all`);
            return response.data;
        } catch (error) {
            console.error('Get jobs error:', error);
            return [];
        }
    },

    getApplications: async (): Promise<ApplicationData[]> => {
        try {
            const response = await axios.get<ApplicationData[]>(
                `${API_URL}/jobs/applications`, 
                getAuthHeaders()
            );
            return response.data;
        } catch (error) {
            console.error('Get applications error:', error);
            return [];
        }
    },

    getProductById: async (id: string | number): Promise<ProductData> => {
        try {
            const response = await axios.get<ProductData>(`${API_URL}/products/${id}`);
            return response.data;
        } catch (error) {
            console.error('Get product error:', error);
            throw error;
        }
    },

    createProduct: async (productData: Omit<ProductData, 'id'>, token?: string): Promise<ProductData> => {
        try {
            const config = token 
                ? { headers: { Authorization: `Bearer ${token}` } } 
                : getAuthHeaders();

            const response = await axios.post<ProductData>(`${API_URL}/products`, productData, config);
            return response.data;
        } catch (error) {
            console.error('Create product error:', error);
            throw error;
        }
    },

    updateProduct: async (id: string | number, productData: Partial<ProductData>, token?: string): Promise<ProductData> => {
        try {
            const config = token 
                ? { headers: { Authorization: `Bearer ${token}` } } 
                : getAuthHeaders();

            const response = await axios.put<ProductData>(`${API_URL}/products/${id}`, productData, config);
            return response.data;
        } catch (error) {
            console.error('Update product error:', error);
            throw error;
        }
    },

    deleteProduct: async (id: string | number, token?: string): Promise<any> => {
        try {
            const config = token 
                ? { headers: { Authorization: `Bearer ${token}` } } 
                : getAuthHeaders();

            const response = await axios.delete(`${API_URL}/products/${id}`, config);
            return response.data;
        } catch (error) {
            console.error('Delete product error:', error);
            throw error;
        }
    },

    // ============ ADMIN AUTHENTICATION ============
    adminLogin: async (email: string, password: string): Promise<LoginResponse> => {
        try {
            console.log('API: Sending login request for:', email);
            const response = await axios.post<LoginResponse>(`${API_URL}/auth/login`, { email, password });
            console.log('API: Response received:', response.data);
            
            if (response.data.token) {
                localStorage.setItem('adminToken', response.data.token);
                localStorage.setItem('adminUser', JSON.stringify(response.data.user));
            }
            return response.data;
        } catch (error: any) {
            console.error('API: Login error:', error.response?.data || error.message);
            throw error;
        }
    }, 

    adminLogout: (): void => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
    },

    getAdminUser: (): AdminUser | null => {
        const user = localStorage.getItem('adminUser');
        return user ? (JSON.parse(user) as AdminUser) : null;
    },

    getAdminToken: (): string | null => {
        return localStorage.getItem('adminToken');
    },

    // ============ 4. USER MANAGEMENT (CRUD) ============
    getUsers: async (): Promise<UserData[]> => {
        try {
            const response = await axios.get<UserData[]>(`${API_URL}/users`, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Get users error:', error);
            return [];
        }
    },

    getUserById: async (id: string | number): Promise<UserData> => {
        try {
            const response = await axios.get<UserData>(`${API_URL}/users/${id}`, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Get user error:', error);
            throw error;
        }
    },

    createUser: async (userData: Omit<UserData, 'id'>): Promise<UserData> => {
        try {
            const response = await axios.post<UserData>(`${API_URL}/users`, userData, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Create user error:', error);
            throw error;
        }
    },

    updateUser: async (id: string | number, userData: Partial<UserData>): Promise<UserData> => {
        try {
            const response = await axios.put<UserData>(`${API_URL}/users/${id}`, userData, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Update user error:', error);
            throw error;
        }
    },

    deleteUser: async (id: string | number): Promise<any> => {
        try {
            const response = await axios.delete(`${API_URL}/users/${id}`, getAuthHeaders());
            return response.data;
        } catch (error) {
            console.error('Delete user error:', error);
            throw error;
        }
    },

    // ============ 5. SERVICES MANAGEMENT ============
    getServices: async (): Promise<ServiceItemData[]> => {
        try {
            const response = await axios.get<ServiceItemData[]>(`${API_URL}/services`);
            return response.data;
        } catch (error) {
            console.error('Get services error:', error);
            return [];
        }
    },
    
    getServiceById: async (id: string | number): Promise<ServiceItemData> => {
        try {
            const response = await axios.get<ServiceItemData>(`${API_URL}/services/${id}`);
            return response.data;
        } catch (error) {
            console.error('Get service error:', error);
            throw error;
        }
    }
};

export default api;