const API_URL = 'http://localhost:8000/api/v1';

function getToken() {
    return sessionStorage.getItem('token');
}

function saveToken(token) {
    sessionStorage.setItem('token', token);
}

function removeToken() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
}

async function fetchAPI(endpoint, options = {}) {
    const token = getToken();
    
    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        }
    };
    
    if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, config);
        
        if (response.status === 401) {
            removeToken();
            window.location.href = 'index.html';
            return null;
        }
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.detail || 'Error en la petición');
        }
        
        return data;
        
    } catch (error) {
        console.error('Error en fetchAPI:', error);
        throw error;
    }
}

function isAuthenticated() {
    return getToken() !== null;
}

function requireAuth() {
    if (!isAuthenticated()) {
        window.location.href = 'index.html';
    }
}

function logout() {
    removeToken();
    window.location.href = 'index.html';
}
