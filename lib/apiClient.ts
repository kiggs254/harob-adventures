// API Client for PHP Backend
// Replaces Supabase client

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api.php';

// Get stored token from localStorage
function getToken(): string | null {
    return localStorage.getItem('auth_token');
}

// Store token in localStorage
function setToken(token: string | null): void {
    if (token) {
        localStorage.setItem('auth_token', token);
    } else {
        localStorage.removeItem('auth_token');
    }
}

// Make API request
async function apiRequest(
    action: string,
    method: string = 'GET',
    data?: any,
    requiresAuth: boolean = false
): Promise<any> {
    const url = `${API_BASE_URL}?action=${action}`;
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };

    if (requiresAuth) {
        const token = getToken();
        if (!token) {
            throw new Error('Authentication required');
        }
        headers['Authorization'] = `Bearer ${token}`;
    }

    const options: RequestInit = {
        method,
        headers,
    };

    if (data && method !== 'GET') {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || 'API request failed');
    }

    return result;
}

// Authentication
export const auth = {
    async login(usernameOrEmail: string, password: string): Promise<{ token: string }> {
        // Send both username and email fields so backend can handle either
        const result = await apiRequest('login', 'POST', { 
            username: usernameOrEmail,
            email: usernameOrEmail,
            password 
        });
        if (result.success && result.token) {
            setToken(result.token);
            return { token: result.token };
        }
        throw new Error(result.error || 'Login failed');
    },

    async logout(): Promise<void> {
        setToken(null);
    },

    getToken(): string | null {
        return getToken();
    },

    isAuthenticated(): boolean {
        return getToken() !== null;
    }
};

// Data fetching
export const data = {
    async getAllData(): Promise<any> {
        return await apiRequest('get_all_data');
    },

    async getAdminData(): Promise<any> {
        return await apiRequest('get_admin_data', 'GET', undefined, true);
    }
};

// CRUD operations
export const crud = {
    async create(table: string, item: any): Promise<{ id: string }> {
        return await apiRequest('crud', 'POST', {
            table,
            op: 'create',
            data: item
        }, true);
    },

    async update(table: string, id: string, item: any): Promise<{ success: boolean }> {
        return await apiRequest('crud', 'POST', {
            table,
            op: 'update',
            id,
            data: { ...item, id }
        }, true);
    },

    async delete(table: string, id: string): Promise<{ success: boolean }> {
        return await apiRequest('crud', 'POST', {
            table,
            op: 'delete',
            id
        }, true);
    }
};

// Bookings
export const bookings = {
    async create(booking: any): Promise<{ success: boolean; id: string }> {
        return await apiRequest('create_booking', 'POST', booking);
    },

    async updateStatus(id: string, status: string): Promise<{ success: boolean }> {
        return await apiRequest('crud', 'POST', {
            table: 'bookings',
            op: 'update',
            id,
            data: { id, status }
        }, true);
    }
};

// Subscribers
export const subscribers = {
    async add(email: string): Promise<{ success: boolean }> {
        return await apiRequest('add_subscriber', 'POST', { email });
    }
};

// Generated Plans
export const plans = {
    async save(email: string, request: any, response: any): Promise<{ success: boolean }> {
        return await apiRequest('save_plan', 'POST', { email, request, response });
    },

    async checkUsage(email: string): Promise<{ allowed: boolean }> {
        return await apiRequest(`check_ai_usage?email=${encodeURIComponent(email)}`);
    }
};

// Settings
export const settings = {
    async update(newSettings: any): Promise<{ success: boolean }> {
        return await apiRequest('update_settings', 'POST', newSettings, true);
    },

    async changePassword(password: string): Promise<{ success: boolean }> {
        return await apiRequest('change_password', 'POST', { password }, true);
    },

    async sendTestEmail(email: string): Promise<{ success: boolean }> {
        return await apiRequest('send_test_email', 'POST', { email }, true);
    }
};

// File upload
export async function uploadFile(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const token = getToken();
    const headers: HeadersInit = {};
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}?action=upload_file`, {
        method: 'POST',
        headers,
        body: formData
    });

    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
    }

    return result.url;
}

export default {
    auth,
    data,
    crud,
    bookings,
    subscribers,
    plans,
    settings,
    uploadFile
};

