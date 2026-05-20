// Lista completa de nomes
const NAMES_LIST = [
    "manuela", "sabina", "timoteo", "estela", "victor", "veronica", "telma", "camilo",
    "beatriz", "fabricio", "casemiro", "judite", "edite", "teodoro", "nicolau", "marcio",
    "fatima", "rui", "emiliana", "ernesto", "liana", "ricardo", "joão", "eustáquio",
    "anselmo", "flavio", "agostin", "fernanda", "daniel", "vitor", "barabara", "javier",
    "dionisio", "benedito", "fabiana", "gabriel", "valter", "catarina", "hugo", "rosa",
    "maria", "mariana", "josefa", "mauricio", "raquel", "afonso", "juliana", "armando",
    "felipe", "andreia"
];

const TICKET_PRICE = 10;

// Dados
let tickets = [];
let selectedTickets = [];
let participants = [];
let cestaImage = null;

// Inicialização
function init() {
    loadData();
    renderNames();
    updateStats();
    renderSelected();
    renderParticipants();
    updateSelectedTotal();
    setupImageUpload();
}

// Carregar dados do localStorage
function loadData() {
    const savedTickets = localStorage.getItem('rifa_nomes');
    if (savedTickets) {
        tickets = JSON.parse(savedTickets);
    } else {
        tickets = NAMES_LIST.map((name, index) => ({
            id: index,
            name: name,
            status: 'available',
            buyer: null
        }));
        saveTickets();
    }
    
    const savedParticipants = localStorage.getItem('rifa_nomes_participants');
    if (savedParticipants) {
        participants = JSON.parse(savedParticipants);
    }
    
    const savedImage = localStorage.getItem('rifa_cesta_image');
    if (savedImage) {
        cestaImage = savedImage;
        displayImage();
    }
}

// Salvar tickets
function saveTickets() {
    localStorage.setItem('rifa_nomes', JSON.stringify(tickets));
}

// Salvar participantes
function saveParticipants() {
    localStorage.setItem('rifa_nomes_participants', JSON.stringify(participants));
}

// Salvar imagem
function saveImage(imageData) {
    localStorage.setItem('rifa_cesta_image', imageData);
    cestaImage = imageData;
}

// Renderizar nomes
function renderNames() {
    const grid = document.getElementById('namesGrid');
    if (!grid) return;
    
    grid.innerHTML = tickets.map(ticket => `
        <div class="name-item ${ticket.status} ${selectedTickets.includes(ticket.id) ? 'selected' : ''}"
             onclick="${ticket.status === 'available' ? `toggleName(${ticket.id})` : ''}">
            ${capitalizeName(ticket.name)}
        </div>
    `).join('');
}

// Capitalizar nome
function capitalizeName(name) {
    return name.charAt(0).toUpperCase() + name.slice(1);
}

// Alternar seleção de nome
function toggleName(id) {
    const ticket = tickets.find(t => t.id === id);
    if (ticket.status !== 'available') return;
    
    const index = selectedTickets.indexOf(id);
    if (index === -1) {
        selectedTickets.push(id);
        showToast(`💕 ${capitalizeName(ticket.name)} adicionado! 💕`);
    } else {
        selectedTickets.splice(index, 1);
        showToast(`💔 ${capitalizeName(ticket.name)} removido 💔`);
    }
    
    renderNames();
    renderSelected();
    updateSelectedTotal();
}

// Renderizar nomes selecionados
function renderSelected() {
    const container = document.getElementById('selectedNames');
    if (!container) return;
    
    if (selectedTickets.length === 0) {
        container.innerHTML = '<span class="placeholder">💝 Nenhum nome selecionado 💝</span>';
        return;
    }
    
    container.innerHTML = selectedTickets.map(id => {
        const ticket = tickets.find(t => t.id === id);
        return `<div class="selected-name-tag">
            💖 ${capitalizeName(ticket.name)} 💖
            <span onclick="removeSelected(${id})">✕</span>
        </div>`;
    }).join('');
}

// Remover nome selecionado
function removeSelected(id) {
    selectedTickets = selectedTickets.filter(i => i !== id);
    renderNames();
    renderSelected();
    updateSelectedTotal();
    showToast(`Nome removido da seleção`);
}

// Atualizar total selecionado
function updateSelectedTotal() {
    const total = selectedTickets.length * TICKET_PRICE;
    const totalElement = document.querySelector('.total-value strong');
    if (totalElement) {
        totalElement.textContent = `R$ ${total.toFixed(2)}`;
    }
}

// Atualizar estatísticas
function updateStats() {
    const available = tickets.filter(t => t.status === 'available').length;
    const sold = tickets.filter(t => t.status === 'sold').length;
    const totalRaised = sold * TICKET_PRICE;
    
    const totalNamesEl = document.getElementById('totalNames');
    const availableNamesEl = document.getElementById('availableNames');
    const soldNamesEl = document.getElementById('soldNames');
    const totalRaisedEl = document.getElementById('totalRaised');
    
    if (totalNamesEl) totalNamesEl.textContent = NAMES_LIST.length;
    if (availableNamesEl) availableNamesEl.textContent = available;
    if (soldNamesEl) soldNamesEl.textContent = sold;
    if (totalRaisedEl) totalRaisedEl.textContent = `R$ ${totalRaised.toFixed(2)}`;
}

// Renderizar participantes
function renderParticipants() {
    const container = document.getElementById('participantsList');
    if (!container) return;
    
    if (participants.length === 0) {
        container.innerHTML = '<p class="empty-message">💝 Ainda não há participantes 💝</p>';
        return;
    }
    
    container.innerHTML = participants.map(p => `
        <div class="participant-item">
            <div class="participant-name">💕 ${p.name} 💕</div>
            <div class="participant-names">🎫 ${p.names.join(', ')}</div>
        </div>
    `).join('');
}

// Prosseguir para pagamento
function proceedToPayment() {
    if (selectedTickets.length === 0) {
        showToast('💝 Selecione pelo menos um nome para continuar! 💝');
        return;
    }
    
    const selectedNamesList = selectedTickets.map(id => {
        const ticket = tickets.find(t => t.id === id);
        return capitalizeName(ticket.name);
    });
    
    const total = selectedTickets.length * TICKET_PRICE;
    document.getElementById('modalNames').innerHTML = selectedNamesList.join(', ');
    document.getElementById('modalTotal').innerHTML = `R$ ${total.toFixed(2)}`;
    document.getElementById('modal').style.display = 'flex';
}

// Confirmar compra
function confirmPurchase() {
    const name = prompt('💝 Digite seu nome completo 💝');
    if (!name) {
        showToast('Nome é obrigatório para participar!');
        return;
    }
    
    const selectedNamesList = selectedTickets.map(id => {
        const ticket = tickets.find(t => t.id === id);
        return capitalizeName(ticket.name);
    });
    
    // Marcar nomes como vendidos
    selectedTickets.forEach(id => {
        const ticket = tickets.find(t => t.id === id);
        if (ticket) {
            ticket.status = 'sold';
            ticket.buyer = name;
        }
    });
    
    // Adicionar participante
    participants.push({
        names: selectedNamesList,
        name: name,
        date: new Date().toISOString()
    });
    
    saveTickets();
    saveParticipants();
    
    // Limpar seleção
    selectedTickets = [];
    
    // Atualizar UI
    renderNames();
    updateStats();
    renderSelected();
    renderParticipants();
    updateSelectedTotal();
    
    closeModal();
    
    // Enviar mensagem para WhatsApp
    sendPurchaseConfirmation(name, selectedNamesList);
    
    showToast(`💖 Compra confirmada! ${selectedNamesList.length} nome(s) reservado(s)! 💖`);
}

// Enviar confirmação de compra para WhatsApp
function sendPurchaseConfirmation(name, selectedNamesList) {
    const total = selectedNamesList.length * TICKET_PRICE;
    const message = `💖 *COMPRA DE RIFA CONFIRMADA* 💖%0A%0A` +
        `*Nome:* ${name}%0A` +
        `*Nomes escolhidos:* ${selectedNamesList.join(', ')}%0A` +
        `*Valor:* R$ ${total.toFixed(2)}%0A` +
        `*Chave PIX:* 152.270.297-09%0A%0A` +
        `✅ *Já realizei o pagamento!* ✅%0A%0A` +
        `Aguardando confirmação. 💝`;
    
    const whatsappUrl = `https://wa.me/55${getPhoneNumber()}?text=${message}`;
    window.open(whatsappUrl, '_blank');
}

// Enviar comprovante via WhatsApp
function sendToWhatsApp() {
    const message = `💖 *COMPROVANTE DE PAGAMENTO* 💖%0A%0A` +
        `*RIFA CESTA DIA DOS NAMORADOS*%0A%0A` +
        `Olá! Segue meu comprovante de pagamento.%0A%0A` +
        `*Meu nome:* %0A` +
        `*Nomes escolhidos:* %0A` +
        `*Chave PIX utilizada:* 152.270.297-09%0A%0A` +
        `✨ Aguardando confirmação. Obrigado! ✨`;
    
    const whatsappUrl = `https://wa.me/55${getPhoneNumber()}?text=${message}`;
    window.open(whatsappUrl, '_blank');
    showToast('📱 Envie o comprovante de pagamento');
}

// Copiar chave PIX
function copyPix() {
    const pixKey = '152.270.297-09';
    navigator.clipboard.writeText(pixKey).then(() => {
        showToast('💝 Chave PIX copiada! 💝');
    });
}

// Configurar upload de imagem
function setupImageUpload() {
    const uploadArea = document.getElementById('imageUploadArea');
    const imageInput = document.getElementById('imageUpload');
    const editBtn = document.getElementById('editImageBtn');
    
    if (!uploadArea) return;
    
    uploadArea.addEventListener('click', (e) => {
        if (e.target === editBtn) return;
        imageInput.click();
    });
    
    imageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                saveImage(event.target.result);
                displayImage();
                showToast('📸 Imagem da cesta atualizada!');
            };
            reader.readAsDataURL(file);
        }
    });
    
    if (editBtn) {
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            imageInput.click();
        });
    }
}

// Exibir imagem
function displayImage() {
    const img = document.getElementById('cestaImage');
    const placeholder = document.getElementById('uploadPlaceholder');
    const editBtn = document.getElementById('editImageBtn');
    
    if (cestaImage) {
        img.src = cestaImage;
        img.style.display = 'block';
        placeholder.style.display = 'none';
        if (editBtn) editBtn.style.display = 'inline-block';
    } else {
        img.style.display = 'none';
        placeholder.style.display = 'block';
        if (editBtn) editBtn.style.display = 'none';
    }
}

// Obter número de telefone (substitua pelo número real)
function getPhoneNumber() {
    return '11999999999'; // Coloque o número do WhatsApp aqui
}

// Mostrar toast
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Fechar modal
function closeModal() {
    document.getElementById('modal').style.display = 'none';
}

// Inicializar
document.addEventListener('DOMContentLoaded', init);