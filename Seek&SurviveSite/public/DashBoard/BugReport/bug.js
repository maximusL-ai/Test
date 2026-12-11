// API базовый URL - измени если нужно
const API_BASE_URL = 'http://localhost:8000';

document.addEventListener('DOMContentLoaded', () => {
    // Элементы
    const modal = document.getElementById('write-report-modal');
    const writeBtn = document.getElementById('write-report-btn');
    const closeBtn = document.getElementById('modal-close-btn');
    const submitBtn = document.getElementById('submit-report-btn');
    const titleInput = document.getElementById('bug-title-input');
    const descriptionInput = document.getElementById('bug-description-input');
    const list = document.getElementById('bug-list');
    const fileInput = document.getElementById('bug-file-input');

    console.log('Bug report page loaded');
    console.log('API URL:', API_BASE_URL);

    // Открыть модалку
    if (writeBtn) {
        writeBtn.addEventListener('click', () => {
            console.log('Opening modal');
            modal.classList.remove('modal-hidden');
            titleInput.value = '';
            descriptionInput.value = '';
            if (fileInput) fileInput.value = '';
            setTimeout(() => titleInput.focus(), 100);
        });
    }

    // Закрыть модалку
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            console.log('Closing modal');
            modal.classList.add('modal-hidden');
        });
    }
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('modal-hidden');
            }
        });
    }

    // Отправка репорта
    if (submitBtn) {
        submitBtn.addEventListener('click', async () => {
            console.log('Submit button clicked');
            
            const title = titleInput.value.trim();
            const description = descriptionInput.value.trim();

            console.log('Form values:', { title, description });

            // Проверка поля title
            if (title.length < 1 || title.length > 100) {
                alert('Title must be between 1 and 100 characters.');
                return;
            }

            // Проверка поля description
            if (description.length < 20 || description.length > 1000) {
                alert('Description must be between 20 and 1000 characters.');
                return;
            }

            try {
                // Создаем FormData для отправки
                const formData = new FormData();
                formData.append('title', title);
                formData.append('description', description);
                
                // Добавляем файл, если он есть
                if (fileInput && fileInput.files[0]) {
                    formData.append('file', fileInput.files[0]);
                    console.log('File attached:', fileInput.files[0].name);
                }

                console.log('Sending request to:', `${API_BASE_URL}/api/reports`);
                
                // Отправляем на сервер
                const res = await fetch(`${API_BASE_URL}/api/reports`, {
                    method: 'POST',
                    body: formData
                });

                console.log('Response status:', res.status);

                if (res.ok) {
                    const data = await res.json();
                    console.log('Report submitted successfully:', data);
                    modal.classList.add('modal-hidden');
                    await loadBugs();
                } else {
                    const errorText = await res.text();
                    console.error('Server error:', errorText);
                    alert(`Failed to submit. Server returned: ${res.status}`);
                }
            } catch (error) {
                console.error('Error submitting report:', error);
                alert('Failed to submit. Check if server is running!');
            }
        });
    }

    // Загрузка репортов
    async function loadBugs() {
        console.log('Loading bugs from:', `${API_BASE_URL}/api/reports`);
        
        try {
            const res = await fetch(`${API_BASE_URL}/api/reports`);
            console.log('Load reports response:', res.status);
            
            if (!res.ok) {
                throw new Error(`HTTP error! status: ${res.status}`);
            }
            
            const data = await res.json();
            console.log('Loaded reports:', data);
            
            if (!list) {
                console.error('Bug list element not found!');
                return;
            }
            
            list.innerHTML = '';
            
            if (data.length === 0) {
                list.innerHTML = '<p class="error-text">No reports yet. Be the first to report a bug!</p>';
                return;
            }
            
            data.forEach(report => {
                list.appendChild(createReportCard(report));
            });
            
            console.log('Reports rendered successfully');
        } catch (e) {
            console.error('Failed to load reports:', e);
            if (list) {
                list.innerHTML = '<p class="error-text">Failed to load reports. Make sure server is running at localhost:8000</p>';
            }
        }
    }

    // Отрисовка карточки с багом
    function createReportCard(report) {
        const card = document.createElement('div');
        card.className = 'report-card';

        // Экранируем HTML для безопасности
        const escapeHtml = (str) => {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        };

        const title = escapeHtml(report.title || 'Untitled');
        const description = escapeHtml(report.description || '');
        const createdAt = escapeHtml(report.created_at || '');
        
        let fileHtml = '';
        if (report.file) {
            const fileUrl = `${API_BASE_URL}${report.file}`;
            const isVideo = /\.(mp4|webm|ogg)$/i.test(fileUrl);
            
            if (isVideo) {
                fileHtml = `
                    <div class="report-card-file">
                        <video controls src="${fileUrl}" style="max-width: 100%;"></video>
                    </div>
                `;
            } else {
                fileHtml = `
                    <div class="report-card-file">
                        <img src="${fileUrl}" alt="Uploaded file" style="max-width: 100%;" onerror="this.style.display='none'">
                    </div>
                `;
            }
        }

        card.innerHTML = `
            <div class="report-card-header">
                <span class="report-card-title">${title}</span>
                <span class="report-card-time">${createdAt}</span>
            </div>
            <div class="report-card-description">${description}</div>
            ${fileHtml}
        `;

        return card;
    }

    // Обработчик выбора файла
    if (fileInput) {
        fileInput.addEventListener('change', () => {
            const selectedFile = fileInput.files[0];
            if (selectedFile) {
                console.log(`File selected: ${selectedFile.name} (${selectedFile.size} bytes)`);
            }
        });
    }

    // Загружаем репорты при старте
    loadBugs();
});