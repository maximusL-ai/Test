document.addEventListener('DOMContentLoaded', () => {
    const newsContainer = document.getElementById('news-container');
    
    function createNewsCard(news) {
        const card = document.createElement('div');
        card.className = 'news-card';
        
        let itemsHTML = '';
        if (news.items && news.items.length > 0) {
            itemsHTML = `
                <button class="news-expand-btn">
                    <span>▶</span> Show what's new
                </button>
                <ul class="news-items-list">
                    ${news.items.map(item => `<li>${item}</li>`).join('')}
                </ul>
            `;
        }
        
        card.innerHTML = `
            <div class="news-image" style="background-image: url('${news.image}');"></div>
            <div class="news-content">
                <h3 class="news-title">${news.name}</h3>
                <p class="news-date">${news.date}</p>
                <p class="news-description">${news.description}</p>
                ${itemsHTML}
            </div>
        `;

        const expandBtn = card.querySelector('.news-expand-btn');
        if (expandBtn) {
            expandBtn.addEventListener('click', function() {
                const list = this.nextElementSibling;
                if (list.classList.contains('open')) {
                    list.classList.remove('open');
                    this.innerHTML = '<span>▶</span> Show what\'s new';
                } else {
                    list.classList.add('open');
                    this.innerHTML = '<span>▼</span> Hide what\'s new';
                }
            });
        }
        
        return card;
    }

    async function loadNews() {
        try {
            const response = await fetch('http://localhost:8000/api/news');
            const newsList = await response.json();
            
            newsContainer.innerHTML = '';
            newsList.forEach(news => {
                newsContainer.appendChild(createNewsCard(news));
            });
        } catch (error) {
            console.error('Ошибка загрузки новостей:', error);
            newsContainer.innerHTML = '<p class="error-text">Failed to load news.</p>';
        }
    }

    loadNews();
});