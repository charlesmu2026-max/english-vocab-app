// 学习算法和复习系统

const Algorithm = {
    // 获取推荐的新词
    getRecommendedWords(count) {
        const userData = Storage.getUserData();
        const settings = Storage.getSettings();
        const learnedWords = userData.learnedWords;

        // 获取符合难度设置的单词
        let availableWords = getWordsByLevel(settings.level);

        // 排除已学单词
        availableWords = availableWords.filter(w => !learnedWords.includes(w.word));

        // 随机选择
        const selected = [];
        while (selected.length < count && availableWords.length > 0) {
            const index = Math.floor(Math.random() * availableWords.length);
            selected.push(availableWords.splice(index, 1)[0]);
        }

        return selected;
    },

    // 从指定单词集合中获取推荐的新词
    getRecommendedWordsFromSet(wordSet, count) {
        const userData = Storage.getUserData();
        const learnedWords = userData.learnedWords;

        // 排除已学单词
        let availableWords = wordSet.filter(w => !learnedWords.includes(w.word));

        // 随机选择
        const selected = [];
        while (selected.length < count && availableWords.length > 0) {
            const index = Math.floor(Math.random() * availableWords.length);
            selected.push(availableWords.splice(index, 1)[0]);
        }

        return selected;
    },

    // 获取复习队列
    getReviewQueue(count = null) {
        const userData = Storage.getUserData();
        const settings = Storage.getSettings();
        const now = new Date();

        // 获取需要复习的单词
        let reviewQueue = Object.entries(userData.wordStatus)
            .filter(([wordId, status]) => {
                if (status.mastered) return false;
                if (!status.nextReview) return true;
                return new Date(status.nextReview) <= now;
            })
            .map(([wordId]) => wordId);

        // 限制数量 - 使用传入的参数或设置中的默认值
        const limit = count || settings.dailyReview;
        return reviewQueue.slice(0, limit);
    },

    // 计算单词掌握度 (0-100)
    calculateMastery(wordId) {
        const userData = Storage.getUserData();
        const status = userData.wordStatus[wordId];

        if (!status) return 0;
        if (status.mastered) return 100;

        // 基于复习次数和级别计算
        const levelProgress = (status.level / 10) * 60;
        const reviewProgress = Math.min(status.reviewCount * 5, 40);

        return Math.round(levelProgress + reviewProgress);
    },

    // 评估用户当前水平
    assessUserLevel() {
        const userData = Storage.getUserData();
        const wordStats = Object.values(userData.wordStatus);

        if (wordStats.length === 0) return 'elementary';

        const avgLevel = wordStats.reduce((sum, s) => sum + s.level, 0) / wordStats.length;
        const masteredRate = wordStats.filter(s => s.mastered).length / wordStats.length;

        if (avgLevel >= 8 && masteredRate > 0.7) return 'advanced';
        if (avgLevel >= 6 && masteredRate > 0.5) return 'intermediate';
        return 'beginner';
    },

    // 生成学习建议
    generateRecommendations() {
        const userData = Storage.getUserData();
        const stats = Storage.getStatistics();
        const recommendations = [];

        const todayStats = Storage.getTodayStats();
        const settings = Storage.getSettings();

        // 检查今日学习进度
        if (todayStats.new < settings.dailyNew) {
            recommendations.push({
                type: 'new',
                priority: 'high',
                message: `今日还需学习 ${settings.dailyNew - todayStats.new} 个新单词`
            });
        }

        // 检查复习任务
        const reviewQueue = this.getReviewQueue();
        if (reviewQueue.length > 0) {
            recommendations.push({
                type: 'review',
                priority: 'high',
                message: `有 ${reviewQueue.length} 个单词等待复习`
            });
        }

        // 检查正确率
        if (stats.testAccuracy < 60 && stats.testCount > 5) {
            recommendations.push({
                type: 'practice',
                priority: 'medium',
                message: '测试正确率较低，建议加强练习'
            });
        }

        // 检查连续学习
        if (userData.streak > 0 && userData.streak % 7 === 0) {
            recommendations.push({
                type: 'milestone',
                priority: 'low',
                message: `恭喜！已连续学习 ${userData.streak} 天`
            });
        }

        return recommendations;
    }
};

// 发音系统
const Speech = {
    synth: window.speechSynthesis,
    voices: [],

    // 初始化语音
    init() {
        // 等待语音加载
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = () => {
                this.voices = this.synth.getVoices();
            };
        }
        this.voices = this.synth.getVoices();
    },

    // 播放单词发音
    speak(text, accent = 'en-US') {
        if (!this.synth) {
            showToast('您的浏览器不支持语音播放');
            return;
        }

        // 取消当前播放
        this.synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = accent;
        utterance.rate = 0.9;
        utterance.pitch = 1;

        // 选择合适的语音
        const voice = this.voices.find(v => v.lang.includes(accent)) ||
                     this.voices.find(v => v.lang.includes('en'));

        if (voice) {
            utterance.voice = voice;
        }

        this.synth.speak(utterance);
    },

    // 停止播放
    stop() {
        if (this.synth) {
            this.synth.cancel();
        }
    }
};

// 测试系统
const TestSystem = {
    currentMode: null,
    questions: [],
    currentIndex: 0,
    score: 0,

    // 生成选择题
    generateChoiceTest(count = 10, wordBank = 'all') {
        const userData = Storage.getUserData();
        let words;

        if (wordBank === 'all') {
            words = userData.learnedWords
                .map(w => WORDS_DATABASE.find(word => word.word === w))
                .filter(Boolean)
                .slice(-20);
        } else if (wordBank.startsWith('sub:')) {
            const subLibraryId = wordBank.substring(4);
            words = getWordsBySubLibrary(subLibraryId)
                .filter(w => userData.learnedWords.includes(w.word));
        } else {
            words = getWordsByLevel(wordBank)
                .filter(w => userData.learnedWords.includes(w.word));
        }

        if (words.length < 4) {
            showToast('该词库下学习的单词不足，请先学习更多单词');
            return null;
        }

        const questions = [];
        const shuffled = [...words].sort(() => Math.random() - 0.5).slice(0, count);

        shuffled.forEach(word => {
            const options = [word.meaning];
            const distractors = getDistractors(word, 3);
            options.push(...distractors);

            questions.push({
                type: 'choice',
                word: word.word,
                correct: word.meaning,
                options: options.sort(() => Math.random() - 0.5)
            });
        });

        this.questions = questions;
        this.currentIndex = 0;
        this.score = 0;
        this.currentMode = 'choice';

        return questions;
    },

    // 生成拼写测试
    generateSpellingTest(count = 10, wordBank = 'all') {
        const userData = Storage.getUserData();
        let words;

        if (wordBank === 'all') {
            words = userData.learnedWords
                .map(w => WORDS_DATABASE.find(word => word.word === w))
                .filter(Boolean)
                .slice(-15);
        } else if (wordBank.startsWith('sub:')) {
            const subLibraryId = wordBank.substring(4);
            words = getWordsBySubLibrary(subLibraryId)
                .filter(w => userData.learnedWords.includes(w.word));
        } else {
            words = getWordsByLevel(wordBank)
                .filter(w => userData.learnedWords.includes(w.word));
        }

        if (words.length < 5) {
            showToast('该词库下学习的单词不足，请先学习更多单词');
            return null;
        }

        const questions = [...words]
            .sort(() => Math.random() - 0.5)
            .slice(0, count)
            .map(word => ({
                type: 'spelling',
                meaning: word.meaning,
                correct: word.word
            }));

        this.questions = questions;
        this.currentIndex = 0;
        this.score = 0;
        this.currentMode = 'spelling';

        return questions;
    },

    // 生成配对测试
    generateMatchTest(count = 8, wordBank = 'all') {
        const userData = Storage.getUserData();
        let words;

        if (wordBank === 'all') {
            words = userData.learnedWords
                .map(w => WORDS_DATABASE.find(word => word.word === w))
                .filter(Boolean)
                .slice(-16);
        } else if (wordBank.startsWith('sub:')) {
            const subLibraryId = wordBank.substring(4);
            words = getWordsBySubLibrary(subLibraryId)
                .filter(w => userData.learnedWords.includes(w.word));
        } else {
            words = getWordsByLevel(wordBank)
                .filter(w => userData.learnedWords.includes(w.word));
        }

        if (words.length < count) {
            showToast('该词库下学习的单词不足，请先学习更多单词');
            return null;
        }

        const selected = [...words].sort(() => Math.random() - 0.5).slice(0, count);

        this.questions = selected.map(word => ({
            type: 'match',
            word: word.word,
            meaning: word.meaning
        }));

        this.currentIndex = 0;
        this.score = 0;
        this.currentMode = 'match';

        return this.questions;
    },

    // 检查答案
    checkAnswer(answer) {
        const question = this.questions[this.currentIndex];
        const isCorrect = answer.toLowerCase().trim() === question.correct.toLowerCase().trim();

        if (isCorrect) {
            this.score++;
        }

        return isCorrect;
    },

    // 下一题
    nextQuestion() {
        this.currentIndex++;
        return this.currentIndex < this.questions.length;
    },

    // 获取结果
    getResult() {
        const total = this.questions.length;
        const correct = this.score;
        const percentage = Math.round((correct / total) * 100);

        // 更新统计
        Storage.updateTestStats(correct, total);

        let message = '';
        if (percentage >= 90) message = '太棒了！完美掌握！🎉';
        else if (percentage >= 70) message = '很好！继续加油！👍';
        else if (percentage >= 50) message = '还可以，继续努力！💪';
        else message = '需要多加练习哦！📚';

        return { total, correct, percentage, message };
    }
};

// 工具函数
function showToast(message, duration = 2000) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// 初始化
Speech.init();
