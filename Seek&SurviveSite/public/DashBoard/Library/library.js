document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('items-container');
    const tabs = document.querySelectorAll('.tab-btn');
    
    const modal = document.getElementById('item-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const modalImage = document.querySelector('.item-modal-image');
    const modalName = document.querySelector('.item-modal-name');
    const modalRarity = document.querySelector('.item-modal-rarity');
    const modalDescription = document.querySelector('.item-modal-description');
    const modalValue = document.querySelector('.item-modal-value span');

    let allItems = {};

    function openModal(item) {
        modalImage.style.backgroundImage = `url('${item.image}')`;
        modalName.textContent = item.name;
        modalRarity.textContent = item.rarity;
        modalRarity.className = `item-modal-rarity ${item.rarity.toLowerCase()}`;
        modalDescription.textContent = item.description;
        modalValue.textContent = item.trading_value;
        modal.classList.remove('modal-hidden');
    }
    
    function closeModal() {
        modal.classList.add('modal-hidden');
    }

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    function createItemCard(item) {
        const card = document.createElement('div');
        card.className = 'item-card';
        
        card.innerHTML = `
            <div class="item-image" style="background-image: url('${item.image}');"></div>
            <div class="item-info">
                <h3 class="item-name">${item.name}</h3>
                <div class="item-meta">
                    <span class="item-rarity ${item.rarity.toLowerCase()}">${item.rarity}</span>
                    <span class="item-value">💰 ${item.trading_value}</span>
                </div>
            </div>
        `;
        
        card.addEventListener('click', () => {
            openModal(item);
        });
        
        return card;
    }

    function renderCategory(category) {
        container.innerHTML = '';
        const items = allItems[category] || [];
        items.forEach(item => {
            container.appendChild(createItemCard(item));
        });
    }

    async function loadItems() {
        try {
            const response = await fetch('http://localhost:8000/api/items');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            allItems = await response.json();
            renderCategory('knives');
        } catch (error) {
            console.error('Ошибка загрузки предметов:', error);
            container.innerHTML = `<p class="error-text">Failed to load items.</p>`;
        }
    }

    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            renderCategory(this.dataset.category);
        });
    });

    loadItems();
});