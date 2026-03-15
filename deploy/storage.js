// 本地存储管理
const StorageKeys = {
    USER_DATA: 'vocab_user_data',
    SETTINGS: 'vocab_settings',
    STATISTICS: 'vocab_statistics',
    LEARNING_HISTORY: 'vocab_history'
};

// 用户数据结构
const DEFAULT_USER_DATA = {
    learnedWords: [],  // 已学单词
    wordStatus: {},    // 单词状态: { wordId: { level, nextReview, reviewCount, mastered, wrongCount, hardModeProgress } }
    hardWords: [],     // 难词库: 复习3次还不认识的单词
    lastStudyDate: null,
    streak: 0
};

// 默认设置
const DEFAULT_SETTINGS = {
    dailyNew: 10,           // 每日新词数量
    dailyReview: 50,        // 每日复习上限
    autoPlay: false,        // 自动播放发音
    accent: 'en-US',        // 发音偏好
    level: 'all',           // 单词难度级别
    nightMode: false        // 夜间模式
};

// 默认统计
const DEFAULT_STATISTICS = {
    totalLearned: 0,
    totalReviewed: 0,
    testAccuracy: 0,
    testCount: 0,
    correctCount: 0,
    dailyStats: {}  // { '2024-01-01': { new: 5, review: 10 } }
};

// 存储管理类
const Storage = {
    // 获取用户数据
    getUserData() {
        const data = localStorage.getItem(StorageKeys.USER_DATA);
        const parsed = data ? JSON.parse(data) : {};
        return { ...DEFAULT_USER_DATA, ...parsed };
    },

    // 保存用户数据
    saveUserData(data) {
        localStorage.setItem(StorageKeys.USER_DATA, JSON.stringify(data));
    },

    // 获取设置
    getSettings() {
        const data = localStorage.getItem(StorageKeys.SETTINGS);
        const parsed = data ? JSON.parse(data) : {};
        return { ...DEFAULT_SETTINGS, ...parsed };
    },

    // 保存设置
    saveSettings(settings) {
        localStorage.setItem(StorageKeys.SETTINGS, JSON.stringify(settings));
    },

    // 获取统计
    getStatistics() {
        const data = localStorage.getItem(StorageKeys.STATISTICS);
        const parsed = data ? JSON.parse(data) : {};
        return { ...DEFAULT_STATISTICS, ...parsed };
    },

    // 保存统计
    saveStatistics(stats) {
        localStorage.setItem(StorageKeys.STATISTICS, JSON.stringify(stats));
    },

    // 添加已学单词
    addLearnedWord(word) {
        const userData = this.getUserData();

        if (!userData.learnedWords.includes(word.word)) {
            userData.learnedWords.push(word.word);
        }

        // 初始化单词状态
        if (!userData.wordStatus[word.word]) {
            userData.wordStatus[word.word] = {
                level: 1,
                nextReview: null,
                reviewCount: 0,
                mastered: false,
                addedDate: new Date().toISOString(),
                lastReview: null
            };
        }

        this.saveUserData(userData);
        this.updateTodayStats('new', 1);
    },

    // 更新单词复习状态
    updateWordStatus(word, remembered, isHardMode = false) {
        const userData = this.getUserData();
        const status = userData.wordStatus[word.word];

        if (!status) return;

        status.reviewCount++;
        status.lastReview = new Date().toISOString();

        // 初始化错误计数和难词进度
        if (status.wrongCount === undefined) status.wrongCount = 0;
        if (status.hardModeProgress === undefined) status.hardModeProgress = 0;

        if (remembered) {
            status.level = Math.min(status.level + 1, 10);

            // 如果在难词库中，增加进度
            if (isHardMode || userData.hardWords.includes(word.word)) {
                status.hardModeProgress++;

                // 连续3次认识，从难词库移除
                if (status.hardModeProgress >= 3) {
                    const index = userData.hardWords.indexOf(word.word);
                    if (index > -1) {
                        userData.hardWords.splice(index, 1);
                        status.hardModeProgress = 0; // 重置进度
                        status.wrongCount = 0; // 重置错误计数
                    }
                }
            } else {
                status.wrongCount = 0; // 正常模式下答对，重置错误计数
            }
        } else {
            status.level = Math.max(status.level - 1, 1);
            status.wrongCount++;

            // 错误3次以上，加入难词库
            if (status.wrongCount >= 3 && !userData.hardWords.includes(word.word)) {
                userData.hardWords.push(word.word);
                status.hardModeProgress = 0; // 初始化难词进度
            }
        }

        // 根据级别判断是否掌握（达到第8级才算掌握，充分利用艾宾浩斯曲线）
        status.mastered = status.level >= 8;

        // 计算下次复习时间
        status.nextReview = calculateNextReview(status.level);

        this.saveUserData(userData);
        this.updateTodayStats('review', 1);

        // 返回是否在难词库中有变化
        return {
            isHardWord: userData.hardWords.includes(word.word),
            hardModeProgress: status.hardModeProgress,
            wrongCount: status.wrongCount,
            justAddedToHard: !remembered && status.wrongCount === 3,
            justRemovedFromHard: remembered && status.hardModeProgress >= 3
        };
    },

    // 获取难词列表
    getHardWords() {
        const userData = this.getUserData();
        return userData.hardWords || [];
    },

    // 获取难词数量
    getHardWordsCount() {
        const userData = this.getUserData();
        return userData.hardWords ? userData.hardWords.length : 0;
    },

    // 获取今日需要复习的单词
    getTodayReviewWords() {
        const userData = this.getUserData();
        const settings = this.getSettings();
        const now = new Date().toISOString();

        const reviewWords = Object.entries(userData.wordStatus)
            .filter(([word, status]) => {
                return !status.mastered &&
                       status.nextReview &&
                       new Date(status.nextReview) <= new Date(now);
            })
            .map(([word]) => word);

        // 限制数量
        return reviewWords.slice(0, settings.dailyReview);
    },

    // 获取学习统计数据
    getLearningStats() {
        const userData = this.getUserData();
        const stats = this.getStatistics();

        return {
            totalLearned: userData.learnedWords.length,
            masteredCount: Object.values(userData.wordStatus)
                .filter(s => s.mastered).length,
            streak: userData.streak,
            todayNew: this.getTodayStats().new,
            todayReview: this.getTodayStats().review,
            accuracy: stats.testAccuracy
        };
    },

    // 更新连续学习天数
    updateStreak() {
        const userData = this.getUserData();
        const today = new Date().toDateString();
        const lastStudy = userData.lastStudyDate;

        if (lastStudy) {
            const lastDate = new Date(lastStudy);
            const todayDate = new Date();
            const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                userData.streak++;
            } else if (diffDays > 1) {
                userData.streak = 1;
            }
        } else {
            userData.streak = 1;
        }

        userData.lastStudyDate = today;
        this.saveUserData(userData);
    },

    // 获取今日统计
    getTodayStats() {
        const stats = this.getStatistics();
        const today = new Date().toISOString().split('T')[0];
        return stats.dailyStats[today] || { new: 0, review: 0 };
    },

    // 更新今日统计
    updateTodayStats(type, count) {
        const stats = this.getStatistics();
        const today = new Date().toISOString().split('T')[0];

        if (!stats.dailyStats[today]) {
            stats.dailyStats[today] = { new: 0, review: 0 };
        }

        stats.dailyStats[today][type] += count;
        this.saveStatistics(stats);
    },

    // 更新测试统计
    updateTestStats(correct, total) {
        const stats = this.getStatistics();
        stats.testCount++;
        stats.correctCount += correct;
        stats.testAccuracy = Math.round((stats.correctCount / (stats.testCount * total)) * 100);
        this.saveStatistics(stats);
    },

    // 获取最近7天的学习数据
    getWeeklyStats() {
        const stats = this.getStatistics();
        const result = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            const dayStats = stats.dailyStats[dateStr] || { new: 0, review: 0 };

            result.push({
                date: date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
                new: dayStats.new,
                review: dayStats.review
            });
        }

        return result;
    },

    // 导出数据
    exportData() {
        const data = {
            userData: this.getUserData(),
            settings: this.getSettings(),
            statistics: this.getStatistics(),
            exportDate: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    },

    // 导入数据
    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);

            if (data.userData) {
                this.saveUserData(data.userData);
            }
            if (data.settings) {
                this.saveSettings(data.settings);
            }
            if (data.statistics) {
                this.saveStatistics(data.statistics);
            }

            return true;
        } catch (e) {
            console.error('导入数据失败:', e);
            return false;
        }
    },

    // 重置所有数据
    resetAllData() {
        localStorage.removeItem(StorageKeys.USER_DATA);
        localStorage.removeItem(StorageKeys.SETTINGS);
        localStorage.removeItem(StorageKeys.STATISTICS);
    }
};

// 艾宾浩斯遗忘曲线复习间隔（分钟）
const REVIEW_INTERVALS = {
    1: 5,            // 5分钟后
    2: 30,           // 30分钟后
    3: 12 * 60,      // 12小时后
    4: 24 * 60,      // 1天后
    5: 2 * 24 * 60,  // 2天后
    6: 4 * 24 * 60,  // 4天后
    7: 7 * 24 * 60,  // 7天后
    8: 10 * 24 * 60, // 10天后
    9: 15 * 24 * 60, // 15天后
    10: 21 * 24 * 60 // 21天后
};

// 计算下次复习时间
function calculateNextReview(level) {
    const interval = REVIEW_INTERVALS[level] || REVIEW_INTERVALS[1];
    const nextReview = new Date();
    nextReview.setMinutes(nextReview.getMinutes() + interval);
    return nextReview.toISOString();
}
