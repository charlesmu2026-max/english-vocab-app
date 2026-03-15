// 主应用程序逻辑

const App = {
    currentPage: 'learn',
    currentWord: null,
    reviewQueue: [],
    reviewIndex: 0,
    reviewMode: null, // 'pronunciation', 'en-to-cn', 'cn-to-en'
    currentReviewWord: null,
    reviewTimer: null,
    reviewTimeLeft: 10,
    hardWordsTimer: null,
    hardWordsTimeLeft: 10,

    // 学习数量设置
    learnCount: 0,       // 本次学习计数
    learnCountTarget: 10, // 学习新词目标数量
    reviewCountTarget: 10, // 复习目标数量
    hardWordsCountTarget: 10, // 难词挑战目标数量
    testCountTarget: 10,  // 测试目标数量
    gamesCountTarget: 8,  // 游戏单词数量

    // 多步骤学习状态
    currentLearnStep: 1,  // 当前学习步骤 1-3
    currentLearnChoices: [], // 当前单词的选择题选项
    sessionLearnedWords: [], // 本次会话已学单词列表（用于学习后测试）

    // 初始化应用
    init() {
        this.updateStats();
        this.initWordBankSelectors();
        this.loadNewWord();
        this.setupEventListeners();
        this.loadSettings();
        this.updateReviewBadge();
        this.updateHardWordsBadge();

        // 更新连续学习天数
        Storage.updateStreak();

        // 初始化语音
        Speech.init();
    },

    // 初始化词库选择器
    initWordBankSelectors() {
        // 获取所有子库
        const subLibraries = getSubLibraries();

        // 为每个页面初始化词库选择器
        ['learn', 'test', 'games'].forEach(page => {
            const select = document.getElementById(`${page}-wordbank-select`);
            const optgroup = document.getElementById(`${page}-sublibrary-group`);

            if (optgroup && subLibraries.length > 0) {
                optgroup.innerHTML = subLibraries.map(sub =>
                    `<option value="sub:${sub.id}">${sub.name}</option>`
                ).join('');
            }

            // 添加选择事件监听
            if (select) {
                select.addEventListener('change', () => {
                    this.currentWordBank = select.value;

                    // 根据页面刷新内容
                    if (page === 'learn') {
                        this.loadNewWord();
                    } else if (page === 'test') {
                        // 测试模式选择页面，不需要立即刷新
                    } else if (page === 'games') {
                        // 游戏页面，不需要立即刷新
                    }

                    // 保存当前选择的词库到App状态
                    this.currentWordBank = select.value;

                    // 更新各页面的单词数量信息
                    this.updateWordCountInfo();
                });
            }
        });

        // 初始化单词数量信息
        this.updateWordCountInfo();

        // 同步三个选择器的值
        const syncSelectors = (sourceId) => {
            const source = document.getElementById(sourceId);
            if (source) {
                ['learn-wordbank-select', 'test-wordbank-select', 'games-wordbank-select'].forEach(id => {
                    if (id !== sourceId) {
                        const target = document.getElementById(id);
                        if (target) target.value = source.value;
                    }
                });
                this.currentWordBank = source.value;
            }
        };

        ['learn-wordbank-select', 'test-wordbank-select', 'games-wordbank-select'].forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.addEventListener('change', () => syncSelectors(id));
            }
        });
    },

    // 获取当前词库过滤的单词列表
    getFilteredWords() {
        const wordBank = this.currentWordBank || 'all';

        if (wordBank.startsWith('sub:')) {
            // 子词库
            const subLibraryId = wordBank.substring(4);
            return getWordsBySubLibrary(subLibraryId);
        } else if (wordBank !== 'all') {
            // 难度级别
            return getWordsByLevel(wordBank);
        }

        // 全部词库
        return WORDS_DATABASE;
    },

    // 设置事件监听
    setupEventListeners() {
        // 导航切换
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => this.switchPage(item.dataset.page));
        });

        // 步骤1：播放发音
        document.getElementById('play-audio-step1').addEventListener('click', (e) => {
            e.stopPropagation();
            this.playCurrentWord();
        });

        // 步骤1：显示提示按钮
        document.getElementById('btn-show-hint').addEventListener('click', () => {
            this.showMemoryHint();
        });

        // 步骤1：进入步骤2
        document.getElementById('btn-to-step2').addEventListener('click', () => {
            this.goToStep2();
        });

        // 步骤3：检查填空答案
        document.getElementById('btn-check-fill').addEventListener('click', () => {
            this.checkFillAnswer();
        });

        // 步骤3：标记单词掌握状态
        document.getElementById('btn-mark-hard').addEventListener('click', () => {
            this.completeWordLearning(false);
        });
        document.getElementById('btn-mark-easy').addEventListener('click', () => {
            this.completeWordLearning(true);
        });

        // 学习完成：开始测试
        document.getElementById('btn-start-test').addEventListener('click', () => {
            this.startPostLearnTest();
        });

        // 学习完成：跳过测试
        document.getElementById('btn-skip-test').addEventListener('click', () => {
            this.skipPostLearnTest();
        });

        document.getElementById('review-play-audio').addEventListener('click', () => {
            this.playReviewWord();
        });

        // 复习模式选择
        document.querySelectorAll('.review-modes .mode-card').forEach(card => {
            card.addEventListener('click', () => this.selectReviewMode(card.dataset.reviewMode));
        });

        // 复习按钮
        document.getElementById('btn-show-answer').addEventListener('click', () => this.showReviewAnswer());
        document.getElementById('review-btn-hard').addEventListener('click', () => this.reviewWord(false));
        document.getElementById('review-btn-easy').addEventListener('click', () => this.reviewWord(true));
        document.getElementById('review-btn-next').addEventListener('click', () => this.nextReviewQuestion());

        // 切换复习模式
        document.getElementById('btn-change-mode').addEventListener('click', () => {
            this.clearReviewTimer();
            document.getElementById('review-modes').classList.remove('hidden');
            document.getElementById('review-container').classList.add('hidden');
        });

        // 读音模式播放按钮
        document.getElementById('review-play-pronunciation').addEventListener('click', () => {
            if (this.currentReviewWord) {
                const settings = Storage.getSettings();
                Speech.speak(this.currentReviewWord.word, settings.accent);
            }
        });

        // 难词挑战按钮
        document.getElementById('hard-btn-show').addEventListener('click', () => this.showHardWordAnswer());
        document.getElementById('hard-btn-wrong').addEventListener('click', () => this.answerHardWord(false));
        document.getElementById('hard-btn-correct').addEventListener('click', () => this.answerHardWord(true));
        document.getElementById('hard-play-audio').addEventListener('click', () => this.playHardWord());
        document.getElementById('hard-spelling-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.checkHardSpelling();
            }
        });

        // 拼写输入
        document.getElementById('spelling-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.checkSpelling();
            }
        });

        // 测试模式选择
        document.querySelectorAll('.mode-card').forEach(card => {
            card.addEventListener('click', () => this.startTest(card.dataset.mode));
        });

        // 游戏开始
        document.querySelectorAll('.game-card .btn-play').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const gameType = btn.closest('.game-card').dataset.game;
                // 设置当前词库和单词数量
                Games.setWordBank(this.currentWordBank);
                Games.setWordCount(this.getGamesCountTarget());
                Games.startGame(gameType);
            });
        });

        // 单词列表筛选
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderWordList(btn.dataset.filter);
            });
        });

        // 设置 - 数字输入
        document.querySelectorAll('.number-input').forEach(container => {
            const input = container.querySelector('input');
            const btnDecrease = container.querySelector('.btn-decrease');
            const btnIncrease = container.querySelector('.btn-increase');

            btnDecrease.addEventListener('click', () => {
                const min = parseInt(input.min);
                input.value = Math.max(min, parseInt(input.value) - 5);
                this.saveSettings();
            });

            btnIncrease.addEventListener('click', () => {
                const max = parseInt(input.max);
                input.value = Math.min(max, parseInt(input.value) + 5);
                this.saveSettings();
            });

            input.addEventListener('change', () => this.saveSettings());
        });

        // 设置 - 开关和选择
        document.getElementById('auto-play').addEventListener('change', () => this.saveSettings());
        document.getElementById('accent-select').addEventListener('change', () => this.saveSettings());
        document.getElementById('level-select').addEventListener('change', () => this.saveSettings());

        // 数据导出导入
        document.getElementById('btn-export').addEventListener('click', () => this.exportData());
        document.getElementById('btn-import').addEventListener('change', (e) => this.importData(e));
        document.getElementById('btn-reset').addEventListener('click', () => this.resetData());

        // 测试重新开始
        document.getElementById('btn-restart-test').addEventListener('click', () => {
            document.getElementById('test-summary').classList.add('hidden');
            document.querySelector('.test-modes').classList.remove('hidden');
        });

        document.getElementById('btn-back-modes').addEventListener('click', () => {
            document.getElementById('test-summary').classList.add('hidden');
            document.querySelector('.test-modes').classList.remove('hidden');
        });
    },

    // 调整学习数量
    adjustLearnCount(delta) {
        const input = document.getElementById('learn-count-input');
        let value = parseInt(input.value) + delta;
        value = Math.max(1, Math.min(50, value));
        input.value = value;
        this.learnCountTarget = value;
    },

    // 调整复习数量
    adjustReviewCount(delta) {
        const input = document.getElementById('review-count-input');
        let value = parseInt(input.value) + delta;
        value = Math.max(1, Math.min(50, value));
        input.value = value;
        this.reviewCountTarget = value;
    },

    // 调整难词挑战数量
    adjustHardWordsCount(delta) {
        const input = document.getElementById('hardwords-count-input');
        let value = parseInt(input.value) + delta;
        value = Math.max(1, Math.min(30, value));
        input.value = value;
        this.hardWordsCountTarget = value;
    },

    // 调整测试数量
    adjustTestCount(delta) {
        const input = document.getElementById('test-count-input');
        let value = parseInt(input.value) + delta;
        value = Math.max(5, Math.min(30, value));
        input.value = value;
        this.testCountTarget = value;
    },

    // 调整游戏单词数量
    adjustGameCount(delta) {
        const input = document.getElementById('games-count-input');
        let value = parseInt(input.value) + delta;
        value = Math.max(4, Math.min(16, value));
        input.value = value;
        this.gamesCountTarget = value;
        // 同步更新Games模块的数量
        Games.setWordCount(value);
    },

    // 获取当前学习新词目标数量
    getLearnCountTarget() {
        const input = document.getElementById('learn-count-input');
        return input ? parseInt(input.value) : this.learnCountTarget;
    },

    // 获取当前复习目标数量
    getReviewCountTarget() {
        const input = document.getElementById('review-count-input');
        return input ? parseInt(input.value) : this.reviewCountTarget;
    },

    // 获取当前难词挑战目标数量
    getHardWordsCountTarget() {
        const input = document.getElementById('hardwords-count-input');
        return input ? parseInt(input.value) : this.hardWordsCountTarget;
    },

    // 获取当前测试目标数量
    getTestCountTarget() {
        const input = document.getElementById('test-count-input');
        return input ? parseInt(input.value) : this.testCountTarget;
    },

    // 获取当前游戏单词数量
    getGamesCountTarget() {
        const input = document.getElementById('games-count-input');
        return input ? parseInt(input.value) : this.gamesCountTarget;
    },

    // 更新各页面的单词数量信息
    updateWordCountInfo() {
        const userData = Storage.getUserData();
        const wordBank = this.currentWordBank || 'all';

        // 获取过滤后的单词列表（全部）
        let filteredWords = this.getFilteredWords();
        const totalWords = filteredWords.length;

        // 1. 学习新词页面 - 计算剩余可学单词（未学习的）
        const learnedWords = userData.learnedWords || [];
        const remainingWords = filteredWords.filter(w => !learnedWords.includes(w.word)).length;

        const learnTotalEl = document.getElementById('learn-total-words');
        const learnRemainingEl = document.getElementById('learn-remaining-words');
        if (learnTotalEl) learnTotalEl.textContent = totalWords;
        if (learnRemainingEl) learnRemainingEl.textContent = remainingWords;

        // 2. 复习页面 - 计算可复习单词（已学习且需要复习的）
        const now = new Date();
        const reviewableWords = Object.entries(userData.wordStatus || {})
            .filter(([wordId, status]) => {
                if (status.mastered) return false;
                if (!status.nextReview) return true;
                return new Date(status.nextReview) <= now;
            })
            .filter(([wordId]) => {
                // 检查单词是否在选定词库中
                const word = WORDS_DATABASE.find(w => w.word === wordId);
                if (!word) return false;
                if (wordBank === 'all') return true;
                if (wordBank.startsWith('sub:')) {
                    return word.subLibrary === wordBank.substring(4);
                }
                return word.level === wordBank;
            }).length;

        const reviewAvailableEl = document.getElementById('review-available-words');
        if (reviewAvailableEl) reviewAvailableEl.textContent = reviewableWords;

        // 3. 难词挑战页面 - 显示难词总数
        const hardWords = Storage.getHardWords ? Storage.getHardWords() : [];
        const hardWordsFiltered = hardWords.filter(wordId => {
            const word = WORDS_DATABASE.find(w => w.word === wordId);
            if (!word) return false;
            if (wordBank === 'all') return true;
            if (wordBank.startsWith('sub:')) {
                return word.subLibrary === wordBank.substring(4);
            }
            return word.level === wordBank;
        }).length;

        const hardTotalEl = document.getElementById('hardwords-total-count-display');
        if (hardTotalEl) hardTotalEl.textContent = hardWordsFiltered;

        // 4. 测试页面和游戏页面 - 显示已学单词数
        const learnedInBank = filteredWords.filter(w => learnedWords.includes(w.word)).length;

        const testLearnedEl = document.getElementById('test-learned-count-display');
        const testAvailableEl = document.getElementById('test-available-count');
        if (testLearnedEl) testLearnedEl.textContent = learnedInBank;
        if (testAvailableEl) testAvailableEl.textContent = learnedInBank >= 4 ? learnedInBank : '单词不足';

        const gamesLearnedEl = document.getElementById('games-learned-count-display');
        const gamesAvailableEl = document.getElementById('games-available-count');
        if (gamesLearnedEl) gamesLearnedEl.textContent = learnedInBank;
        if (gamesAvailableEl) gamesAvailableEl.textContent = learnedInBank >= 4 ? learnedInBank : '单词不足';
    },

    // 切换页面
    switchPage(page) {
        // 如果离开复习页面，清理计时器和模式
        if (this.currentPage === 'review' && page !== 'review') {
            this.clearReviewTimer();
            this.reviewMode = null;
        }

        // 如果离开难词挑战页面，清理计时器
        if (this.currentPage === 'hard-words' && page !== 'hard-words') {
            this.clearHardWordsTimer();
        }

        // 更新导航
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === page);
        });

        // 更新页面
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });
        document.getElementById(`page-${page}`).classList.add('active');

        this.currentPage = page;

        // 页面特定逻辑
        if (page === 'review') {
            this.initReview();
        } else if (page === 'hard-words') {
            this.initHardWords();
        } else if (page === 'progress') {
            this.renderProgress();
        }

        // 更新单词数量信息
        this.updateWordCountInfo();
    },

    // 更新统计
    updateStats() {
        const stats = Storage.getLearningStats();
        const userData = Storage.getUserData();

        document.getElementById('learned-count').textContent = stats.totalLearned;
        document.getElementById('total-count').textContent = WORDS_DATABASE.length;

        document.getElementById('stat-total-learned').textContent = stats.totalLearned;
        document.getElementById('stat-streak').textContent = stats.streak;
        document.getElementById('stat-today').textContent = stats.todayNew;
        document.getElementById('stat-accuracy').textContent = stats.accuracy + '%';
    },

    // 更新复习徽章
    updateReviewBadge() {
        const reviewWords = Algorithm.getReviewQueue();
        const badge = document.getElementById('review-count');
        badge.textContent = reviewWords.length;
        badge.style.display = reviewWords.length > 0 ? 'block' : 'none';
    },

    // 加载新单词 - 多步骤学习
    loadNewWord() {
        const filteredWords = this.getFilteredWords();
        const words = Algorithm.getRecommendedWordsFromSet(filteredWords, 1);

        if (words.length === 0) {
            showToast('该词库下没有更多新单词了！');
            return;
        }

        this.currentWord = words[0];
        this.currentLearnStep = 1;
        this.sessionLearnedWords.push(this.currentWord);
        this.initLearnStep1();

        // 更新单词数量信息
        this.updateWordCountInfo();
    },

    // ========== 多步骤学习流程 ==========

    // 步骤1: 初识 - 显示单词和记忆辅助
    initLearnStep1() {
        const word = this.currentWord;
        if (!word) return;

        // 显示步骤1，隐藏其他步骤
        this.showLearnStep(1);

        // 填充步骤1内容
        document.getElementById('word-text-step1').textContent = word.word;
        document.getElementById('word-phonetic-step1').textContent = word.phonetic;
        document.getElementById('word-level').textContent = getLevelName(word.level);
        document.getElementById('word-level').style.background = getLevelColor(word.level);

        // 隐藏记忆辅助区（等待用户点击查看）
        document.getElementById('memory-associations').classList.add('hidden');
        document.getElementById('root-section').classList.add('hidden');
        document.getElementById('tip-section').classList.add('hidden');

        // 自动播放发音
        const settings = Storage.getSettings();
        if (settings.autoPlay) {
            setTimeout(() => this.playCurrentWord(), 300);
        }
    },

    // 显示记忆提示
    showMemoryHint() {
        const word = this.currentWord;
        const associations = getWordAssociations(word.word);

        const memorySection = document.getElementById('memory-associations');
        memorySection.classList.remove('hidden');

        // 显示词根
        if (associations.root) {
            document.getElementById('root-text').textContent =
                `${associations.root.root} = ${associations.root.meaning} [${associations.root.origin}]`;
            document.getElementById('root-section').classList.remove('hidden');
        }

        // 显示记忆技巧
        if (associations.memoryTip) {
            document.getElementById('tip-text').textContent = associations.memoryTip;
            document.getElementById('tip-section').classList.remove('hidden');
        }

        // 如果没有记忆辅助信息，显示提示
        if (!associations.root && !associations.memoryTip) {
            document.getElementById('tip-text').textContent = '暂无记忆技巧，尝试用联想记忆法：将单词与熟悉的事物联系起来';
            document.getElementById('tip-section').classList.remove('hidden');
        }
    },

    // 进入步骤2
    goToStep2() {
        this.currentLearnStep = 2;
        this.showLearnStep(2);
        this.initStep2Choices();
    },

    // 步骤2: 生成选择题
    initStep2Choices() {
        const word = this.currentWord;
        const options = this.generateDistractors(word, 3);
        options.push(word.meaning);
        this.currentLearnChoices = options.sort(() => Math.random() - 0.5);

        document.getElementById('verify-word').textContent = word.word;
        document.getElementById('verify-phonetic').textContent = word.phonetic;

        const optionsContainer = document.getElementById('choice-options');
        optionsContainer.innerHTML = this.currentLearnChoices.map((option, index) => `
            <button class="choice-option" data-choice="${option}" onclick="App.checkStep2Answer('${option}')">
                <span class="choice-label">${String.fromCharCode(65 + index)}</span>
                <span class="choice-text">${option}</span>
            </button>
        `).join('');
    },

    // 生成干扰项
    generateDistractors(targetWord, count) {
        const distractors = [];
        const allWords = WORDS_DATABASE.filter(w => w.word !== targetWord.word);

        while (distractors.length < count && allWords.length > 0) {
            const randomWord = allWords[Math.floor(Math.random() * allWords.length)];
            if (!distractors.includes(randomWord.meaning)) {
                distractors.push(randomWord.meaning);
            }
        }

        return distractors.slice(0, count);
    },

    // 检查步骤2答案
    checkStep2Answer(selectedMeaning) {
        const isCorrect = selectedMeaning === this.currentWord.meaning;

        // 标记选项状态
        document.querySelectorAll('.choice-option').forEach(btn => {
            const choice = btn.dataset.choice;
            btn.classList.add(choice === this.currentWord.meaning ? 'correct' : 'wrong');
            btn.disabled = true;
        });

        // 延迟进入步骤3
        setTimeout(() => {
            this.goToStep3();
        }, isCorrect ? 800 : 1500);
    },

    // 进入步骤3
    goToStep3() {
        this.currentLearnStep = 3;
        this.showLearnStep(3);
        this.initStep3FillBlank();
    },

    // 步骤3: 例句填空
    initStep3FillBlank() {
        const word = this.currentWord;
        const associations = getWordAssociations(word.word);

        document.getElementById('consolidate-word').textContent = word.word;
        document.getElementById('consolidate-meaning-text').textContent = word.meaning;

        // 生成带空白的例句
        const exampleText = word.example;
        const wordRegex = new RegExp(`\\b${word.word}\\b`, 'gi');
        const blankExample = exampleText.replace(wordRegex, '______');

        document.getElementById('fill-example').innerHTML = `
            <p class="example-blank">${blankExample}</p>
            <p class="example-translation">${word.exampleCn}</p>
        `;

        // 重置输入区
        const input = document.getElementById('fill-input');
        input.value = '';
        input.classList.remove('correct', 'wrong');
        document.getElementById('fill-feedback').classList.add('hidden');
        document.getElementById('btn-check-fill').disabled = false;

        // 显示联想记忆
        this.displayFullAssociations(associations);
    },

    // 显示完整联想记忆
    displayFullAssociations(associations) {
        // 同义词
        if (associations.synonyms && associations.synonyms.length > 0) {
            document.getElementById('synonyms-content').textContent = associations.synonyms.join(', ');
            document.getElementById('assoc-synonyms').classList.remove('hidden');
        } else {
            document.getElementById('assoc-synonyms').classList.add('hidden');
        }

        // 反义词
        if (associations.antonyms && associations.antonyms.length > 0) {
            document.getElementById('antonyms-content').textContent = associations.antonyms.join(', ');
            document.getElementById('assoc-antonyms').classList.remove('hidden');
        } else {
            document.getElementById('assoc-antonyms').classList.add('hidden');
        }
    },

    // 检查填空答案
    checkFillAnswer() {
        const input = document.getElementById('fill-input');
        const userAnswer = input.value.trim().toLowerCase();
        const correctAnswer = this.currentWord.word.toLowerCase();

        const isCorrect = userAnswer === correctAnswer;

        input.classList.add(isCorrect ? 'correct' : 'wrong');

        const feedback = document.getElementById('fill-feedback');
        feedback.textContent = isCorrect ? '✅ 正确！' : `❌ 正确答案是: ${this.currentWord.word}`;
        feedback.classList.remove('hidden');

        document.getElementById('btn-check-fill').disabled = true;
    },

    // 显示学习步骤
    showLearnStep(step) {
        // 更新步骤指示器
        document.querySelectorAll('.step').forEach(el => {
            const stepNum = parseInt(el.dataset.step);
            el.classList.remove('active', 'completed');
            if (stepNum === step) {
                el.classList.add('active');
            } else if (stepNum < step) {
                el.classList.add('completed');
            }
        });

        // 显示对应步骤内容
        for (let i = 1; i <= 3; i++) {
            document.getElementById(`step-${i}`).classList.toggle('hidden', i !== step);
        }
    },

    // 完成单词学习
    completeWordLearning(known) {
        if (!this.currentWord) return;

        // 添加到已学
        Storage.addLearnedWord(this.currentWord);
        Storage.updateWordStatus(this.currentWord, known);

        // 增加学习计数
        this.learnCount++;
        const target = this.getLearnCountTarget();

        // 检查是否完成目标
        if (this.learnCount >= target) {
            this.showLearnComplete();
        } else {
            // 显示进度并加载下一个
            const remaining = target - this.learnCount;
            showToast(known ? `已掌握！还剩 ${remaining} 个单词` : `已标记，还剩 ${remaining} 个单词`, 1500);

            setTimeout(() => {
                this.loadNewWord();
                this.updateStats();
                this.updateReviewBadge();
            }, 500);
        }
    },

    // 显示学习完成界面
    showLearnComplete() {
        this.showLearnStep(0); // 隐藏所有步骤
        document.getElementById('step-complete').classList.remove('hidden');
        document.getElementById('completion-summary').textContent =
            `已完成 ${this.learnCount} 个单词学习目标`;
    },

    // 开始学习后测试
    startPostLearnTest() {
        // 进入测试模式，测试本次学习的单词
        this.initPostLearnTest();
    },

    // 初始化学习后测试
    initPostLearnTest() {
        if (this.sessionLearnedWords.length === 0) return;

        // 隐藏完成界面，显示测试界面
        document.getElementById('step-complete').classList.add('hidden');

        // 创建测试容器（如果不存在）
        let testContainer = document.getElementById('post-learn-test');
        if (!testContainer) {
            testContainer = document.createElement('div');
            testContainer.id = 'post-learn-test';
            testContainer.className = 'learn-step-container';
            document.querySelector('#page-learn .word-card-container').appendChild(testContainer);
        }

        // 准备测试题目（混合测试）
        const testWords = this.sessionLearnedWords.slice(-10); // 最多测试最近10个
        this.postLearnTestData = {
            words: testWords,
            currentIndex: 0,
            correctCount: 0
        };

        this.renderPostLearnTestQuestion();
        testContainer.classList.remove('hidden');
    },

    // 渲染学习后测试题目
    renderPostLearnTestQuestion() {
        const testData = this.postLearnTestData;
        const word = testData.words[testData.currentIndex];
        const container = document.getElementById('post-learn-test');

        // 随机选择测试类型
        const testType = Math.random() > 0.5 ? 'choice' : 'spelling';

        if (testType === 'choice') {
            // 看单词选释义
            const options = this.generateDistractors(word, 3);
            options.push(word.meaning);
            const shuffled = options.sort(() => Math.random() - 0.5);

            container.innerHTML = `
                <div class="test-question">
                    <p class="test-progress">测试 ${testData.currentIndex + 1} / ${testData.words.length}</p>
                    <h3 class="test-word">${word.word}</h3>
                    <p class="test-phonetic">${word.phonetic}</p>
                    <p class="test-instruction">选择正确的释义：</p>
                    <div class="test-options">
                        ${shuffled.map((opt, idx) => `
                            <button class="test-option-btn" onclick="App.checkPostLearnAnswer('${opt}', '${word.meaning}')">
                                ${String.fromCharCode(65 + idx)}. ${opt}
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
        } else {
            // 看释义拼写
            container.innerHTML = `
                <div class="test-question">
                    <p class="test-progress">测试 ${testData.currentIndex + 1} / ${testData.words.length}</p>
                    <p class="test-meaning">${word.meaning}</p>
                    <p class="test-instruction">请输入对应的单词：</p>
                    <div class="test-input-area">
                        <input type="text" class="test-input" id="postlearn-input" placeholder="输入单词" autocomplete="off">
                        <button class="btn-primary" onclick="App.checkPostLearnSpelling('${word.word}')">提交</button>
                    </div>
                </div>
            `;

            // 绑定回车键
            setTimeout(() => {
                const input = document.getElementById('postlearn-input');
                if (input) {
                    input.focus();
                    input.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            this.checkPostLearnSpelling(word.word);
                        }
                    });
                }
            }, 100);
        }
    },

    // 检查学习后测试答案（选择题）
    checkPostLearnAnswer(selected, correct) {
        const isCorrect = selected === correct;
        if (isCorrect) this.postLearnTestData.correctCount++;

        // 显示结果
        document.querySelectorAll('.test-option-btn').forEach(btn => {
            btn.disabled = true;
            if (btn.textContent.includes(correct)) {
                btn.classList.add('correct');
            } else if (btn.textContent.includes(selected) && !isCorrect) {
                btn.classList.add('wrong');
            }
        });

        this.nextPostLearnQuestion();
    },

    // 检查学习后测试答案（拼写）
    checkPostLearnSpelling(correctWord) {
        const input = document.getElementById('postlearn-input');
        const userAnswer = input.value.trim().toLowerCase();
        const isCorrect = userAnswer === correctWord.toLowerCase();

        if (isCorrect) {
            this.postLearnTestData.correctCount++;
            input.classList.add('correct');
        } else {
            input.classList.add('wrong');
            showToast(`正确答案是: ${correctWord}`, 2000);
        }

        this.nextPostLearnQuestion();
    },

    // 下一题
    nextPostLearnQuestion() {
        setTimeout(() => {
            this.postLearnTestData.currentIndex++;

            if (this.postLearnTestData.currentIndex >= this.postLearnTestData.words.length) {
                this.showPostLearnResult();
            } else {
                this.renderPostLearnTestQuestion();
            }
        }, 1500);
    },

    // 显示学习后测试结果
    showPostLearnResult() {
        const testData = this.postLearnTestData;
        const percentage = Math.round((testData.correctCount / testData.words.length) * 100);

        let message = '';
        if (percentage >= 90) message = '太棒了！完美掌握！🎉';
        else if (percentage >= 70) message = '很好！继续加油！👍';
        else if (percentage >= 50) message = '还可以，继续努力！💪';
        else message = '需要多加练习哦！📚';

        const container = document.getElementById('post-learn-test');
        container.innerHTML = `
            <div class="test-result">
                <div class="result-icon">${percentage >= 70 ? '🎉' : '📚'}</div>
                <h2>测试完成！</h2>
                <p class="result-message">${message}</p>
                <div class="result-score">
                    <span class="score-correct">${testData.correctCount}</span>
                    <span class="score-total">/ ${testData.words.length}</span>
                    <span class="score-percent">(${percentage}%)</span>
                </div>
                <div class="result-actions">
                    <button class="btn-outline" onclick="App.resetLearnSession()">继续学习新词</button>
                    <button class="btn-primary" onclick="App.switchPage('review')">去复习</button>
                </div>
            </div>
        `;

        // 更新统计
        Storage.updateTestStats(testData.correctCount, testData.words.length);
    },

    // 跳过测试继续学习
    skipPostLearnTest() {
        document.getElementById('step-complete').classList.add('hidden');
        this.resetLearnSession();
    },

    // 播放当前单词
    playCurrentWord() {
        if (!this.currentWord) return;
        const settings = Storage.getSettings();
        Speech.speak(this.currentWord.word, settings.accent);
    },

    // 重置学习会话
    resetLearnSession() {
        this.learnCount = 0;
        this.sessionLearnedWords = [];
        document.getElementById('step-complete').classList.add('hidden');
        const postTest = document.getElementById('post-learn-test');
        if (postTest) postTest.classList.add('hidden');
        this.loadNewWord();
    },


    // 初始化复习
    initReview() {
        // 获取复习队列并限制数量
        const targetCount = this.getReviewCountTarget();
        this.reviewQueue = Algorithm.getReviewQueue(targetCount);
        this.reviewIndex = 0;

        document.getElementById('review-total').textContent = this.reviewQueue.length;
        document.getElementById('review-total-num').textContent = this.reviewQueue.length;

        if (this.reviewQueue.length === 0) {
            document.getElementById('review-modes').classList.add('hidden');
            document.getElementById('review-container').classList.add('hidden');
            document.getElementById('review-empty').classList.remove('hidden');
        } else if (!this.reviewMode) {
            // 显示模式选择
            document.getElementById('review-modes').classList.remove('hidden');
            document.getElementById('review-container').classList.add('hidden');
            document.getElementById('review-empty').classList.add('hidden');
        } else {
            // 已进入模式，继续复习
            document.getElementById('review-modes').classList.add('hidden');
            document.getElementById('review-container').classList.remove('hidden');
            document.getElementById('review-empty').classList.add('hidden');
            this.loadReviewWord();
        }
    },

    // 选择复习模式
    selectReviewMode(mode) {
        this.reviewMode = mode;
        document.getElementById('review-modes').classList.add('hidden');
        document.getElementById('review-container').classList.remove('hidden');

        // 隐藏所有模式内容
        document.querySelectorAll('.review-mode-content').forEach(el => el.classList.add('hidden'));

        // 显示选中的模式
        const modeElement = document.getElementById(`${mode}-mode`);
        if (modeElement) {
            modeElement.classList.remove('hidden');
        }

        this.loadReviewWord();
    },

    // 启动复习计时器
    startReviewTimer() {
        this.clearReviewTimer();
        this.reviewTimeLeft = 10;
        this.updateReviewTimerDisplay();

        this.reviewTimer = setInterval(() => {
            this.reviewTimeLeft--;
            this.updateReviewTimerDisplay();

            if (this.reviewTimeLeft <= 0) {
                this.clearReviewTimer();
                this.handleReviewTimeout();
            }
        }, 1000);
    },

    // 更新复习计时器显示
    updateReviewTimerDisplay() {
        const display = document.getElementById('review-countdown');
        if (display) {
            display.textContent = this.reviewTimeLeft;
            // 时间少于3秒时变红色
            if (this.reviewTimeLeft <= 3) {
                display.style.color = '#ef4444';
            } else {
                display.style.color = '';
            }
        }
    },

    // 清除复习计时器
    clearReviewTimer() {
        if (this.reviewTimer) {
            clearInterval(this.reviewTimer);
            this.reviewTimer = null;
        }
    },

    // 处理复习超时
    handleReviewTimeout() {
        showToast('⏰ 时间到！算未掌握', 2000);
        this.reviewWord(false);
    },

    // 加载复习单词
    loadReviewWord() {
        if (this.reviewIndex >= this.reviewQueue.length) {
            this.clearReviewTimer();
            showToast('今日复习完成！', 2000);
            this.initReview();
            return;
        }

        const wordId = this.reviewQueue[this.reviewIndex];
        const word = WORDS_DATABASE.find(w => w.word === wordId);

        if (!word) {
            this.reviewIndex++;
            this.loadReviewWord();
            return;
        }

        this.currentReviewWord = word;
        this.hasAnswered = false; // 重置答题状态

        // 根据模式加载不同内容
        switch (this.reviewMode) {
            case 'pronunciation':
                this.loadPronunciationMode(word);
                break;
            case 'en-to-cn':
                this.loadEnToCnMode(word);
                break;
            case 'cn-to-en':
                this.loadCnToEnMode(word);
                break;
        }

        // 重置按钮状态
        document.getElementById('btn-show-answer').classList.remove('hidden');
        document.getElementById('review-btn-hard').classList.add('hidden');
        document.getElementById('review-btn-easy').classList.add('hidden');
        document.getElementById('review-btn-next').classList.add('hidden');

        document.getElementById('review-current').textContent = this.reviewIndex + 1;

        const progress = ((this.reviewIndex) / this.reviewQueue.length) * 100;
        document.getElementById('review-progress').style.width = progress + '%';

        // 启动计时器
        this.startReviewTimer();
    },

    // 读音识别模式
    loadPronunciationMode(word) {
        // 播放发音
        const settings = Storage.getSettings();
        setTimeout(() => Speech.speak(word.word, settings.accent), 300);

        // 生成选项（包含正确答案）
        const options = this.generateOptions(word, 4);
        const optionsContainer = document.getElementById('pronunciation-options');
        optionsContainer.innerHTML = options.map((opt, idx) => `
            <button class="option-card" onclick="App.selectPronunciationOption(${idx}, '${opt.word}')">
                ${opt.word}
            </button>
        `).join('');
    },

    // 英译汉模式
    loadEnToCnMode(word) {
        document.getElementById('en-to-cn-word').textContent = word.word;
        document.getElementById('en-to-cn-phonetic').textContent = word.phonetic;

        // 生成中文选项
        const options = this.generateOptions(word, 4, 'meaning');
        const optionsContainer = document.getElementById('en-to-cn-options');
        optionsContainer.innerHTML = options.map((opt, idx) => `
            <button class="option-card" onclick="App.selectEnToCnOption(${idx}, '${opt.meaning}')">
                ${opt.meaning}
            </button>
        `).join('');

        // 播放发音
        const settings = Storage.getSettings();
        if (settings.autoPlay) {
            setTimeout(() => Speech.speak(word.word, settings.accent), 300);
        }
    },

    // 汉译英模式
    loadCnToEnMode(word) {
        document.getElementById('cn-to-en-meaning').textContent = word.meaning;
        document.getElementById('spelling-input').value = '';
        document.getElementById('spelling-input').classList.remove('correct', 'wrong');
        document.getElementById('meaning-preview').textContent = '';
        document.getElementById('meaning-preview').classList.add('hidden');
    },

    // 生成选项（用于读音和英译汉模式）
    generateOptions(correctWord, count, field = 'word') {
        const options = [correctWord];
        const otherWords = WORDS_DATABASE
            .filter(w => w.word !== correctWord.word && w.level === correctWord.level)
            .sort(() => Math.random() - 0.5)
            .slice(0, count - 1);
        options.push(...otherWords);
        return options.sort(() => Math.random() - 0.5);
    },

    // 选择读音选项
    selectPronunciationOption(index, selectedWord) {
        if (this.hasAnswered) return;

        const isCorrect = selectedWord === this.currentReviewWord.word;
        const buttons = document.querySelectorAll('#pronunciation-options .option-card');

        // 显示结果
        buttons.forEach((btn, idx) => {
            if (btn.textContent.trim() === this.currentReviewWord.word) {
                btn.classList.add('correct');
            } else if (idx === index && !isCorrect) {
                btn.classList.add('wrong');
            }
        });

        this.handleAnswer(isCorrect);
    },

    // 选择英译汉选项
    selectEnToCnOption(index, selectedMeaning) {
        if (this.hasAnswered) return;

        const isCorrect = selectedMeaning === this.currentReviewWord.meaning;
        const buttons = document.querySelectorAll('#en-to-cn-options .option-card');

        // 显示结果
        buttons.forEach((btn, idx) => {
            if (btn.textContent.trim() === this.currentReviewWord.meaning) {
                btn.classList.add('correct');
            } else if (idx === index && !isCorrect) {
                btn.classList.add('wrong');
            }
        });

        this.handleAnswer(isCorrect);
    },

    // 处理答案（选择题通用）
    handleAnswer(isCorrect) {
        this.hasAnswered = true;
        this.clearReviewTimer();

        if (isCorrect) {
            showToast('✅ 正确！', 1000);
        } else {
            showToast('❌ 错误！', 1000);
        }

        // 显示下一题按钮
        document.getElementById('btn-show-answer').classList.add('hidden');
        document.getElementById('review-btn-next').classList.remove('hidden');

        // 自动记录答案并进入下一题
        setTimeout(() => {
            this.reviewWord(isCorrect);
        }, 1500);
    },

    // 下一题
    nextReviewQuestion() {
        this.reviewIndex++;
        this.loadReviewWord();
    },

    // 播放复习单词
    playReviewWord() {
        if (!this.currentReviewWord) return;
        const settings = Storage.getSettings();
        Speech.speak(this.currentReviewWord.word, settings.accent);
    },

    // 检查拼写
    checkSpelling() {
        if (this.reviewMode !== 'cn-to-en' || this.hasAnswered) return;

        const input = document.getElementById('spelling-input');
        const userAnswer = input.value.trim().toLowerCase();
        const correct = this.currentReviewWord.word.toLowerCase();

        if (userAnswer === correct) {
            input.classList.add('correct');
            showToast('拼写正确！', 1500);
            this.hasAnswered = true;
            this.clearReviewTimer();
            setTimeout(() => this.reviewWord(true), 800);
        } else {
            input.classList.add('wrong');
            input.classList.add('shake');
            setTimeout(() => input.classList.remove('shake'), 500);
        }
    },

    // 显示复习答案
    showReviewAnswer() {
        this.clearReviewTimer();

        // 根据模式显示不同答案
        if (this.reviewMode === 'pronunciation') {
            const buttons = document.querySelectorAll('#pronunciation-options .option-card');
            buttons.forEach(btn => {
                if (btn.textContent.trim() === this.currentReviewWord.word) {
                    btn.classList.add('correct');
                }
            });
        } else if (this.reviewMode === 'en-to-cn') {
            const buttons = document.querySelectorAll('#en-to-cn-options .option-card');
            buttons.forEach(btn => {
                if (btn.textContent.trim() === this.currentReviewWord.meaning) {
                    btn.classList.add('correct');
                }
            });
        } else if (this.reviewMode === 'cn-to-en') {
            document.getElementById('meaning-preview').classList.remove('hidden');
            document.getElementById('meaning-preview').innerHTML = `
                <strong>${this.currentReviewWord.word}</strong> ${this.currentReviewWord.phonetic}<br>
                <span style="color: #64748b; font-size: 14px;">${this.currentReviewWord.example}</span>
            `;
        }

        document.getElementById('btn-show-answer').classList.add('hidden');
        document.getElementById('review-btn-hard').classList.remove('hidden');
        document.getElementById('review-btn-easy').classList.remove('hidden');
    },

    // 复习单词
    reviewWord(remembered) {
        // 清除计时器
        this.clearReviewTimer();

        // 检查是否超时（如果timeLeft <= 0，强制为false）
        if (this.reviewTimeLeft <= 0) {
            remembered = false;
        }

        const result = Storage.updateWordStatus(this.currentReviewWord, remembered);

        // 检查是否刚加入难词库
        if (result && result.justAddedToHard) {
            showToast(`🔥 "${this.currentReviewWord.word}" 已加入难词库！`, 2000);
            this.updateHardWordsBadge();
        }

        this.reviewIndex++;

        const progress = (this.reviewIndex / this.reviewQueue.length) * 100;
        document.getElementById('review-progress').style.width = progress + '%';

        setTimeout(() => {
            this.loadReviewWord();
            this.updateStats();
            this.updateReviewBadge();
            this.updateHardWordsBadge();
        }, 300);
    },

    // 更新难词徽章
    updateHardWordsBadge() {
        const count = Storage.getHardWordsCount();
        const badge = document.getElementById('hard-words-count');
        badge.textContent = count;
        badge.style.display = count > 0 ? 'block' : 'none';
    },

    // 初始化难词挑战
    initHardWords() {
        // 获取难词并限制数量
        const targetCount = this.getHardWordsCountTarget();
        const allHardWords = Storage.getHardWords();
        this.hardWordsQueue = allHardWords.slice(0, targetCount);
        this.hardWordsIndex = 0;

        document.getElementById('hard-total-count').textContent = this.hardWordsQueue.length;
        document.getElementById('hard-total').textContent = this.hardWordsQueue.length;

        if (this.hardWordsQueue.length === 0) {
            this.clearHardWordsTimer();
            document.getElementById('hard-words-container').classList.add('hidden');
            document.getElementById('hard-words-empty').classList.remove('hidden');
        } else {
            document.getElementById('hard-words-container').classList.remove('hidden');
            document.getElementById('hard-words-empty').classList.add('hidden');
            this.loadHardWord();
        }
    },

    // 启动难词挑战计时器
    startHardWordsTimer() {
        this.clearHardWordsTimer();
        this.hardWordsTimeLeft = 10;
        this.updateHardWordsTimerDisplay();

        this.hardWordsTimer = setInterval(() => {
            this.hardWordsTimeLeft--;
            this.updateHardWordsTimerDisplay();

            if (this.hardWordsTimeLeft <= 0) {
                this.clearHardWordsTimer();
                this.handleHardWordsTimeout();
            }
        }, 1000);
    },

    // 更新难词挑战计时器显示
    updateHardWordsTimerDisplay() {
        const display = document.getElementById('hard-countdown');
        if (display) {
            display.textContent = this.hardWordsTimeLeft;
            // 时间少于3秒时变红色
            if (this.hardWordsTimeLeft <= 3) {
                display.style.color = '#ef4444';
            } else {
                display.style.color = '';
            }
        }
    },

    // 清除难词挑战计时器
    clearHardWordsTimer() {
        if (this.hardWordsTimer) {
            clearInterval(this.hardWordsTimer);
            this.hardWordsTimer = null;
        }
    },

    // 处理难词挑战超时
    handleHardWordsTimeout() {
        showToast('⏰ 时间到！算未掌握', 2000);
        this.answerHardWord(false);
    },

    // 加载难词
    loadHardWord() {
        if (this.hardWordsIndex >= this.hardWordsQueue.length) {
            this.clearHardWordsTimer();
            showToast('本轮难词挑战完成！', 2000);
            this.initHardWords();
            return;
        }

        const wordId = this.hardWordsQueue[this.hardWordsIndex];
        const word = WORDS_DATABASE.find(w => w.word === wordId);

        if (!word) {
            this.hardWordsIndex++;
            this.loadHardWord();
            return;
        }

        this.currentHardWord = word;
        const userData = Storage.getUserData();
        const status = userData.wordStatus[wordId] || {};
        const progress = status.hardModeProgress || 0;

        document.getElementById('hard-word-text').textContent = word.word;
        document.getElementById('hard-spelling-input').value = '';
        document.getElementById('hard-spelling-input').classList.remove('correct', 'wrong');
        document.getElementById('hard-meaning-preview').textContent = '';
        document.getElementById('hard-meaning-preview').classList.add('hidden');

        document.getElementById('hard-progress-indicator').textContent = `进度: ${progress}/3`;
        document.getElementById('hard-current-progress').textContent = `${progress}/3`;

        document.getElementById('hard-btn-show').classList.remove('hidden');
        document.getElementById('hard-btn-wrong').classList.add('hidden');
        document.getElementById('hard-btn-correct').classList.add('hidden');

        document.getElementById('hard-current').textContent = this.hardWordsIndex + 1;

        const barProgress = ((this.hardWordsIndex) / this.hardWordsQueue.length) * 100;
        document.getElementById('hard-progress-fill').style.width = barProgress + '%';

        const settings = Storage.getSettings();
        if (settings.autoPlay) {
            setTimeout(() => Speech.speak(word.word, settings.accent), 300);
        }

        // 启动计时器
        this.startHardWordsTimer();
    },

    // 播放难词发音
    playHardWord() {
        if (!this.currentHardWord) return;
        const settings = Storage.getSettings();
        Speech.speak(this.currentHardWord.word, settings.accent);
    },

    // 检查难词拼写
    checkHardSpelling() {
        const input = document.getElementById('hard-spelling-input');
        const userAnswer = input.value.trim().toLowerCase();
        const correct = this.currentHardWord.word.toLowerCase();

        if (userAnswer === correct) {
            input.classList.add('correct');
            showToast('拼写正确！', 1500);
            // 拼写正确且在时间内，算作掌握
            this.clearHardWordsTimer();
            setTimeout(() => this.answerHardWord(true), 800);
        } else {
            input.classList.add('wrong');
            input.classList.add('shake');
            setTimeout(() => input.classList.remove('shake'), 500);
        }
    },

    // 显示难词答案
    showHardWordAnswer() {
        document.getElementById('hard-meaning-preview').classList.remove('hidden');
        document.getElementById('hard-meaning-preview').innerHTML = `
            <strong>${this.currentHardWord.meaning}</strong><br>
            <span style="color: #64748b; font-size: 14px;">${this.currentHardWord.example}</span>
        `;

        document.getElementById('hard-btn-show').classList.add('hidden');
        document.getElementById('hard-btn-wrong').classList.remove('hidden');
        document.getElementById('hard-btn-correct').classList.remove('hidden');
    },

    // 回答难词
    answerHardWord(remembered) {
        // 清除计时器
        this.clearHardWordsTimer();

        // 检查是否超时（如果timeLeft <= 0，强制为false）
        if (this.hardWordsTimeLeft <= 0) {
            remembered = false;
        }

        const result = Storage.updateWordStatus(this.currentHardWord, remembered, true);

        if (remembered) {
            showToast('✅ 记住了一次，继续加油！', 1500);

            // 检查是否已经从难词库移除
            if (result && result.justRemovedFromHard) {
                showToast(`🎉 恭喜！"${this.currentHardWord.word}" 已攻克！`, 2500);
            }
        } else {
            showToast('❌ 继续努力，你可以的！', 1500);
        }

        this.hardWordsIndex++;

        const barProgress = (this.hardWordsIndex / this.hardWordsQueue.length) * 100;
        document.getElementById('hard-progress-fill').style.width = barProgress + '%';

        setTimeout(() => {
            this.loadHardWord();
            this.updateHardWordsBadge();
        }, 500);
    },

    // 开始测试
    startTest(mode) {
        let questions;
        const wordBank = this.currentWordBank || 'all';
        const count = this.getTestCountTarget(); // 获取用户设置的测试数量

        switch (mode) {
            case 'choice':
                questions = TestSystem.generateChoiceTest(count, wordBank);
                break;
            case 'spelling':
                questions = TestSystem.generateSpellingTest(count, wordBank);
                break;
            case 'match':
                // 配对测试数量为用户设置的一半（因为每题配对2个单词）
                const matchCount = Math.max(4, Math.floor(count / 2));
                questions = TestSystem.generateMatchTest(matchCount, wordBank);
                break;
        }

        if (!questions) return;

        document.querySelector('.test-modes').classList.add('hidden');
        document.getElementById('test-area').classList.remove('hidden');

        this.renderTestQuestion();
    },

    // 渲染测试题目
    renderTestQuestion() {
        const question = TestSystem.questions[TestSystem.currentIndex];
        const container = document.getElementById('test-question');
        const optionsContainer = document.getElementById('test-options');

        document.getElementById('test-current').textContent = TestSystem.currentIndex + 1;
        document.getElementById('test-total').textContent = TestSystem.questions.length;

        if (question.type === 'choice') {
            container.innerHTML = `
                <div style="font-size: 32px; font-weight: 700; margin-bottom: 10px;">${question.word}</div>
                <div style="color: #64748b;">选择正确的中文释义</div>
            `;

            optionsContainer.innerHTML = question.options.map((opt, idx) => `
                <button class="option-btn" onclick="App.selectChoice(${idx})">${opt}</button>
            `).join('');
        } else if (question.type === 'spelling') {
            container.innerHTML = `
                <div style="color: #64748b; margin-bottom: 10px;">根据释义拼写单词</div>
                <div style="font-size: 24px;">${question.meaning}</div>
            `;

            optionsContainer.innerHTML = `
                <input type="text" class="spelling-input" id="test-spelling" placeholder="输入单词..." style="width: 100%; margin-bottom: 20px;">
                <button class="btn-primary" onclick="App.submitSpelling()">提交</button>
            `;
        }
    },

    // 选择答案
    selectChoice(index) {
        const question = TestSystem.questions[TestSystem.currentIndex];
        const selected = question.options[index];
        const isCorrect = TestSystem.checkAnswer(selected);

        const buttons = document.querySelectorAll('.option-btn');
        buttons[index].classList.add(isCorrect ? 'correct' : 'wrong');

        // 高亮正确答案
        question.options.forEach((opt, i) => {
            if (opt === question.correct) {
                buttons[i].classList.add('correct');
            }
        });

        setTimeout(() => this.nextQuestion(), 1500);
    },

    // 提交拼写
    submitSpelling() {
        const input = document.getElementById('test-spelling');
        const answer = input.value.trim();
        const isCorrect = TestSystem.checkAnswer(answer);

        input.classList.add(isCorrect ? 'correct' : 'wrong');

        setTimeout(() => this.nextQuestion(), 1000);
    },

    // 下一题
    nextQuestion() {
        if (TestSystem.nextQuestion()) {
            this.renderTestQuestion();
        } else {
            this.showTestResult();
        }
    },

    // 显示测试结果
    showTestResult() {
        document.getElementById('test-area').classList.add('hidden');
        document.getElementById('test-summary').classList.remove('hidden');

        const result = TestSystem.getResult();
        document.getElementById('test-score').textContent = result.percentage;
        document.getElementById('score-message').textContent = result.message;

        this.updateStats();
    },

    // 渲染统计页面
    renderProgress() {
        this.renderWordList('all');
        this.renderChart();
    },

    // 渲染单词列表
    renderWordList(filter) {
        const userData = Storage.getUserData();
        const wordList = document.getElementById('word-list');

        let words = userData.learnedWords.map(wordId => {
            const word = WORDS_DATABASE.find(w => w.word === wordId);
            const status = userData.wordStatus[wordId];
            return { ...word, status };
        });

        if (filter === 'mastered') {
            words = words.filter(w => w.status?.mastered);
        } else if (filter === 'learning') {
            words = words.filter(w => !w.status?.mastered);
        }

        wordList.innerHTML = words.map(word => `
            <div class="word-list-item">
                <div class="word-list-info">
                    <h4>${word.word}</h4>
                    <p>${word.meaning}</p>
                </div>
                <span class="word-status ${word.status?.mastered ? 'mastered' : 'learning'}">
                    ${word.status?.mastered ? '已掌握' : '学习中'}
                </span>
            </div>
        `).join('');
    },

    // 渲染图表
    renderChart() {
        const canvas = document.getElementById('learning-chart');
        const ctx = canvas.getContext('2d');
        const stats = Storage.getWeeklyStats();

        // 设置canvas尺寸
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        const width = canvas.width;
        const height = canvas.height;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        // 清空
        ctx.clearRect(0, 0, width, height);

        // 找最大值
        const maxVal = Math.max(...stats.map(s => Math.max(s.new, s.review)), 1);

        // 绘制坐标轴
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // 绘制数据
        const barWidth = chartWidth / stats.length / 3;
        const spacing = chartWidth / stats.length;

        stats.forEach((stat, i) => {
            const x = padding + i * spacing + spacing / 2;

            // 新词柱
            const newHeight = (stat.new / maxVal) * chartHeight;
            ctx.fillStyle = '#6366f1';
            ctx.fillRect(x - barWidth, height - padding - newHeight, barWidth, newHeight);

            // 复习柱
            const reviewHeight = (stat.review / maxVal) * chartHeight;
            ctx.fillStyle = '#10b981';
            ctx.fillRect(x, height - padding - reviewHeight, barWidth, reviewHeight);

            // 日期标签
            ctx.fillStyle = '#64748b';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(stat.date, x, height - padding + 20);
        });

        // 图例
        ctx.fillStyle = '#6366f1';
        ctx.fillRect(width - 120, 10, 15, 15);
        ctx.fillStyle = '#1e293b';
        ctx.textAlign = 'left';
        ctx.fillText('新词', width - 100, 22);

        ctx.fillStyle = '#10b981';
        ctx.fillRect(width - 60, 10, 15, 15);
        ctx.fillStyle = '#1e293b';
        ctx.fillText('复习', width - 40, 22);
    },

    // 加载设置
    loadSettings() {
        const settings = Storage.getSettings();
        document.getElementById('daily-new').value = settings.dailyNew;
        document.getElementById('daily-review').value = settings.dailyReview;
        document.getElementById('auto-play').checked = settings.autoPlay;
        document.getElementById('accent-select').value = settings.accent;
        document.getElementById('level-select').value = settings.level;
    },

    // 保存设置
    saveSettings() {
        const settings = {
            dailyNew: parseInt(document.getElementById('daily-new').value),
            dailyReview: parseInt(document.getElementById('daily-review').value),
            autoPlay: document.getElementById('auto-play').checked,
            accent: document.getElementById('accent-select').value,
            level: document.getElementById('level-select').value
        };
        Storage.saveSettings(settings);
        showToast('设置已保存');
    },

    // 导出数据
    exportData() {
        const data = Storage.exportData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `vocab-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();

        URL.revokeObjectURL(url);
        showToast('数据已导出');
    },

    // 导入数据
    importData(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            if (Storage.importData(event.target.result)) {
                showToast('数据导入成功');
                this.updateStats();
                this.updateReviewBadge();
                this.loadSettings();
            } else {
                showToast('数据导入失败，请检查文件格式');
            }
        };
        reader.readAsText(file);
    },

    // 重置数据
    resetData() {
        if (confirm('确定要重置所有学习数据吗？此操作不可恢复！')) {
            Storage.resetAllData();
            showToast('数据已重置');
            this.updateStats();
            this.updateReviewBadge();
            this.loadNewWord();
        }
    }
};

// 启动应用
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
