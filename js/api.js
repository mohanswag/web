// web/js/api.js

const BASE_URL = 'https://blizzardly-lynna-unparking.ngrok-free.dev/api';

class ApiService {

    static async post(endpoint, body) {
        try {
            const response = await fetch(`${BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true'
                },
                body: JSON.stringify(body)
            });

            const data = await response.json();
            return { ok: response.ok, status: response.status, data };
        } catch (error) {
            console.error("API POST Error:", error);
            return { ok: false, data: { error: 'Network Error' } };
        }
    }

    static async get(endpoint) {
        try {
            const response = await fetch(`${BASE_URL}${endpoint}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'ngrok-skip-browser-warning': 'true'
                }
            });

            const data = await response.json();
            return { ok: response.ok, status: response.status, data };
        } catch (error) {
            console.error("API GET Error:", error);
            return { ok: false, data: { error: 'Network Error' } };
        }
    }

    // specific endpoints
    static async login(email, password) {
        return await this.post('/profiles/login/', { email, password });
    }

    static async signup(username, email, password, name) {
        return await this.post('/profiles/', { username, email, password, name });
    }

    static async getProfile(username) {
        return await this.get(`/profiles/${username}/`);
    }

    static async simulateWorkout(username, workout_type, duration_minutes, calories_burned) {
        return await this.post(`/history/${username}/`, {
            workout_type,
            duration_minutes,
            calories_burned
        });
    }

    static async requestPasswordReset(email) {
        return await this.post('/profiles/request_reset/', { email });
    }

    static async verifyPasswordReset(email, otp, new_password) {
        return await this.post('/profiles/verify_reset/', { email, otp, new_password });
    }

    static async getAiTip(prompt) {
        return await this.post('/analyze/', { user_input: prompt });
    }

    static async getVideos(name) {
        return await this.get(`/videos/?name=${name}`);
    }
}

// Global UI Helper
function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast glass-card';
    if (type === 'error') toast.style.borderLeftColor = '#f04e23';

    toast.innerHTML = `
        <i class="${type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Global Hydration Reminder
function startWaterReminder() {
    // Check if already running in this session
    if (sessionStorage.getItem('waterReminderStarted')) return;
    sessionStorage.setItem('waterReminderStarted', 'true');

    // Request permission once
    if (Notification.permission !== "denied") {
        Notification.requestPermission();
    }

    const popNotification = () => {
        showToast("💧 Hydration Check! Time to drink a glass of water.", 'success');

        // Also try native notification if permitted
        if (Notification.permission === "granted") {
            new Notification("FlexAI Hydration Check", {
                body: "It's time to drink a glass of water! Stay hydrated."
            });
        }
    };

    // Pop the very first notification after just 5 seconds so the user knows it works!
    setTimeout(popNotification, 5000);

    // Then pop every 30 minutes (30 * 60 * 1000 ms)
    setInterval(popNotification, 30 * 60 * 1000);
}
