// 游戏模块
const Games = {
    currentGame: null,
    currentWordBank: 'all',
    wordCount: 8, // 默认单词数量

    // 设置单词数量
    setWordCount(count) {
        this.wordCount = count || 8;
    },

    // 获取当前词库过滤的单词列表
    getFilteredLearnedWords() {
        const userData = Storage.getUserData();
        let words;

        if (this.currentWordBank === 'all') {
            words = userData.learnedWords
                .map(w => WORDS_DATABASE.find(word => word.word === w))
                .filter(Boolean);
        } else if (this.currentWordBank.startsWith('sub:')) {
            const subLibraryId = this.currentWordBank.substring(4);
            words = getWordsBySubLibrary(subLibraryId)
                .filter(w => userData.learnedWords.includes(w.word));
        } else {
            words = getWordsByLevel(this.currentWordBank)
                .filter(w => userData.learnedWords.includes(w.word));
        }

        return words;
    },

    // 更新当前词库
    setWordBank(wordBank) {
        this.currentWordBank = wordBank || 'all';
    },

    memoryGame: {
        cards: [],
        flippedCards: [],
        matchedPairs: 0,
        moves: 0,
        timer: null,
        seconds: 0,

        init() {
            const count = Math.max(4, Math.min(Games.wordCount, 16));
            const words = Games.getFilteredLearnedWords().slice(0, count);

            if (words.length < 4) {
                showToast('请先学习至少4个单词');
                return false;
            }

            // 创建卡片对
            this.cards = [];
            words.forEach(word => {
                this.cards.push(
                    { id: word.word, type: 'word', content: word.word, matched: false },
                    { id: word.word, type: 'meaning', content: word.meaning, matched: false }
                );
            });

            // 洗牌
            this.cards.sort(() => Math.random() - 0.5);

            this.flippedCards = [];
            this.matchedPairs = 0;
            this.moves = 0;
            this.seconds = 0;

            this.startTimer();
            this.render();
            return true;
        },

        startTimer() {
            this.timer = setInterval(() => {
                this.seconds++;
                document.getElementById('memory-timer').textContent = this.formatTime();
            }, 1000);
        },

        formatTime() {
            const mins = Math.floor(this.seconds / 60).toString().padStart(2, '0');
            const secs = (this.seconds % 60).toString().padStart(2, '0');
            return `${mins}:${secs}`;
        },

        flipCard(index) {
            const card = this.cards[index];

            if (card.matched || this.flippedCards.includes(index) || this.flippedCards.length >= 2) {
                return;
            }

            this.flippedCards.push(index);
            this.updateCard(index);

            if (this.flippedCards.length === 2) {
                this.moves++;
                document.getElementById('memory-moves').textContent = this.moves;

                setTimeout(() => this.checkMatch(), 600);
            }
        },

        checkMatch() {
            const [index1, index2] = this.flippedCards;
            const card1 = this.cards[index1];
            const card2 = this.cards[index2];

            if (card1.id === card2.id) {
                card1.matched = true;
                card2.matched = true;
                this.matchedPairs++;

                document.getElementById(`card-${index1}`).classList.add('matched');
                document.getElementById(`card-${index2}`).classList.add('matched');

                if (this.matchedPairs === this.cards.length / 2) {
                    clearInterval(this.timer);
                    setTimeout(() => {
                        showToast(`恭喜完成！用时: ${this.formatTime()}, 步数: ${this.moves}`);
                    }, 500);
                }
            } else {
                document.getElementById(`card-${index1}`).classList.remove('flipped');
                document.getElementById(`card-${index2}`).classList.remove('flipped');
            }

            this.flippedCards = [];
        },

        updateCard(index) {
            const card = document.getElementById(`card-${index}`);
            const data = this.cards[index];
            card.classList.add('flipped');
            card.textContent = data.content;
        },

        render() {
            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="memory-header">
                    <span>时间: <strong id="memory-timer">00:00</strong></span>
                    <span>步数: <strong id="memory-moves">0</strong></span>
                </div>
                <div class="memory-game">
                    ${this.cards.map((card, index) => `
                        <div class="memory-card" id="card-${index}" onclick="Games.memoryGame.flipCard(${index})">
                            ?
                        </div>
                    `).join('')}
                </div>
            `;
        }
    },

    speedGame: {
        words: [],
        currentIndex: 0,
        correctCount: 0,
        timeLeft: 60,
        timer: null,

        init() {
            const count = Math.max(10, Games.wordCount * 2); // 速度游戏需要更多单词
            this.words = Games.getFilteredLearnedWords()
                .slice(0, count)
                .sort(() => Math.random() - 0.5);

            if (this.words.length < 10) {
                showToast('该词库下已学单词不足10个，请先学习更多单词');
                return false;
            }

            this.currentIndex = 0;
            this.correctCount = 0;
            this.timeLeft = 60;

            this.render();
            this.startTimer();
            return true;
        },

        startTimer() {
            this.timer = setInterval(() => {
                this.timeLeft--;
                document.getElementById('speed-timer').textContent = this.timeLeft;

                if (this.timeLeft <= 0) {
                    this.end();
                }
            }, 1000);
        },

        answer(known) {
            const word = this.words[this.currentIndex];

            if (known) {
                this.correctCount++;
                // 播放发音
                const settings = Storage.getSettings();
                Speech.speak(word.word, settings.accent);
            }

            this.currentIndex++;

            if (this.currentIndex >= this.words.length) {
                this.end();
            } else {
                this.updateWord();
            }
        },

        end() {
            clearInterval(this.timer);
            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="speed-game">
                    <h2>时间到！</h2>
                    <p class="speed-score">你认识了 ${this.correctCount} 个单词</p>
                    <button class="btn-primary" onclick="Games.startGame('speed')">再玩一次</button>
                </div>
            `;
        },

        updateWord() {
            const word = this.words[this.currentIndex];
            document.getElementById('speed-word').textContent = word.word;
            document.getElementById('speed-meaning').textContent = word.meaning;
            document.getElementById('speed-phonetic').textContent = word.phonetic;
        },

        render() {
            const gameArea = document.getElementById('game-area');
            const word = this.words[0];

            gameArea.innerHTML = `
                <div class="speed-game">
                    <div class="speed-timer"><span id="speed-timer">60</span>s</div>
                    <div class="speed-word" id="speed-word">${word.word}</div>
                    <p class="speed-phonetic" id="speed-phonetic">${word.phonetic}</p>
                    <div class="speed-buttons">
                        <button class="speed-btn dont-know" onclick="Games.speedGame.answer(false)">
                            😰 不认识
                        </button>
                        <button class="speed-btn know" onclick="Games.speedGame.answer(true)">
                            😊 认识
                        </button>
                    </div>
                    <div class="speed-score">
                        已认识: <span id="speed-count">0</span>
                    </div>
                </div>
            `;
        }
    },

    wordleGame: {
        targetWord: '',
        guesses: [],
        currentRow: 0,
        currentCol: 0,
        maxRows: 6,

        init() {
            const filteredWords = Games.getFilteredLearnedWords();
            const words = filteredWords
                .filter(w => w.word.length === 5)
                .map(w => w.word.toLowerCase());

            // 使用内置5字母单词作为备选
            const defaultWords = ['apple', 'bread', 'chair', 'dance', 'eagle', 'flame', 'grape', 'house', 'image', 'juice'];
            const allWords = words.length > 0 ? words : defaultWords;

            if (allWords.length === 0) {
                showToast('暂无可用的5字母单词');
                return false;
            }

            this.targetWord = allWords[Math.floor(Math.random() * allWords.length)];
            this.guesses = Array(6).fill(null).map(() => Array(5).fill(''));
            this.currentRow = 0;
            this.currentCol = 0;

            this.render();
            return true;
        },

        inputLetter(letter) {
            if (this.currentCol < 5 && this.currentRow < 6) {
                this.guesses[this.currentRow][this.currentCol] = letter;
                this.updateCell(this.currentRow, this.currentCol, letter);
                this.currentCol++;
            }
        },

        backspace() {
            if (this.currentCol > 0) {
                this.currentCol--;
                this.guesses[this.currentRow][this.currentCol] = '';
                this.updateCell(this.currentRow, this.currentCol, '');
            }
        },

        submit() {
            if (this.currentCol !== 5) {
                showToast('请输入5个字母');
                return;
            }

            const guess = this.guesses[this.currentRow].join('').toLowerCase();

            // 检查结果
            const result = this.checkGuess(guess);
            this.animateRow(result);

            if (guess === this.targetWord) {
                setTimeout(() => {
                    showToast(`恭喜！用了 ${this.currentRow + 1} 次猜出单词！`);
                }, 1500);
                return;
            }

            this.currentRow++;
            this.currentCol = 0;

            if (this.currentRow >= 6) {
                setTimeout(() => {
                    showToast(`游戏结束！答案是: ${this.targetWord}`);
                }, 1500);
            }
        },

        checkGuess(guess) {
            const result = [];
            const targetLetters = this.targetWord.split('');

            // 先检查完全匹配
            for (let i = 0; i < 5; i++) {
                if (guess[i] === targetLetters[i]) {
                    result[i] = 'correct';
                    targetLetters[i] = null;
                }
            }

            // 再检查部分匹配
            for (let i = 0; i < 5; i++) {
                if (result[i]) continue;

                const index = targetLetters.indexOf(guess[i]);
                if (index !== -1) {
                    result[i] = 'present';
                    targetLetters[index] = null;
                } else {
                    result[i] = 'absent';
                }
            }

            return result;
        },

        animateRow(result) {
            for (let i = 0; i < 5; i++) {
                const cell = document.getElementById(`cell-${this.currentRow}-${i}`);
                const key = document.getElementById(`key-${this.guesses[this.currentRow][i].toLowerCase()}`);

                setTimeout(() => {
                    cell.classList.add(result[i]);
                    if (key) key.classList.add(result[i]);
                }, i * 200);
            }
        },

        updateCell(row, col, letter) {
            const cell = document.getElementById(`cell-${row}-${col}`);
            cell.textContent = letter;
        },

        handleKey(e) {
            if (e.key === 'Enter') {
                this.submit();
            } else if (e.key === 'Backspace') {
                this.backspace();
            } else if (/^[a-zA-Z]$/.test(e.key)) {
                this.inputLetter(e.key.toUpperCase());
            }
        },

        render() {
            const gameArea = document.getElementById('game-area');

            const qwerty = [
                ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
                ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
                ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
            ];

            gameArea.innerHTML = `
                <div class="wordle-game">
                    <div class="wordle-grid">
                        ${Array(6).fill(0).map((_, row) => `
                            <div class="wordle-row">
                                ${Array(5).fill(0).map((_, col) => `
                                    <div class="wordle-cell" id="cell-${row}-${col}"></div>
                                `).join('')}
                            </div>
                        `).join('')}
                    </div>
                    <div class="wordle-keyboard">
                        ${qwerty.map(row => `
                            <div class="keyboard-row">
                                ${row.map(key => `
                                    <button class="keyboard-key ${key.length > 1 ? key.toLowerCase() : ''}"
                                            id="key-${key === '⌫' ? 'backspace' : key.toLowerCase()}"
                                            onclick="Games.wordleGame.clickKey('${key}')">
                                        ${key}
                                    </button>
                                `).join('')}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;

            // 绑定键盘事件
            document.addEventListener('keydown', (e) => this.handleKey(e));
        },

        clickKey(key) {
            if (key === 'ENTER') {
                this.submit();
            } else if (key === '⌫') {
                this.backspace();
            } else {
                this.inputLetter(key);
            }
        }
    },

    // 启动游戏
    startGame(gameType) {
        this.currentGame = gameType;
        const modal = document.getElementById('game-modal');
        modal.classList.remove('hidden');

        let success = false;
        switch (gameType) {
            case 'memory':
                success = this.memoryGame.init();
                break;
            case 'speed':
                success = this.speedGame.init();
                break;
            case 'wordle':
                success = this.wordleGame.init();
                break;
        }

        if (!success) {
            this.closeGame();
        }
    },

    // 关闭游戏
    closeGame() {
        const modal = document.getElementById('game-modal');
        modal.classList.add('hidden');

        // 清理
        if (this.memoryGame.timer) {
            clearInterval(this.memoryGame.timer);
        }
        if (this.speedGame.timer) {
            clearInterval(this.speedGame.timer);
        }

        document.removeEventListener('keydown', this.wordleGame.handleKey);

        // 清理新游戏
        if (this.scrambleGame.timer) {
            clearInterval(this.scrambleGame.timer);
        }
        if (this.sortGame.timer) {
            clearInterval(this.sortGame.timer);
        }
        if (this.towerGame.timer) {
            clearInterval(this.towerGame.timer);
        }

        this.currentGame = null;
    },

    // ========== 字母排序游戏 ==========
    scrambleGame: {
        words: [],
        currentIndex: 0,
        currentWord: null,
        scrambledLetters: [],
        score: 0,
        timeLeft: 60,
        timer: null,
        userAnswer: [],

        init() {
            const count = Math.max(5, Math.min(Games.wordCount, 15));
            const words = Games.getFilteredLearnedWords();

            if (words.length < 3) {
                showToast('请先学习至少3个单词');
                return false;
            }

            this.words = words.slice(0, count).sort(() => Math.random() - 0.5);
            this.currentIndex = 0;
            this.score = 0;
            this.timeLeft = 60;
            this.userAnswer = [];

            this.loadWord();
            this.startTimer();
            this.render();
            return true;
        },

        loadWord() {
            if (this.currentIndex >= this.words.length) {
                this.end();
                return;
            }

            this.currentWord = this.words[this.currentIndex];
            this.scrambledLetters = this.shuffleWord(this.currentWord.word);
            this.userAnswer = [];
        },

        shuffleWord(word) {
            const letters = word.split('');
            let shuffled;
            do {
                shuffled = [...letters].sort(() => Math.random() - 0.5);
            } while (shuffled.join('') === word); // 确保打乱后不等于原词
            return shuffled;
        },

        startTimer() {
            this.timer = setInterval(() => {
                this.timeLeft--;
                this.updateTimer();

                if (this.timeLeft <= 0) {
                    this.end();
                }
            }, 1000);
        },

        updateTimer() {
            const timerEl = document.getElementById('scramble-timer');
            if (timerEl) {
                timerEl.textContent = this.timeLeft;
                timerEl.classList.toggle('warning', this.timeLeft <= 10);
            }
        },

        clickLetter(index) {
            if (this.userAnswer.includes(index)) return;

            this.userAnswer.push(index);
            this.updateDisplay();

            // 检查答案
            const currentAnswer = this.userAnswer.map(i => this.scrambledLetters[i]).join('');
            if (currentAnswer === this.currentWord.word) {
                this.score += 10 + Math.max(0, this.timeLeft);
                this.updateScore();
                this.showFeedback(true);
                setTimeout(() => {
                    this.currentIndex++;
                    this.loadWord();
                    this.renderWordArea();
                }, 800);
            }
        },

        removeLetter() {
            if (this.userAnswer.length > 0) {
                this.userAnswer.pop();
                this.updateDisplay();
            }
        },

        updateDisplay() {
            // 更新答案区
            const answerArea = document.getElementById('scramble-answer');
            if (answerArea) {
                answerArea.innerHTML = this.userAnswer.map(i =>
                    `<span class="answer-letter">${this.scrambledLetters[i]}</span>`
                ).join('');
            }

            // 更新字母按钮状态
            this.scrambledLetters.forEach((_, index) => {
                const btn = document.getElementById(`scramble-letter-${index}`);
                if (btn) {
                    btn.classList.toggle('used', this.userAnswer.includes(index));
                }
            });
        },

        showFeedback(isCorrect) {
            const feedback = document.getElementById('scramble-feedback');
            if (feedback) {
                feedback.textContent = isCorrect ? '✅ 正确!' : '❌ 错误!';
                feedback.className = `feedback ${isCorrect ? 'correct' : 'wrong'}`;
                setTimeout(() => {
                    feedback.textContent = '';
                }, 800);
            }
        },

        updateScore() {
            const scoreEl = document.getElementById('scramble-score');
            if (scoreEl) scoreEl.textContent = this.score;
        },

        end() {
            clearInterval(this.timer);

            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="scramble-game scramble-result">
                    <div class="result-icon">🎉</div>
                    <h2>游戏结束!</h2>
                    <div class="result-score">得分: ${this.score}</div>
                    <div class="result-detail">
                        完成单词: ${this.currentIndex} / ${this.words.length}
                    </div>
                    <button class="btn-primary" onclick="Games.startGame('scramble')">再玩一次</button>
                </div>
            `;
        },

        render() {
            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="scramble-game">
                    <div class="scramble-header">
                        <span class="scramble-timer">⏱️ <span id="scramble-timer">${this.timeLeft}</span>s</span>
                        <span class="scramble-score">得分: <span id="scramble-score">0</span></span>
                        <span class="scramble-progress">${this.currentIndex + 1} / ${this.words.length}</span>
                    </div>
                    <div class="scramble-meaning">${this.currentWord?.meaning || ''}</div>
                    <div class="scramble-area" id="scramble-area">
                        ${this.renderWordAreaContent()}
                    </div>
                </div>
            `;
        },

        renderWordArea() {
            const area = document.getElementById('scramble-area');
            if (area) area.innerHTML = this.renderWordAreaContent();
        },

        renderWordAreaContent() {
            if (!this.currentWord) return '';

            return `
                <div class="scramble-answer-area" id="scramble-answer"></div>
                <div class="scramble-letters">
                    ${this.scrambledLetters.map((letter, index) => `
                        <button class="scramble-letter-btn" id="scramble-letter-${index}"
                                onclick="Games.scrambleGame.clickLetter(${index})">
                            ${letter.toUpperCase()}
                        </button>
                    `).join('')}
                </div>
                <div class="scramble-controls">
                    <button class="btn-secondary" onclick="Games.scrambleGame.removeLetter()">← 撤销</button>
                    <button class="btn-secondary" onclick="Games.scrambleGame.skipWord()">跳过</button>
                </div>
                <div class="scramble-feedback" id="scramble-feedback"></div>
            `;
        },

        skipWord() {
            this.currentIndex++;
            this.loadWord();
            this.renderWordArea();
        }
    },

    // ========== 单词分类游戏 ==========
    sortGame: {
        words: [],
        categories: [],
        currentWordIndex: 0,
        correctCount: 0,
        wrongCount: 0,
        timeLeft: 90,
        timer: null,
        sortedWords: {},

        // 分类配置
        categoryConfig: {
            '动物': { icon: '🐱', color: '#f59e0b', tags: ['动物'] },
            '食物': { icon: '🍎', color: '#ef4444', tags: ['水果', '饮品', '食物'] },
            '情感': { icon: '😊', color: '#ec4899', tags: ['情感', '情绪'] },
            '学习': { icon: '📚', color: '#3b82f6', tags: ['学习', '学术'] },
            '地点': { icon: '🏢', color: '#8b5cf6', tags: ['地点', '建筑'] }
        },

        init() {
            const words = Games.getFilteredLearnedWords();

            if (words.length < 5) {
                showToast('请先学习至少5个单词');
                return false;
            }

            // 根据单词标签选择分类
            this.categories = this.detectCategories(words);
            if (this.categories.length < 2) {
                showToast('当前词库单词标签不足，无法分类');
                return false;
            }

            // 筛选有明确分类的单词
            this.words = words.filter(w =>
                this.categories.some(cat =>
                    this.categoryConfig[cat]?.tags.some(tag => w.tags.includes(tag))
                )
            ).slice(0, Math.min(Games.wordCount, 12));

            if (this.words.length < 4) {
                showToast('可分类的单词不足，请先学习更多单词');
                return false;
            }

            this.currentWordIndex = 0;
            this.correctCount = 0;
            this.wrongCount = 0;
            this.timeLeft = 90;
            this.sortedWords = {};
            this.categories.forEach(c => this.sortedWords[c] = []);

            this.startTimer();
            this.render();
            this.showCurrentWord();
            return true;
        },

        detectCategories(words) {
            const foundCategories = [];
            const categoryOrder = ['动物', '食物', '情感', '学习', '地点'];

            for (const cat of categoryOrder) {
                const hasMatch = words.some(w =>
                    this.categoryConfig[cat]?.tags.some(tag => w.tags.includes(tag))
                );
                if (hasMatch) foundCategories.push(cat);
            }

            return foundCategories.slice(0, 3); // 最多3个分类
        },

        startTimer() {
            this.timer = setInterval(() => {
                this.timeLeft--;
                this.updateTimer();

                if (this.timeLeft <= 0) {
                    this.end();
                }
            }, 1000);
        },

        updateTimer() {
            const timerEl = document.getElementById('sort-timer');
            if (timerEl) {
                timerEl.textContent = this.timeLeft;
                timerEl.classList.toggle('warning', this.timeLeft <= 15);
            }
        },

        showCurrentWord() {
            if (this.currentWordIndex >= this.words.length) {
                this.end();
                return;
            }

            const word = this.words[this.currentWordIndex];
            const wordCard = document.getElementById('sort-word-card');
            if (wordCard) {
                wordCard.innerHTML = `
                    <div class="sort-word">${word.word}</div>
                    <div class="sort-phonetic">${word.phonetic}</div>
                `;
                wordCard.classList.remove('sorted');
            }

            // 更新进度
            const progressEl = document.getElementById('sort-progress');
            if (progressEl) {
                progressEl.textContent = `${this.currentWordIndex + 1} / ${this.words.length}`;
            }
        },

        sortToCategory(category) {
            const word = this.words[this.currentWordIndex];
            const isCorrect = this.categoryConfig[category]?.tags.some(tag =>
                word.tags.includes(tag)
            );

            if (isCorrect) {
                this.correctCount++;
                this.sortedWords[category].push(word);
                this.updateCategoryDisplay(category);
                this.showFeedback(true);
            } else {
                this.wrongCount++;
                this.showFeedback(false);
                // 震动效果
                const wordCard = document.getElementById('sort-word-card');
                wordCard?.classList.add('shake');
                setTimeout(() => wordCard?.classList.remove('shake'), 500);
            }

            // 标记已分类
            const wordCard = document.getElementById('sort-word-card');
            if (wordCard) wordCard.classList.add('sorted');

            setTimeout(() => {
                this.currentWordIndex++;
                this.showCurrentWord();
            }, isCorrect ? 400 : 800);
        },

        updateCategoryDisplay(category) {
            const container = document.getElementById(`sort-category-${category}`);
            if (container) {
                const words = this.sortedWords[category];
                container.innerHTML = `
                    <div class="sort-category-header" style="background: ${this.categoryConfig[category].color}">
                        <span class="category-icon">${this.categoryConfig[category].icon}</span>
                        <span class="category-name">${category}</span>
                        <span class="category-count">${words.length}</span>
                    </div>
                    <div class="sort-category-words">
                        ${words.map(w => `<span class="sorted-word">${w.word}</span>`).join('')}
                    </div>
                `;
            }
        },

        showFeedback(isCorrect) {
            const feedback = document.getElementById('sort-feedback');
            if (feedback) {
                feedback.textContent = isCorrect ? '✅ 正确!' : '❌ 错误!';
                feedback.className = `sort-feedback ${isCorrect ? 'correct' : 'wrong'}`;
                setTimeout(() => feedback.textContent = '', 600);
            }
        },

        end() {
            clearInterval(this.timer);

            const accuracy = Math.round((this.correctCount / this.words.length) * 100);

            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="sort-game sort-result">
                    <div class="result-icon">${accuracy >= 70 ? '🎉' : '📚'}</div>
                    <h2>分类完成!</h2>
                    <div class="result-stats">
                        <div class="stat-item">
                            <span class="stat-value correct">${this.correctCount}</span>
                            <span class="stat-label">正确</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-value wrong">${this.wrongCount}</span>
                            <span class="stat-label">错误</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-value">${accuracy}%</span>
                            <span class="stat-label">准确率</span>
                        </div>
                    </div>
                    <button class="btn-primary" onclick="Games.startGame('sort')">再玩一次</button>
                </div>
            `;
        },

        render() {
            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="sort-game">
                    <div class="sort-header">
                        <span class="sort-timer">⏱️ <span id="sort-timer">${this.timeLeft}</span>s</span>
                        <span class="sort-progress" id="sort-progress">1 / ${this.words.length}</span>
                    </div>

                    <div class="sort-word-area">
                        <div class="sort-word-card" id="sort-word-card"></div>
                        <div class="sort-feedback" id="sort-feedback"></div>
                    </div>

                    <div class="sort-categories">
                        ${this.categories.map(cat => `
                            <div class="sort-category-box" id="sort-category-${cat}"
                                 onclick="Games.sortGame.sortToCategory('${cat}')">
                                <div class="sort-category-header" style="background: ${this.categoryConfig[cat].color}">
                                    <span class="category-icon">${this.categoryConfig[cat].icon}</span>
                                    <span class="category-name">${cat}</span>
                                    <span class="category-count">0</span>
                                </div>
                                <div class="sort-category-words"></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    },

    // ========== 单词塔游戏 ==========
    towerGame: {
        words: [],
        currentIndex: 0,
        towerHeight: 0,
        maxHeight: 10,
        lives: 3,
        score: 0,
        timeLeft: 10,
        timer: null,
        isShowingAnswer: false,

        init() {
            const count = Math.max(8, Games.wordCount);
            const words = Games.getFilteredLearnedWords();

            if (words.length < 5) {
                showToast('请先学习至少5个单词');
                return false;
            }

            this.words = words.slice(0, count).sort(() => Math.random() - 0.5);
            this.currentIndex = 0;
            this.towerHeight = 0;
            this.maxHeight = 10;
            this.lives = 3;
            this.score = 0;
            this.timeLeft = 10;
            this.isShowingAnswer = false;

            this.render();
            this.showQuestion();
            return true;
        },

        showQuestion() {
            if (this.currentIndex >= this.words.length || this.towerHeight >= this.maxHeight) {
                this.win();
                return;
            }

            if (this.lives <= 0) {
                this.gameOver();
                return;
            }

            const word = this.words[this.currentIndex];
            this.isShowingAnswer = false;

            // 更新题目
            const questionArea = document.getElementById('tower-question');
            if (questionArea) {
                questionArea.innerHTML = `
                    <div class="tower-meaning">${word.meaning}</div>
                    <div class="tower-phonetic">${word.phonetic}</div>
                `;
            }

            // 生成选项
            const options = this.generateOptions(word);
            const optionsArea = document.getElementById('tower-options');
            if (optionsArea) {
                optionsArea.innerHTML = options.map((opt, idx) => `
                    <button class="tower-option" onclick="Games.towerGame.answer('${opt.word}', ${opt.isCorrect})">
                        ${opt.word}
                    </button>
                `).join('');
            }

            // 开始计时
            this.startTimer();
        },

        generateOptions(correctWord) {
            const options = [{ word: correctWord.word, isCorrect: true }];
            const otherWords = this.words.filter(w => w.word !== correctWord.word);

            while (options.length < 4 && otherWords.length > 0) {
                const randomIdx = Math.floor(Math.random() * otherWords.length);
                const word = otherWords.splice(randomIdx, 1)[0];
                options.push({ word: word.word, isCorrect: false });
            }

            return options.sort(() => Math.random() - 0.5);
        },

        startTimer() {
            clearInterval(this.timer);
            this.timeLeft = 10;
            this.updateTimer();

            this.timer = setInterval(() => {
                this.timeLeft--;
                this.updateTimer();

                if (this.timeLeft <= 0) {
                    this.answer('', false);
                }
            }, 1000);
        },

        updateTimer() {
            const timerEl = document.getElementById('tower-timer');
            const timerBar = document.getElementById('tower-timer-bar');

            if (timerEl) timerEl.textContent = this.timeLeft;
            if (timerBar) {
                const percent = (this.timeLeft / 10) * 100;
                timerBar.style.width = `${percent}%`;
                timerBar.classList.toggle('warning', this.timeLeft <= 3);
            }
        },

        answer(selectedWord, isCorrect) {
            clearInterval(this.timer);

            // 显示正确答案
            document.querySelectorAll('.tower-option').forEach(btn => {
                const word = this.words[this.currentIndex];
                btn.disabled = true;
                if (btn.textContent.trim() === word.word) {
                    btn.classList.add('correct');
                } else if (btn.textContent.trim() === selectedWord && !isCorrect) {
                    btn.classList.add('wrong');
                }
            });

            setTimeout(() => {
                if (isCorrect) {
                    this.towerHeight++;
                    this.score += 10 + this.timeLeft;
                    this.updateTower();
                    this.updateScore();
                } else {
                    this.lives--;
                    this.shakeTower();
                    this.updateLives();

                    if (this.lives <= 0) {
                        this.gameOver();
                        return;
                    }
                }

                this.currentIndex++;
                this.showQuestion();
            }, 1000);
        },

        updateTower() {
            const tower = document.getElementById('tower-blocks');
            if (tower) {
                tower.innerHTML = '';
                for (let i = 0; i < this.towerHeight; i++) {
                    const block = document.createElement('div');
                    block.className = 'tower-block-filled';
                    block.style.background = `hsl(${200 + i * 15}, 70%, 50%)`;
                    tower.appendChild(block);
                }
            }

            // 更新高度文字
            const heightEl = document.getElementById('tower-height');
            if (heightEl) {
                heightEl.textContent = `${this.towerHeight} / ${this.maxHeight}`;
            }
        },

        shakeTower() {
            const tower = document.querySelector('.tower-visual');
            if (tower) {
                tower.classList.add('shake');
                setTimeout(() => tower.classList.remove('shake'), 500);
            }
        },

        updateLives() {
            const livesEl = document.getElementById('tower-lives');
            if (livesEl) {
                livesEl.innerHTML = '❤️'.repeat(this.lives) + '🖤'.repeat(3 - this.lives);
            }
        },

        updateScore() {
            const scoreEl = document.getElementById('tower-score');
            if (scoreEl) scoreEl.textContent = this.score;
        },

        win() {
            clearInterval(this.timer);

            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="tower-game tower-result victory">
                    <div class="result-icon">🏆</div>
                    <h2>恭喜通关!</h2>
                    <div class="tower-final">塔高: ${this.towerHeight} 层</div>
                    <div class="result-score">得分: ${this.score}</div>
                    <button class="btn-primary" onclick="Games.startGame('tower')">再玩一次</button>
                </div>
            `;
        },

        gameOver() {
            clearInterval(this.timer);

            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="tower-game tower-result gameover">
                    <div class="result-icon">💥</div>
                    <h2>塔倒了!</h2>
                    <div class="tower-final">塔高: ${this.towerHeight} 层</div>
                    <div class="result-score">得分: ${this.score}</div>
                    <button class="btn-primary" onclick="Games.startGame('tower')">再试一次</button>
                </div>
            `;
        },

        render() {
            const gameArea = document.getElementById('game-area');
            gameArea.innerHTML = `
                <div class="tower-game">
                    <div class="tower-header">
                        <span class="tower-lives" id="tower-lives">❤️❤️❤️</span>
                        <span class="tower-score">得分: <span id="tower-score">0</span></span>
                        <span class="tower-height-display">高度: <span id="tower-height">0 / ${this.maxHeight}</span></span>
                    </div>

                    <div class="tower-visual">
                        <div class="tower-blocks" id="tower-blocks"></div>
                        <div class="tower-base"></div>
                    </div>

                    <div class="tower-timer-bar-container">
                        <div class="tower-timer-bar" id="tower-timer-bar"></div>
                    </div>

                    <div class="tower-question-area">
                        <div class="tower-timer">⏱️ <span id="tower-timer">10</span>s</div>
                        <div class="tower-question" id="tower-question"></div>
                        <div class="tower-options" id="tower-options"></div>
                    </div>
                </div>
            `;

            this.updateTower();
        }
    },

    // 启动游戏
    startGame(gameType) {
        this.currentGame = gameType;
        const modal = document.getElementById('game-modal');
        modal.classList.remove('hidden');

        let success = false;
        switch (gameType) {
            case 'memory':
                success = this.memoryGame.init();
                break;
            case 'speed':
                success = this.speedGame.init();
                break;
            case 'wordle':
                success = this.wordleGame.init();
                break;
            case 'scramble':
                success = this.scrambleGame.init();
                break;
            case 'sort':
                success = this.sortGame.init();
                break;
            case 'tower':
                success = this.towerGame.init();
                break;
        }

        if (!success) {
            this.closeGame();
        }
    },

    // 关闭游戏
    closeGame() {
        const modal = document.getElementById('game-modal');
        modal.classList.add('hidden');

        // 清理
        if (this.memoryGame.timer) {
            clearInterval(this.memoryGame.timer);
        }
        if (this.speedGame.timer) {
            clearInterval(this.speedGame.timer);
        }

        document.removeEventListener('keydown', this.wordleGame.handleKey);

        // 清理新游戏
        if (this.scrambleGame.timer) {
            clearInterval(this.scrambleGame.timer);
        }
        if (this.sortGame.timer) {
            clearInterval(this.sortGame.timer);
        }
        if (this.towerGame.timer) {
            clearInterval(this.towerGame.timer);
        }

        this.currentGame = null;
    }
};

// 绑定关闭按钮
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('close-game')?.addEventListener('click', () => {
        Games.closeGame();
    });
});
