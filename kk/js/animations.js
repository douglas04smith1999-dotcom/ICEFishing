// Дополнительные анимации
class IceFishingAnimations {
    constructor() {
        this.animations = new Map();
        this.init();
    }
    
    init() {
        this.createSnowflakes();
        this.createFishSwim();
        this.setupScrollAnimations();
    }
    
    createSnowflakes() {
        // Создание снежинок/пузырьков
        for (let i = 0; i < 50; i++) {
            setTimeout(() => this.createSnowflake(), i * 100);
        }
    }
    
    createSnowflake() {
        const snowflake = document.createElement('div');
        snowflake.className = 'snowflake';
        
        // Случайные параметры
        const size = Math.random() * 20 + 5;
        const left = Math.random() * 100;
        const duration = Math.random() * 20 + 10;
        const delay = Math.random() * 5;
        
        // Стили
        snowflake.style.cssText = `
            position: fixed;
            width: ${size}px;
            height: ${size}px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            left: ${left}%;
            top: -50px;
            z-index: 0;
            pointer-events: none;
            animation: snowfall ${duration}s linear ${delay}s infinite;
        `;
        
        // Добавление анимации
        const style = document.createElement('style');
        style.textContent = `
            @keyframes snowfall {
                0% {
                    transform: translateY(0) rotate(0deg);
                    opacity: 0;
                }
                10% {
                    opacity: 0.5;
                }
                90% {
                    opacity: 0.5;
                }
                100% {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(snowflake);
        
        // Сохранение для очистки
        this.animations.set(snowflake, style);
    }
    
    createFishSwim() {
        // Анимация плавающих рыбок
        const fishTypes = ['🐟', '🐠', '🐡', '🎣'];
        
        for (let i = 0; i < 10; i++) {
            setTimeout(() => this.createFish(fishTypes), i * 500);
        }
    }
    
    createFish(fishTypes) {
        const fish = document.createElement('div');
        fish.className = 'fish';
        
        const type = fishTypes[Math.floor(Math.random() * fishTypes.length)];
        fish.textContent = type;
        
        // Случайные параметры
        const top = Math.random() * 80 + 10;
        const duration = Math.random() * 30 + 20;
        const size = Math.random() * 30 + 20;
        
        fish.style.cssText = `
            position: fixed;
            font-size: ${size}px;
            top: ${top}%;
            left: -50px;
            z-index: 0;
            opacity: 0.1;
            pointer-events: none;
            animation: swim ${duration}s linear infinite;
        `;
        
        // Анимация плавания
        const style = document.createElement('style');
        style.textContent = `
            @keyframes swim {
                0% {
                    transform: translateX(0) translateY(0);
                    opacity: 0.1;
                }
                25% {
                    transform: translateX(25vw) translateY(${Math.random() * 50 - 25}px);
                    opacity: 0.3;
                }
                50% {
                    transform: translateX(50vw) translateY(${Math.random() * 50 - 25}px);
                    opacity: 0.1;
                }
                75% {
                    transform: translateX(75vw) translateY(${Math.random() * 50 - 25}px);
                    opacity: 0.3;
                }
                100% {
                    transform: translateX(100vw) translateY(0);
                    opacity: 0.1;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(fish);
        this.animations.set(fish, style);
    }
    
    setupScrollAnimations() {
        // Анимации при скролле
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    
                    // Специальные анимации для элементов
                    if (entry.target.classList.contains('multiplier-card')) {
                        this.animateCounter(entry.target);
                    }
                }
            });
        }, observerOptions);
        
        // Наблюдение за элементами
        document.querySelectorAll('.multiplier-card, .feature-card, .bonus-item').forEach(el => {
            observer.observe(el);
        });
    }
    
    animateCounter(element) {
        const counter = element.querySelector('.multiplier-value');
        if (!counter || !counter.dataset.target) return;
        
        const target = parseInt(counter.dataset.target);
        let current = 0;
        const duration = 2000;
        const increment = target / (duration / 16);
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                counter.textContent = target;
                clearInterval(timer);
                
                // Эффект при завершении
                counter.classList.add('win-animation');
                setTimeout(() => counter.classList.remove('win-animation'), 1000);
            } else {
                counter.textContent = Math.floor(current);
            }
        }, 16);
    }
    
    cleanup() {
        // Очистка анимаций
        this.animations.forEach((style, element) => {
            element.remove();
            style.remove();
        });
        this.animations.clear();
    }
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    window.iceAnimations = new IceFishingAnimations();
});

// Очистка при закрытии
window.addEventListener('beforeunload', () => {
    if (window.iceAnimations) {
        window.iceAnimations.cleanup();
    }
});