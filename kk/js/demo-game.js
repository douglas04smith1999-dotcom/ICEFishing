// Демо-версия игры
class DemoGame {
    constructor() {
        this.balance = 1000;
        this.bet = 10;
        this.isSpinning = false;
        this.symbols = ['🐟', '🐠', '🐡', '🎣', '🍊', '⭐', '💎', '💰'];
        this.reels = [[], [], [], [], []];
        this.init();
    }
    
    init() {
        this.setupControls();
        this.generateReels();
        this.updateDisplay();
    }
    
    setupControls() {
        // Кнопки управления
        document.querySelectorAll('.btn-control').forEach(btn => {
            if (btn.onclick && btn.onclick.toString().includes('changeBet')) {
                btn.addEventListener('click', (e) => {
                    const amount = parseInt(e.target.closest('button').textContent.includes('+') ? 10 : -10);
                    this.changeBet(amount);
                });
            }
            
            if (btn.onclick && btn.onclick.toString().includes('spinDemo')) {
                btn.addEventListener('click', () => this.spin());
            }
        });
        
        // Клавиатура
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !this.isSpinning) {
                e.preventDefault();
                this.spin();
            }
        });
    }
    
    generateReels() {
        const reelsContainer = document.querySelector('.reels');
        if (!reelsContainer) return;
        
        reelsContainer.innerHTML = '';
        
        for (let i = 0; i < 5; i++) {
            const reel = document.createElement('div');
            reel.className = 'reel';
            
            // 3 символа на барабане
            for (let j = 0; j < 3; j++) {
                const symbol = document.createElement('div');
                symbol.className = 'symbol';
                symbol.textContent = this.getRandomSymbol();
                reel.appendChild(symbol);
            }
            
            reelsContainer.appendChild(reel);
            this.reels[i] = Array.from(reel.querySelectorAll('.symbol')).map(s => s.textContent);
        }
    }
    
    getRandomSymbol() {
        // Веса символов (частота выпадения)
        const weightedSymbols = [
            ['🐟', 30], ['🐠', 25], ['🐡', 20], 
            ['🎣', 10], ['🍊', 8], ['⭐', 4], 
            ['💎', 2], ['💰', 1]
        ];
        
        const total = weightedSymbols.reduce((sum, [_, weight]) => sum + weight, 0);
        let random = Math.random() * total;
        
        for (const [symbol, weight] of weightedSymbols) {
            if (random < weight) return symbol;
            random -= weight;
        }
        
        return '🐟';
    }
    
    spin() {
        if (this.isSpinning || this.balance < this.bet) return;
        
        this.isSpinning = true;
        this.balance -= this.bet;
        this.updateDisplay();
        
        // Анимация барабанов
        const reels = document.querySelectorAll('.reel');
        const spinDuration = 500;
        const stopDelay = 100;
        
        reels.forEach((reel, index) => {
            // Анимация вращения
            reel.style.transition = `transform ${spinDuration}ms cubic-bezier(0.1, 0.7, 0.1, 1)`;
            reel.style.transform = 'translateY(-150px)';
            
            // Остановка
            setTimeout(() => {
                // Новые символы
                const symbols = reel.querySelectorAll('.symbol');
                symbols.forEach(symbol => {
                    symbol.textContent = this.getRandomSymbol();
                });
                
                // Сброс позиции
                setTimeout(() => {
                    reel.style.transition = 'none';
                    reel.style.transform = 'translateY(0)';
                    
                    // Обновление данных
                    setTimeout(() => {
                        this.reels[index] = Array.from(symbols).map(s => s.textContent);
                        
                        // Проверка выигрыша после остановки последнего барабана
                        if (index === reels.length - 1) {
                            setTimeout(() => this.checkWin(), 200);
                        }
                    }, 50);
                }, 100);
            }, spinDuration + (index * stopDelay));
        });
    }
    
    checkWin() {
        // Проверка выигрышных комбинаций
        const winAmount = this.calculateWin();
        
        if (winAmount > 0) {
            this.balance += winAmount;
            
            // Анимация выигрыша
            this.showWinAnimation(winAmount);
            
            // Обновление статистики
            this.updateWinStats(winAmount);
        }
        
        this.isSpinning = false;
        this.updateDisplay();
        
        // Авто-спин (если включен)
        if (this.autoSpin && this.balance >= this.bet) {
            setTimeout(() => this.spin(), 1000);
        }
    }
    
    calculateWin() {
        let totalWin = 0;
        
        // Простые комбинации (горизонтальные линии)
        const lines = [
            [0, 0, 0, 0, 0], // Верхняя линия
            [1, 1, 1, 1, 1], // Средняя линия
            [2, 2, 2, 2, 2], // Нижняя линия
            [0, 1, 2, 1, 0], // V-образная
            [2, 1, 0, 1, 2]  // Перевернутая V
        ];
        
        // Значения символов
        const symbolValues = {
            '🐟': 1, '🐠': 2, '🐡': 3, '🎣': 5,
            '🍊': 10, '⭐': 20, '💎': 50, '💰': 100
        };
        
        lines.forEach(line => {
            const symbols = line.map((row, reel) => this.reels[reel][row]);
            
            // Проверка на совпадение (минимум 3 одинаковых)
            const counts = {};
            symbols.forEach(symbol => {
                counts[symbol] = (counts[symbol] || 0) + 1;
            });
            
            // Находим самый частый символ
            let maxCount = 0;
            let maxSymbol = null;
            
            for (const [symbol, count] of Object.entries(counts)) {
                if (count > maxCount) {
                    maxCount = count;
                    maxSymbol = symbol;
                }
            }
            
            // Выигрыш за линию
            if (maxCount >= 3) {
                const winMultiplier = symbolValues[maxSymbol] || 1;
                const lineWin = this.bet * winMultiplier * maxCount;
                totalWin += lineWin;
                
                // Подсветка выигрышной линии
                this.highlightWinningLine(line, maxSymbol);
            }
        });
        
        // Специальные комбинации
        totalWin += this.checkSpecialCombinations();
        
        return totalWin;
    }
    
    checkSpecialCombinations() {
        let bonus = 0;
        
        // 5 одинаковых символов
        for (let row = 0; row < 3; row++) {
            const symbols = this.reels.map(reel => reel[row]);
            const unique = new Set(symbols);
            
            if (unique.size === 1) {
                const symbol = symbols[0];
                if (symbol === '🍊') bonus += this.bet * 500; // Big Orange jackpot
                if (symbol === '💰') bonus += this.bet * 1000; // Money jackpot
            }
        }
        
        // Бонус за рыбок
        const allSymbols = this.reels.flat();
        const fishCount = allSymbols.filter(s => ['🐟', '🐠', '🐡'].includes(s)).length;
        if (fishCount >= 7) {
            bonus += this.bet * 100;
        }
        
        return bonus;
    }
    
    highlightWinningLine(line, symbol) {
        // Подсветка выигрышной линии
        const reels = document.querySelectorAll('.reel');
        
        line.forEach((row, reelIndex) => {
            const symbols = reels[reelIndex].querySelectorAll('.symbol');
            if (symbols[row]) {
                symbols[row].classList.add('winning-symbol');
                
                setTimeout(() => {
                    symbols[row].classList.remove('winning-symbol');
                }, 2000);
            }
        });
    }
    
    showWinAnimation(amount) {
        // Создание анимации выигрыша
        const winPopup = document.createElement('div');
        winPopup.className = 'win-popup';
        winPopup.textContent = `+${amount} ₽`;
        
        winPopup.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 60px;
            font-weight: bold;
            color: #FFD700;
            background: rgba(0,0,0,0.8);
            padding: 30px 60px;
            border-radius: 20px;
            border: 5px solid #FFD700;
            z-index: 10000;
            animation: winPopup 2s ease-out forwards;
        `;
        
        // Анимация
        const style = document.createElement('style');
        style.textContent = `
            @keyframes winPopup {
                0% {
                    transform: translate(-50%, -50%) scale(0.5);
                    opacity: 0;
                }
                20% {
                    transform: translate(-50%, -50%) scale(1.2);
                    opacity: 1;
                }
                80% {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 1;
                }
                100% {
                    transform: translate(-50%, -50%) scale(1);
                    opacity: 0;
                }
            }
        `;
        
        document.head.appendChild(style);
        document.body.appendChild(winPopup);
        
        // Очистка
        setTimeout(() => {
            winPopup.remove();
            style.remove();
        }, 2000);
    }
    
    updateWinStats(amount) {
        // Обновление статистики в localStorage
        const stats = JSON.parse(localStorage.getItem('demoStats') || '{"totalWins": 0, "biggestWin": 0}');
        stats.totalWins += amount;
        
        if (amount > stats.biggestWin) {
            stats.biggestWin = amount;
        }
        
        localStorage.setItem('demoStats', JSON.stringify(stats));
        
        // Показать статистику
        this.showStats(stats);
    }
    
    showStats(stats) {
        // Показать статистику в углу экрана
        let statsElement = document.getElementById('demoStats');
        
        if (!statsElement) {
            statsElement = document.createElement('div');
            statsElement.id = 'demoStats';
            statsElement.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: rgba(0,0,0,0.7);
                color: white;
                padding: 15px;
                border-radius: 10px;
                font-size: 14px;
                z-index: 1000;
                border: 2px solid #00B4D8;
            `;
            document.body.appendChild(statsElement);
        }
        
        statsElement.innerHTML = `
            <strong>Статистика демо-игры:</strong><br>
            Общий выигрыш: ${stats.totalWins} ₽<br>
            Самый крупный выигрыш: ${stats.biggestWin} ₽
        `;
    }
    
    changeBet(amount) {
        const newBet = this.bet + amount;
        
        // Ограничения
        if (newBet >= 10 && newBet <= 500 && newBet <= this.balance) {
            this.bet = newBet;
            this.updateDisplay();
            
            // Анимация изменения ставки
            const betElement = document.getElementById('demoBet');
            if (betElement) {
                betElement.classList.add('pulsing');
                setTimeout(() => betElement.classList.remove('pulsing'), 500);
            }
        }
    }
    
    updateDisplay() {
        // Обновление отображения баланса и ставки
        const balanceElement = document.getElementById('demoBalance');
        const betElement = document.getElementById('demoBet');
        
        if (balanceElement) balanceElement.textContent = this.balance;
        if (betElement) betElement.textContent = this.bet;
        
        // Обновление цвета баланса
        if (balanceElement) {
            if (this.balance < 100) {
                balanceElement.style.color = '#FF6464';
            } else if (this.balance < 500) {
                balanceElement.style.color = '#FFA500';
            } else {
                balanceElement.style.color = '#4CAF50';
            }
        }
    }
    
    resetGame() {
        this.balance = 1000;
        this.bet = 10;
        this.isSpinning = false;
        this.updateDisplay();
        this.generateReels();
    }
    
    toggleAutoSpin() {
        this.autoSpin = !this.autoSpin;
        
        if (this.autoSpin && this.balance >= this.bet && !this.isSpinning) {
            this.spin();
        }
    }
}

// Инициализация игры
let demoGame = null;

document.addEventListener('DOMContentLoaded', () => {
    demoGame = new DemoGame();
    
    // Глобальные функции для кнопок
    window.spinDemo = () => demoGame.spin();
    window.changeBet = (amount) => demoGame.changeBet(amount);
    
    // Кнопка сброса
    const resetBtn = document.createElement('button');
    resetBtn.textContent = 'Сбросить игру';
    resetBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: #FF6464;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 10px;
        cursor: pointer;
        z-index: 1000;
    `;
    resetBtn.addEventListener('click', () => demoGame.resetGame());
    document.body.appendChild(resetBtn);
});