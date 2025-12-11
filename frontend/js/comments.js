// Obtener comentarios de un ticket
async function loadComments(ticketId) {
    const token = sessionStorage.getItem('token');
    
    try {
        const response = await fetch(`${API_URL}/tickets/${ticketId}/comments`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Error al cargar comentarios');
        }
        
        const comments = await response.json();
        displayComments(comments);
    } catch (error) {
        console.error('Error:', error);
        showDetailMessage('Error al cargar los comentarios', 'error');
    }
}

// Mostrar comentarios en la interfaz
function displayComments(comments) {
    const commentsContainer = document.getElementById('comments-list');
    
    if (comments.length === 0) {
        commentsContainer.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #7f8c8d;">
                <p>📝 No hay comentarios aún</p>
                <p style="font-size: 14px;">Sé el primero en comentar</p>
            </div>
        `;
        return;
    }
    
    commentsContainer.innerHTML = comments.map(comment => `
        <div class="comment-item">
            <div class="comment-header">
                <div class="comment-author">
                    <span class="author-avatar">👤</span>
                    <div>
                        <strong>${comment.user_name}</strong>
                        <small>${comment.user_email}</small>
                    </div>
                </div>
                <span class="comment-date">${formatDate(comment.created_at)}</span>
            </div>
            <div class="comment-body">
                ${comment.content}
            </div>
            ${comment.is_internal ? '<span class="internal-badge">🔒 Nota Interna</span>' : ''}
        </div>
    `).join('');
}

// Crear nuevo comentario
async function createComment(ticketId, content, isInternal = false) {
    const token = sessionStorage.getItem('token');
    
    try {
        const response = await fetch(`${API_URL}/tickets/${ticketId}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                content: content,
                is_internal: isInternal
            })
        });
        
        if (!response.ok) {
            throw new Error('Error al crear comentario');
        }
        
        showDetailMessage('Comentario agregado exitosamente', 'success');
        
        // Recargar comentarios
        await loadComments(ticketId);
        
        // Limpiar formulario
        document.getElementById('comment-text').value = '';
        document.getElementById('is-internal-comment').checked = false;
        
    } catch (error) {
        console.error('Error:', error);
        showDetailMessage('Error al agregar el comentario', 'error');
    }
}
// Formatear fecha
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'Hoy ' + date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
        return 'Ayer ' + date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    } else {
        return date.toLocaleDateString('es-ES', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Mostrar mensaje
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `message ${type} show`;
    
    setTimeout(() => {
        messageDiv.classList.remove('show');
    }, 3000);
}