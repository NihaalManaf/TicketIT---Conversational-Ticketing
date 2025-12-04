const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

class ApiClient {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const token = localStorage.getItem('access_token');

        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                // Create error with detail message
                const error = new Error(data.detail || data.message || 'An error occurred');
                error.detail = data.detail || data.message;
                error.status = response.status;
                throw error;
            }

            return data;
        } catch (error) {
            // If it's already our error, re-throw it
            if (error.detail || error.message) {
                throw error;
            }
            // Otherwise, wrap it
            throw new Error(error.message || 'An error occurred');
        }
    }

    // Auth endpoints
    async register(email, password, companyName) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({
                email,
                password,
                company_name: companyName,
            }),
        });
    }

    async login(email, password) {
        const response = await this.request('/auth/login/json', {
            method: 'POST',
            body: JSON.stringify({
                email,
                password,
            }),
        });

        // Store token
        if (response.access_token) {
            localStorage.setItem('access_token', response.access_token);
        }

        return response;
    }

    async getCurrentUser() {
        return this.request('/auth/me');
    }

    logout() {
        localStorage.removeItem('access_token');
    }

    isAuthenticated() {
        return !!localStorage.getItem('access_token');
    }

    // Event endpoints
    async createEvent(eventData) {
        return this.request('/events', {
            method: 'POST',
            body: JSON.stringify(eventData),
        });
    }

    async getMyEvent() {
        return this.request('/events');
    }

    async getEvent(eventId) {
        return this.request(`/events/${eventId}`);
    }

    async updateEvent(eventId, eventData) {
        return this.request(`/events/${eventId}`, {
            method: 'PUT',
            body: JSON.stringify(eventData),
        });
    }

    async deleteEvent(eventId) {
        return this.request(`/events/${eventId}`, {
            method: 'DELETE',
        });
    }

    // Pricing endpoints
    async getPricingConfig(eventId) {
        return this.request(`/events/${eventId}/pricing`);
    }

    async updatePricingConfig(eventId, pricingConfig) {
        return this.request(`/events/${eventId}/pricing`, {
            method: 'PUT',
            body: JSON.stringify(pricingConfig),
        });
    }

    // Telegram endpoints
    async configureTelegramBot(botToken) {
        return this.request('/telegram/configure', {
            method: 'POST',
            body: JSON.stringify({ bot_token: botToken }),
        });
    }

    async getTelegramBotInfo() {
        return this.request('/telegram/info');
    }

    async getWebhookUrl() {
        return this.request('/telegram/webhook-url');
    }

    async setupWebhook() {
        return this.request('/telegram/setup-webhook', {
            method: 'POST',
        });
    }
}

export const apiClient = new ApiClient();

