requireAuth();

const user = JSON.parse(sessionStorage.getItem('user') || '{}');
document.getElementById('userName').textContent = user.full_name || user.email || 'Usuario';

// Variable global para el ticket actual (MOVER AL INICIO)
let currentTicketId = null;
let currentFilter = 'all';

async function loadTickets(filter = 'all') {
    currentFilter = filter;
    
    try {
        const endpoint = filter === 'all' 
            ? '/tickets/my-tickets' 
            : `/tickets/my-tickets?status_filter=${filter}`;
            
        const tickets = await fetchAPI(endpoint);
        displayTickets(tickets);
        
    } catch (error) {
        console.error('Error al cargar tickets:', error);
        const container = document.getElementById('ticketsList') || document.getElementById('tickets-list');
        if (container) {
            container.innerHTML = '<p class="loading">Error al cargar los tickets</p>';
        }
    }
}

function displayTickets(tickets) {
    // Intentar ambos IDs por compatibilidad
    const container = document.getElementById('ticketsList') || document.getElementById('tickets-list');
    
    if (!container) {
        console.error('No se encontró el contenedor de tickets');
        return;
    }
    
    if (tickets.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 60px 20px; grid-column: 1/-1;">
                <h3>📭 No hay tickets</h3>
                <p style="color: #7f8c8d; margin: 15px 0;">
                    ${currentFilter === 'all' 
                        ? 'No has creado ningún ticket aún' 
                        : 'No hay tickets con este filtro'}
                </p>
                <button onclick="showCreateModal()" class="btn-primary" style="width: auto;">
                    Crear Primer Ticket
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = tickets.map(ticket => `
        <div class="ticket-card" onclick="openTicketDetail(${ticket.id})" style="cursor: pointer;">
            <div class="ticket-header">
                <span class="ticket-id">#${ticket.id}</span>
                <span class="badge ${ticket.status}">${getStatusText(ticket.status)}</span>
            </div>
            <h3 class="ticket-title">${escapeHtml(ticket.title)}</h3>
            <p style="color: #7f8c8d; font-size: 14px; margin: 10px 0;">
                ${escapeHtml(ticket.description.substring(0, 100))}${ticket.description.length > 100 ? '...' : ''}
            </p>
            <div class="ticket-meta">
                <span class="priority ${ticket.priority}">${getPriorityText(ticket.priority)}</span>
                <span>📁 ${getCategoryText(ticket.category)}</span>
            </div>
            <div style="margin-top: 15px; color: #95a5a6; font-size: 13px;">
                📅 ${formatDate(ticket.created_at)}
            </div>
        </div>
    `).join('');
}

function filterTickets(status) {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Marcar el botón activo
    const activeBtn = document.querySelector(`[onclick*="filterTickets('${status}')"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
    
    loadTickets(status);
}

function showCreateModal() {
    const modal = document.getElementById('createModal') || document.getElementById('createTicketModal');
    if (modal) {
        modal.classList.add('show');
    }
}

function closeCreateModal() {
    const modal = document.getElementById('createModal') || document.getElementById('createTicketModal');
    if (modal) {
        modal.classList.remove('show');
    }
    const form = document.getElementById('createTicketForm');
    if (form) {
        form.reset();
    }
}

// Event listener para crear ticket
const createForm = document.getElementById('createTicketForm');
if (createForm) {
    createForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const ticketData = {
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            category: document.getElementById('category').value,
            priority: document.getElementById('priority').value
        };
        
        try {
            await fetchAPI('/tickets/', {
                method: 'POST',
                body: JSON.stringify(ticketData)
            });
            
            alert('✅ Ticket creado exitosamente');
            closeCreateModal();
            loadTickets(currentFilter);
            
        } catch (error) {
            alert('❌ Error al crear ticket: ' + error.message);
        }
    });
}

// Abrir modal de detalles del ticket
async function openTicketDetail(ticketId) {
    console.log('Abriendo ticket:', ticketId);
    currentTicketId = ticketId;
    const modal = document.getElementById('ticketDetailModal');
    
    if (!modal) {
        console.error('No se encontró el modal de detalles');
        return;
    }
    
    modal.classList.add('show');
    
    // Cargar detalles del ticket
    await loadTicketDetails(ticketId);
    
    // Cargar comentarios
    await loadComments(ticketId);
}

// Cerrar modal de detalles
function closeTicketDetail() {
    const modal = document.getElementById('ticketDetailModal');
    if (modal) {
        modal.classList.remove('show');
    }
    currentTicketId = null;
}

// Cargar detalles del ticket
async function loadTicketDetails(ticketId) {
    try {
        const ticket = await fetchAPI(`/tickets/${ticketId}`);
        
        // Llenar los campos del modal
        document.getElementById('detail-title').textContent = ticket.title;
        document.getElementById('detail-description').textContent = ticket.description;
        
        const statusBadge = document.getElementById('detail-status');
        statusBadge.textContent = getStatusText(ticket.status);
        statusBadge.className = `badge ${ticket.status}`;
        
        const prioritySpan = document.getElementById('detail-priority');
        prioritySpan.textContent = getPriorityText(ticket.priority);
        prioritySpan.className = `priority ${ticket.priority}`;
        
        document.getElementById('detail-category').textContent = getCategoryText(ticket.category);
        document.getElementById('detail-created').textContent = new Date(ticket.created_at).toLocaleString('es-ES');
        document.getElementById('detail-updated').textContent = new Date(ticket.updated_at).toLocaleString('es-ES');
        
    } catch (error) {
        console.error('Error:', error);
        showDetailMessage('Error al cargar los detalles del ticket', 'error');
    }
}

// Enviar comentario
async function submitComment() {
    const commentText = document.getElementById('comment-text').value.trim();
    const isInternal = document.getElementById('is-internal-comment').checked;
    
    if (!commentText) {
        showDetailMessage('Por favor escribe un comentario', 'error');
        return;
    }
    
    await createComment(currentTicketId, commentText, isInternal);
}

// Mostrar mensaje en el modal de detalles
function showDetailMessage(text, type) {
    const messageDiv = document.getElementById('detail-message');
    if (messageDiv) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type} show`;
        
        setTimeout(() => {
            messageDiv.classList.remove('show');
        }, 3000);
    }
}

// Funciones auxiliares
function getStatusText(status) {
    const texts = {
        'open': 'Abierto',
        'in_progress': 'En Progreso',
        'closed': 'Cerrado'
    };
    return texts[status] || status;
}

function getPriorityText(priority) {
    const texts = {
        'low': '🟢 Baja',
        'medium': '🟡 Media',
        'high': '🟠 Alta',
        'critical': '🔴 Crítica'
    };
    return texts[priority] || priority;
}

function getCategoryText(category) {
    const texts = {
        'technical': 'Técnico',
        'academic': 'Académico',
        'administrative': 'Administrativo',
        'other': 'Otro'
    };
    return texts[category] || category;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Cerrar modales al hacer clic fuera
window.onclick = function(event) {
    const createModal = document.getElementById('createTicketModal');
    const detailModal = document.getElementById('ticketDetailModal');
    
    if (createModal && event.target == createModal) {
        closeCreateModal();
    }
    if (detailModal && event.target == detailModal) {
        closeTicketDetail();
    }
}

// Cargar tickets al inicio
loadTickets();