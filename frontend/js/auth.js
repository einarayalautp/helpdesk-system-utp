if (isAuthenticated()) {
    window.location.href = 'dashboard.html';
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const messageDiv = document.getElementById('message');
    
    messageDiv.className = 'message';
    messageDiv.textContent = '';
    
    try {
        const formData = new URLSearchParams();
        formData.append('username', email);
        formData.append('password', password);
        
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.detail || 'Error al iniciar sesión');
        }
        
        saveToken(data.access_token);
        
        const userInfo = await fetchAPI('/users/me');
        sessionStorage.setItem('user', JSON.stringify(userInfo));
        
        messageDiv.className = 'message success show';
        messageDiv.textContent = '¡Login exitoso! Redirigiendo...';
        
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
        
    } catch (error) {
        messageDiv.className = 'message error show';
        messageDiv.textContent = error.message;
    }
});

function showRegister() {
    alert('Función de registro en desarrollo.\n\nUsa las credenciales de prueba:\nEmail: admin@helpdesk.com\nPassword: Admin123!');
}
