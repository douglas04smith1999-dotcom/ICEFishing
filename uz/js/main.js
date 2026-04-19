// Основной JavaScript файл
document.addEventListener('DOMContentLoaded', function() {
    console.log('Ice Fishing website loaded');
    
    // Инициализация
    init();
    
    // Слушатели событий
    setupEventListeners();
    
    // Запуск анимаций
    startAnimations();
});

function init() {
    // Предзагрузка изображений
    preloadImages();
    
    // Проверка возраста
    checkAge();
    
    // Настройка IndexNow
    setupIndexNow();
    
    // Инициализация демо-игры
    initDemoGame();
}

function setupEventListeners() {
    // Плавная прокрутка
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', smoothScroll);
    });
    
    // Кнопка игры
    const playButton = document.getElementById('playButton');
    if (playButton) {
        playButton.addEventListener('click', handlePlayClick);
    }
    
    // Отслеживание скролла
    window.addEventListener('scroll', handleScroll);
    
    // Ресайз окна
    window.addEventListener('resize', handleResize);
}

function smoothScroll(e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    if (targetId === '#' || !targetId.startsWith('#')) return;
    
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
        const headerHeight = document.querySelector('header').offsetHeight;
        const targetPosition = targetElement.offsetTop - headerHeight - 20;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

function preloadImages() {
    const images = [
        'images/banners/hero-banner.jpg',
        'images/banners/toxic-water.jpg',
        'images/icons/favicon-32x32.png'
    ];
    
    images.forEach(src => {
        const img = new Image();
        img.src = src;
        img.onload = () => console.log(`Изображение загружено: ${src}`);
        img.onerror = () => console.error(`Ошибка загрузки: ${src}`);
    });
}

function checkAge() {
    const ageConfirmed = localStorage.getItem('ageConfirmed');
    if (!ageConfirmed) {
        setTimeout(() => {
            if (confirm('Вам есть 18 лет? Сайт содержит информацию об азартных играх.')) {
                localStorage.setItem('ageConfirmed', 'true');
            } else {
                window.location.href = 'https://www.google.com';
            }
        }, 1000);
    }
}

function setupIndexNow() {
    // Генерация ключа IndexNow
    const indexNowKey = generateKey();
    localStorage.setItem('indexNowKey', indexNowKey);
    
    // Добавление мета-тега
    const meta = document.createElement('meta');
    meta.name = 'indexnow';
    meta.content = indexNowKey;
    document.head.appendChild(meta);
    
    // Создание ключевого файла
    createKeyFile(indexNowKey);
}

function generateKey() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
}

function createKeyFile(key) {
    // В реальном проекте создается на сервере
    console.log('IndexNow key:', key);
}

function handlePlayClick(e) {
    e.preventDefault();
    
    // Анимация кнопки
    this.classList.add('win-animation');
    setTimeout(() => {
        this.classList.remove('win-animation');
    }, 1500);
    
    // Показ модального окна
    showPlayModal();
}

function showPlayModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h3>Начать игру на деньги</h3>
            <p>Вы будете перенаправлены на безопасный сайт для игры.</p>
            <div class="modal-buttons">
                <button class="btn-confirm">Продолжить</button>
                <button class="btn-cancel">Отмена</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Стили для модального окна
    const style = document.createElement('style');
    style.textContent = `
        .modal {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
        }
        .modal-content {
            background: linear-gradient(135deg, #0A2647, #205295);
            padding: 40px;
            border-radius: 20px;
            border: 2px solid #00B4D8;
            max-width: 500px;
            text-align: center;
        }
        .modal-buttons {
            display: flex;
            gap: 20px;
            justify-content: center;
            margin-top: 30px;
        }
        .btn-confirm, .btn-cancel {
            padding: 15px 30px;
            border-radius: 10px;
            border: none;
            font-weight: bold;
            cursor: pointer;
        }
        .btn-confirm {
            background: #00B4D8;
            color: white;
        }
        .btn-cancel {
            background: rgba(255,255,255,0.1);
            color: white;
        }
    `;
    document.head.appendChild(style);
    
    // Обработчики кнопок
    modal.querySelector('.btn-confirm').addEventListener('click', () => {
        window.open('https://evolution.com/games/ice-fishing/', '_blank');
        modal.remove();
        style.remove();
    });
    
    modal.querySelector('.btn-cancel').addEventListener('click', () => {
        modal.remove();
        style.remove();
    });
    
    // Закрытие по клику на фон
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
            style.remove();
        }
    });
}

function handleScroll() {
    // Анимация при скролле
    const sections = document.querySelectorAll('section');
    const scrollPosition = window.scrollY + window.innerHeight * 0.8;
    
    sections.forEach(section => {
        if (section.offsetTop < scrollPosition) {
            section.classList.add('slide-in');
        }
    });
    
    // Параллакс эффект
    const banner = document.querySelector('.background-banner');
    if (banner) {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.3;
        banner.style.transform = `translateY(${rate}px)`;
    }
}

function handleResize() {
    // Адаптация под размер экрана
    console.log('Window resized:', window.innerWidth);
}

function startAnimations() {
    // Анимация множителей
    animateMultipliers();
    
    // Создание пузырьков
    startBubbles();
    
    // Анимация плавающих элементов
    animateFloatingElements();
}

function animateMultipliers() {
    const multipliers = document.querySelectorAll('.multiplier-value[data-target]');
    
    multipliers.forEach(element => {
        const target = parseInt(element.getAttribute('data-target'));
        let current = 0;
        const increment = target / 50;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current);
            }
        }, 30);
    });
}

function startBubbles() {
    setInterval(() => {
        createBubble();
    }, 500);
}

function createBubble() {
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    
    const size = Math.random() * 30 + 10;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${Math.random() * 100}%`;
    bubble.style.background = `rgba(0, 180, 216, ${Math.random() * 0.2 + 0.1})`;
    
    document.body.appendChild(bubble);
    
    // Анимация
    const duration = Math.random() * 10 + 10;
    bubble.animate([
        { transform: 'translateY(100vh)', opacity: 0 },
        { transform: 'translateY(-100px)', opacity: 1 }
    ], {
        duration: duration * 1000,
        easing: 'linear'
    });
    
    // Удаление
    setTimeout(() => {
        bubble.remove();
    }, duration * 1000);
}

function animateFloatingElements() {
    const elements = document.querySelectorAll('.floating-element');
    elements.forEach((el, index) => {
        el.style.animationDelay = `${index * 0.5}s`;
    });
}

function initDemoGame() {
    // Инициализация будет в demo-game.js
    console.log('Demo game initialized');
}

// Глобальные функции
window.submitToIndexNow = function(url) {
    const key = localStorage.getItem('indexNowKey');
    if (!key) return;
    
    fetch(`https://api.indexnow.org/indexnow?url=${encodeURIComponent(url)}&key=${key}`)
        .then(response => {
            if (response.ok) {
                console.log('URL submitted to IndexNow:', url);
            }
        })
        .catch(err => console.error('IndexNow error:', err));
};

// Отправка текущей страницы
if (window.location.hostname !== 'localhost') {
    setTimeout(() => {
        window.submitToIndexNow(window.location.href);
    }, 3000);
}