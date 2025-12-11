requireAuth();

const user = JSON.parse(sessionStorage.getItem('user') || '{}');
document.getElementById('userName').textContent = user.full_name || user.email || 'Usuario';

async function loadDashboard() {
    try {
        const tickets = await fetchAPI('/tickets/my-tickets');
        
        const stats = {
            total: tickets.length,
            open: tickets.filter(t => t.status === 'open').length,
            in_progress: tickets.filter(t => t.status === 'in_progress').length,
            closed: tickets.filter(t => t.status === 'closed').length
        };
        
        document.getElementById('totalTickets').textContent = stats.total;
        document.getElementById('openTickets').textContent = stats.open;
        document.getElementById('progressTickets').textContent = stats.in_progress;
        document.getElementById('closedTickets').textContent = stats.closed;
        
        const recentTickets = tickets.slice(0, 5);
        displayRecentTickets(recentTickets);
        
    } catch (error) {
        console.error('Error al cargar dashboard:', error);
        document.getElementById('recentTicketsList').innerHTML = 
            '<p class="loading">Error al cargar los tickets</p>';
    }
}

function displayRecentTickets(tickets) {
    const container = document.getElementById('recentTicketsList');
    
    if (tickets.length === 0) {
        container.innerHTML = '<p class="loading">No tienes tickets creados</p>';
        return;
    }
    
    container.innerHTML = tickets.map(ticket => `
        <div class="ticket-card" onclick="window.location.href='tickets.html'">
            <div class="ticket-header">
                <span class="ticket-id">#${ticket.id}</span>
                <span class="badge ${ticket.status}">${getStatusText(ticket.status)}</span>
            </div>
            <h3 class="ticket-title">${escapeHtml(ticket.title)}</h3>
            <div class="ticket-meta">
                <span class="priority ${ticket.priority}">${getPriorityText(ticket.priority)}</span>
                <span>${formatDate(ticket.created_at)}</span>
            </div>
        </div>
    `).join('');
}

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

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

loadDashboard();
