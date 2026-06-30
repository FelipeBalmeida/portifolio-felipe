// --- Definição de Áudios e Elementos ---
const welcomeSound = new Audio('../music/Acesso_Autorizado.mp3');
const theme1 = new Audio('../music/tema1.mp3');
const theme2 = new Audio('../music/tema2.mp3');
const clickSound = new Audio('../music/click1.mp3');
const socoSound = new Audio('../music/soco.mp3'); 

const laserDiv = document.getElementById('laser-beam');
const implosionDiv = document.getElementById('implosion-effect');
const authScreen = document.getElementById('auth-screen');
const mainContent = document.getElementById('main-content');
const contentContainer = document.getElementById('content');
const detailsPanel = document.getElementById('project-details-panel');
const fullscreenModal = document.getElementById('fullscreen-modal');
const volumeControl = document.getElementById('volumeControl');
const pixelChar = document.getElementById('pixel-char');

let inactivityTimer;
let pixelTransitionTimeout; 
let detailsCycleInterval;
let isDetailsMode = false; 

// Configuração de volume inicial
[welcomeSound, theme1, theme2, clickSound, socoSound].forEach(s => s.volume = 0.5);

// --- Lógica de Inatividade da Música ---
function startInactivityTimer() {
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
        theme1.play();
    }, 5000); 
}

// --- Lógica da Caricatura em repouso (Pixel 1 -> Pixel 2) ---
function startPixelIdleTimer() {
    clearTimeout(pixelTransitionTimeout);
    pixelTransitionTimeout = setTimeout(() => {
        if (!isDetailsMode && pixelChar.getAttribute('src').includes('pixelart1.png')) {
            pixelChar.src = 'images/pixelart2.png';
        }
    }, 5000);
}

// --- Controle de Volume Deslizante ---
volumeControl.addEventListener('input', (e) => {
    const vol = e.target.value / 100;
    [welcomeSound, theme1, theme2, clickSound, socoSound].forEach(s => s.volume = vol);
});

// --- Autenticação ---
document.getElementById('fingerprint-trigger').addEventListener('click', () => {
    authScreen.style.display = 'none';
    mainContent.style.display = 'block';
    
    welcomeSound.play();
    startPixelIdleTimer();
    
    // Interrompe áudio após 4s e inicia timer da música
    setTimeout(() => {
        if (!welcomeSound.paused) {
            welcomeSound.pause();
            welcomeSound.currentTime = 0;
            startInactivityTimer();
        }
    }, 4000);
});

// --- Interação com a Caricatura (Soco e Reset) ---
pixelChar.addEventListener('click', (e) => {
    e.stopPropagation(); 
    
    // Ignora o soco se o painel estiver aberto (ciclo 5, 6, 7)
    if (isDetailsMode) return;
    
    socoSound.currentTime = 0;
    socoSound.play();
    
    pixelChar.src = 'images/pixelart3.png';
    clearTimeout(pixelTransitionTimeout);
    
    theme1.pause(); 
    theme2.pause();
    startInactivityTimer();
    
    // Retorna para a Pixelart 1 após 5 segundos do soco
    setTimeout(() => {
        if (!isDetailsMode) {
            pixelChar.src = 'images/pixelart1.png';
            startPixelIdleTimer(); 
        }
    }, 5000);
});

// --- Funções do Painel de Detalhes (Monitor) ---
function openProjectDetails(title, description) {
    isDetailsMode = true;
    
    contentContainer.classList.add('minimized');
    detailsPanel.style.display = 'block';
    
    document.getElementById('details-title').innerText = title;
    document.getElementById('details-desc').innerText = description;
    
    // Move o personagem para o lado do monitor
    pixelChar.classList.add('details-mode');
    
    clearTimeout(pixelTransitionTimeout);
    
    let currentDetailsFrame = 5;
    pixelChar.src = `images/pixelart${currentDetailsFrame}.png`;
    
    clearInterval(detailsCycleInterval);
    detailsCycleInterval = setInterval(() => {
        currentDetailsFrame++;
        if (currentDetailsFrame > 7) currentDetailsFrame = 5;
        pixelChar.src = `images/pixelart${currentDetailsFrame}.png`;
    }, 1000); 
}

function closeProjectDetails() {
    isDetailsMode = false;
    
    contentContainer.classList.remove('minimized');
    detailsPanel.style.display = 'none';
    
    // Retorna o personagem ao lugar original
    pixelChar.classList.remove('details-mode');
    
    clearInterval(detailsCycleInterval);
    pixelChar.src = 'images/pixelart1.png';
    startPixelIdleTimer();
}

// --- Funções da Tela Cheia (Fullscreen Modal) ---
function openFullScreen() {
    document.getElementById('fs-title').innerText = document.getElementById('details-title').innerText;
    document.getElementById('fs-desc').innerText = document.getElementById('details-desc').innerText;
    fullscreenModal.style.display = 'flex';
}

function closeFullScreen() {
    fullscreenModal.style.display = 'none';
}

// --- Reset do Timer de Inatividade ao clicar na tela ---
document.addEventListener('click', (e) => {
    // Validação para ignorar áreas de controle onde a música não deve sofrer alteração
    const isControlClick = e.target.id === 'volumeControl' || e.target.closest('.tabs') || e.target.classList.contains('btn-view-more') || e.target.classList.contains('btn-action');
    
    if (mainContent.style.display === 'block' && !isControlClick) {
        theme1.pause(); 
        theme2.pause();
        startInactivityTimer();
    }
});

// --- Navegação entre Abas ---
function showTab(tabId) {
    laserDiv.classList.add('fire-laser');
    implosionDiv.classList.add('fire-implosion');
    
    welcomeSound.pause(); 
    theme1.pause(); 
    theme2.pause();
    
    clickSound.currentTime = 0; 
    clickSound.play();
    
    // Fecha interfaces de visualização ao mudar de aba
    if (isDetailsMode) {
        closeProjectDetails();
    }
    closeFullScreen();
    
    setTimeout(() => {
        document.querySelectorAll('.tab-content').forEach(section => {
            section.style.display = 'none';
        });
        document.getElementById(tabId).style.display = 'block';
        
        laserDiv.classList.remove('fire-laser');
        implosionDiv.classList.remove('fire-implosion');
        
        startInactivityTimer();
    }, 500);
}

// --- Loop Contínuo das Músicas Tema ---
theme1.addEventListener('ended', () => { theme2.currentTime = 0; theme2.play(); });
theme2.addEventListener('ended', () => { theme1.currentTime = 0; theme1.play(); });