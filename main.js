

// =========================
// G.E.I.A - MAIN JAVASCRIPT
// =========================

class CasoManager {
    constructor() {
        this.form = document.getElementById('formCaso');
        this.fileList = [];
        this.setupEventListeners();
        this.loadLogoFromUpload();
    }

    setupEventListeners() {
        // Form submission
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // File upload
        const fileInput = document.getElementById('fotos');
        const fileUpload = document.querySelector('.file-upload');

        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop
        fileUpload.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileUpload.style.borderColor = '#d4af37';
            fileUpload.style.backgroundColor = 'rgba(212, 175, 55, 0.1)';
        });

        fileUpload.addEventListener('dragleave', () => {
            fileUpload.style.borderColor = '#3a5f7d';
            fileUpload.style.backgroundColor = '';
        });

        fileUpload.addEventListener('drop', (e) => {
            e.preventDefault();
            fileUpload.style.borderColor = '#3a5f7d';
            fileInput.files = e.dataTransfer.files;
            this.handleFileSelect({ target: { files: e.dataTransfer.files } });
        });

        // Click to select files
        fileUpload.addEventListener('click', () => {
            fileInput.click();
        });
    }

    loadLogoFromUpload() {
        // Carregar a imagem do logo fornecida
        // Aqui você pode usar uma imagem base64 ou uma URL
        const logoImg = document.getElementById('logo-placeholder');
        
        // Se você tem a imagem em base64, substitua aqui
        // Caso contrário, a imagem será um placeholder
        logoImg.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Ccircle cx="100" cy="100" r="95" fill="%231a3a52" stroke="%23d4af37" stroke-width="2"/%3E%3Ctext x="100" y="120" font-size="60" font-weight="bold" fill="%23d4af37" text-anchor="middle"%3EG.E.I.A%3C/text%3E%3C/svg%3E';
    }

    handleFileSelect(e) {
        const files = e.target.files;
        const fileList = document.getElementById('fileList');

        for (let file of files) {
            // Verificar se o arquivo já foi adicionado
            const exists = this.fileList.some(f => f.name === file.name && f.size === file.size);
            if (exists) continue;

            this.fileList.push(file);

            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.innerHTML = `
                <span>${file.name} (${this.formatFileSize(file.size)})</span>
                <button type="button" onclick="casoManager.removeFile('${file.name}')">✕ Remover</button>
            `;
            fileList.appendChild(fileItem);
        }

        // Limpar input de arquivo
        document.getElementById('fotos').value = '';
    }

    removeFile(fileName) {
        this.fileList = this.fileList.filter(f => f.name !== fileName);
        const fileItems = document.querySelectorAll('.file-item');
        fileItems.forEach(item => {
            if (item.textContent.includes(fileName)) {
                item.remove();
            }
        });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    async convertFileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    async handleFormSubmit(e) {
        e.preventDefault();

        const loadingModal = document.getElementById('loadingModal');
        loadingModal.classList.add('active');

        try {
            // Coletar dados do formulário
            const formData = {
                nomeCaso: document.getElementById('nomeCaso').value,
                descricao: document.getElementById('descricao').value,
                informacoes: document.getElementById('informacoes').value,
                localidade: document.getElementById('localidade').value,
                email: document.getElementById('email').value,
                telefone: document.getElementById('telefone').value || 'Não informado',
                ajuda: document.getElementById('ajuda').value,
                dataEnvio: new Date().toLocaleString('pt-BR'),
                status: 'Pendente de Análise'
            };

            // Converter arquivos para base64
            const fotosBase64 = [];
            for (let file of this.fileList) {
                const base64 = await this.convertFileToBase64(file);
                fotosBase64.push({
                    nome: file.name,
                    tipo: file.type,
                    tamanho: file.size,
                    dados: base64
                });
            }

            if (fotosBase64.length > 0) {
                formData.fotos = fotosBase64;
            }

            // Salvar no Firebase
            const caseId = this.generateCaseId();
            const casePath = `casos/${caseId}`;

            await window.db.ref(casePath).set(formData);

            // Sucesso
            loadingModal.classList.remove('active');
            this.showStatusMessage('success', `✓ Caso enviado com sucesso! ID: ${caseId}`);
            this.resetForm();

        } catch (error) {
            loadingModal.classList.remove('active');
            console.error('Erro ao enviar caso:', error);
            this.showStatusMessage('error', `✗ Erro ao enviar caso: ${error.message}`);
        }
    }

    generateCaseId() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 9);
        return `CASO-${timestamp}-${random}`.toUpperCase();
    }

    showStatusMessage(type, message) {
        const statusDiv = document.getElementById('formStatus');
        statusDiv.className = `form-status ${type}`;
        statusDiv.textContent = message;

        if (type === 'success') {
            setTimeout(() => {
                statusDiv.style.display = 'none';
            }, 5000);
        }
    }

    resetForm() {
        this.form.reset();
        this.fileList = [];
        document.getElementById('fileList').innerHTML = '';
    }
}

// Smooth scroll para links de navegação
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Inicializar CasoManager quando o DOM estiver pronto
let casoManager;
document.addEventListener('DOMContentLoaded', () => {
    casoManager = new CasoManager();
    console.log('G.E.I.A Sistema inicializado com sucesso!');
});

// Verificar se Firebase está disponível
window.addEventListener('load', () => {
    if (typeof firebase !== 'undefined' && window.db) {
        console.log('✓ Conexão Firebase estabelecida');
    } else {
        console.warn('⚠ Firebase não está disponível. Verificar config.js');
    }
});

// Animação de elementos ao fazer scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.8s ease-out forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.about-card, .contact-item');
    cards.forEach(card => {
        card.style.opacity = '0';
        observer.observe(card);
    });
});
