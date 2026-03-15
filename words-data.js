// 英语单词数据库 - 包含不同难度级别的单词
const WORDS_DATABASE = [
    // 小学级别
    { word: "apple", phonetic: "/ˈæpl/", meaning: "苹果", example: "I eat an apple every day.", exampleCn: "我每天吃一个苹果。", level: "elementary", tags: ["水果", "常用"] },
    { word: "book", phonetic: "/bʊk/", meaning: "书", example: "This book is very interesting.", exampleCn: "这本书非常有趣。", level: "elementary", tags: ["学习", "常用"] },
    { word: "cat", phonetic: "/kæt/", meaning: "猫", example: "The cat is sleeping on the sofa.", exampleCn: "猫正在沙发上睡觉。", level: "elementary", tags: ["动物", "常用"] },
    { word: "dog", phonetic: "/dɒɡ/", meaning: "狗", example: "My dog likes to play ball.", exampleCn: "我的狗喜欢玩球。", level: "elementary", tags: ["动物", "常用"] },
    { word: "happy", phonetic: "/ˈhæpi/", meaning: "快乐的", example: "She feels happy today.", exampleCn: "她今天感到很开心。", level: "elementary", tags: ["情感", "常用"] },
    { word: "school", phonetic: "/skuːl/", meaning: "学校", example: "I go to school by bus.", exampleCn: "我乘公交车去学校。", level: "elementary", tags: ["地点", "常用"] },
    { word: "family", phonetic: "/ˈfæməli/", meaning: "家庭；家人", example: "I love my family very much.", exampleCn: "我非常爱我的家人。", level: "elementary", tags: ["家庭", "常用"] },
    { word: "friend", phonetic: "/frend/", meaning: "朋友", example: "Tom is my best friend.", exampleCn: "汤姆是我最好的朋友。", level: "elementary", tags: ["人物", "常用"] },
    { word: "water", phonetic: "/ˈwɔːtə(r)/", meaning: "水", example: "Please drink more water.", exampleCn: "请多喝水。", level: "elementary", tags: ["饮品", "常用"] },
    { word: "time", phonetic: "/taɪm/", meaning: "时间", example: "What time is it now?", exampleCn: "现在几点了？", level: "elementary", tags: ["时间", "常用"] },

    // 初中级别
    { word: "beautiful", phonetic: "/ˈbjuːtɪfl/", meaning: "美丽的", example: "The sunset is beautiful.", exampleCn: "日落很美。", level: "middle", tags: ["形容词", "描述"] },
    { word: "different", phonetic: "/ˈdɪfrənt/", meaning: "不同的", example: "We have different opinions.", exampleCn: "我们有不同的意见。", level: "middle", tags: ["形容词", "对比"] },
    { word: "important", phonetic: "/ɪmˈpɔːtnt/", meaning: "重要的", example: "This is an important meeting.", exampleCn: "这是一个重要的会议。", level: "middle", tags: ["形容词", "程度"] },
    { word: "language", phonetic: "/ˈlæŋɡwɪdʒ/", meaning: "语言", example: "English is a global language.", exampleCn: "英语是一门全球性语言。", level: "middle", tags: ["学习", "抽象"] },
    { word: "practice", phonetic: "/ˈpræktɪs/", meaning: "练习", example: "Practice makes perfect.", exampleCn: "熟能生巧。", level: "middle", tags: ["学习", "动词"] },
    { word: "remember", phonetic: "/rɪˈmembə(r)/", meaning: "记住", example: "I can't remember his name.", exampleCn: "我记不起他的名字了。", level: "middle", tags: ["动词", "认知"] },
    { word: "understand", phonetic: "/ˌʌndəˈstænd/", meaning: "理解", example: "Do you understand the question?", exampleCn: "你理解这个问题吗？", level: "middle", tags: ["动词", "认知"] },
    { word: "weather", phonetic: "/ˈweðə(r)/", meaning: "天气", example: "What's the weather like today?", exampleCn: "今天天气怎么样？", level: "middle", tags: ["自然", "日常"] },
    { word: "journey", phonetic: "/ˈdʒɜːni/", meaning: "旅程", example: "Life is a journey, not a destination.", exampleCn: "人生是一场旅程，而非终点。", level: "middle", tags: ["抽象", "比喻"] },
    { word: "knowledge", phonetic: "/ˈnɒlɪdʒ/", meaning: "知识", example: "Knowledge is power.", exampleCn: "知识就是力量。", level: "middle", tags: ["抽象", "学习"] },

    // 高中级别
    { word: "analysis", phonetic: "/əˈnæləsɪs/", meaning: "分析", example: "The report requires careful analysis.", exampleCn: "这份报告需要仔细分析。", level: "high", tags: ["学术", "思维"] },
    { word: "challenge", phonetic: "/ˈtʃælɪndʒ/", meaning: "挑战", example: "Learning a new language is a challenge.", exampleCn: "学习一门新语言是一个挑战。", level: "high", tags: ["抽象", "积极"] },
    { word: "environment", phonetic: "/ɪnˈvaɪrənmənt/", meaning: "环境", example: "We must protect the environment.", exampleCn: "我们必须保护环境。", level: "high", tags: ["环保", "社会"] },
    { word: "experience", phonetic: "/ɪkˈspɪəriəns/", meaning: "经验；经历", example: "She has five years of work experience.", exampleCn: "她有五年的工作经验。", level: "high", tags: ["抽象", "职业"] },
    { word: "opportunity", phonetic: "/ˌɒpəˈtjuːnəti/", meaning: "机会", example: "This is a great opportunity for you.", exampleCn: "这对你来说是一个好机会。", level: "high", tags: ["抽象", "积极"] },
    { word: "perspective", phonetic: "/pəˈspektɪv/", meaning: "观点；视角", example: "From my perspective, this is a good idea.", exampleCn: "从我的角度来看，这是个好主意。", level: "high", tags: ["学术", "思维"] },
    { word: "significant", phonetic: "/sɪɡˈnɪfɪkənt/", meaning: "重要的；显著的", example: "There has been a significant improvement.", exampleCn: "已经有了显著的改善。", level: "high", tags: ["形容词", "学术"] },
    { word: "technology", phonetic: "/tekˈnɒlədʒi/", meaning: "技术", example: "Technology is changing our lives.", exampleCn: "技术正在改变我们的生活。", level: "high", tags: ["科技", "现代"] },
    { word: "traditional", phonetic: "/trəˈdɪʃənl/", meaning: "传统的", example: "We should preserve traditional culture.", exampleCn: "我们应该保护传统文化。", level: "high", tags: ["文化", "历史"] },
    { word: "university", phonetic: "/ˌjuːnɪˈvɜːsəti/", meaning: "大学", example: "He studies at a top university.", exampleCn: "他在一所顶尖大学学习。", level: "high", tags: ["教育", "地点"] },

    // 四级级别
    { word: "abundant", phonetic: "/əˈbʌndənt/", meaning: "丰富的；大量的", example: "The region has abundant natural resources.", exampleCn: "这个地区有丰富的自然资源。", level: "cet4", tags: ["形容词", "程度"] },
    { word: "accomplish", phonetic: "/əˈkʌmplɪʃ/", meaning: "完成；实现", example: "She accomplished her mission successfully.", exampleCn: "她成功完成了她的使命。", level: "cet4", tags: ["动词", "成就"] },
    { word: "available", phonetic: "/əˈveɪləbl/", meaning: "可用的；有空的", example: "Is this room available tonight?", exampleCn: "这个房间今晚有空吗？", level: "cet4", tags: ["形容词", "状态"] },
    { word: "circumstance", phonetic: "/ˈsɜːkəmstəns/", meaning: "情况；环境", example: "Under no circumstances should you give up.", exampleCn: "在任何情况下你都不应该放弃。", level: "cet4", tags: ["名词", "条件"] },
    { word: "consequence", phonetic: "/ˈkɒnsɪkwəns/", meaning: "结果；后果", example: "You must face the consequences of your actions.", exampleCn: "你必须面对你行为的后果。", level: "cet4", tags: ["名词", "因果"] },
    { word: "contemporary", phonetic: "/kənˈtemprəri/", meaning: "当代的；同时代的", example: "She studies contemporary art.", exampleCn: "她研究当代艺术。", level: "cet4", tags: ["形容词", "时间"] },
    { word: "demonstrate", phonetic: "/ˈdemənstreɪt/", meaning: "证明；演示", example: "Let me demonstrate how it works.", exampleCn: "让我演示一下它是如何工作的。", level: "cet4", tags: ["动词", "学术"] },
    { word: "efficient", phonetic: "/ɪˈfɪʃnt/", meaning: "高效的", example: "This machine is very efficient.", exampleCn: "这台机器非常高效。", level: "cet4", tags: ["形容词", "特征"] },
    { word: "establish", phonetic: "/ɪˈstæblɪʃ/", meaning: "建立；确立", example: "The company was established in 1990.", exampleCn: "这家公司成立于1990年。", level: "cet4", tags: ["动词", "正式"] },
    { word: "fundamental", phonetic: "/ˌfʌndəˈmentl/", meaning: "基本的；根本的", example: "Reading is a fundamental skill.", exampleCn: "阅读是一项基本技能。", level: "cet4", tags: ["形容词", "程度"] },

    // PET级别 (剑桥英语B1)
    { word: "accommodation", phonetic: "/əˌkɒməˈdeɪʃn/", meaning: "住宿", example: "The price includes flights and accommodation.", exampleCn: "这个价格包含机票和住宿。", level: "pet", tags: ["旅行", "名词"] },
    { word: "appointment", phonetic: "/əˈpɔɪntmənt/", meaning: "约会；预约", example: "I have a doctor's appointment at 3 PM.", exampleCn: "我下午3点有一个医生预约。", level: "pet", tags: ["健康", "名词"] },
    { word: "anxious", phonetic: "/ˈæŋkʃəs/", meaning: "焦虑的；担忧的", example: "She felt anxious about the exam.", exampleCn: "她对考试感到焦虑。", level: "pet", tags: ["情感", "形容词"] },
    { word: "arrangement", phonetic: "/əˈreɪndʒmənt/", meaning: "安排；布置", example: "We made arrangements for the meeting.", exampleCn: "我们为会议做了安排。", level: "pet", tags: ["组织", "名词"] },
    { word: "benefit", phonetic: "/ˈbenɪfɪt/", meaning: "好处；益处", example: "Exercise has many health benefits.", exampleCn: "运动有很多健康益处。", level: "pet", tags: ["抽象", "名词"] },
    { word: "career", phonetic: "/kəˈrɪə(r)/", meaning: "职业；事业", example: "She has a successful career in medicine.", exampleCn: "她在医学领域有一份成功的职业。", level: "pet", tags: ["工作", "名词"] },
    { word: "comfortable", phonetic: "/ˈkʌmftəbl/", meaning: "舒适的", example: "This chair is very comfortable.", exampleCn: "这把椅子非常舒适。", level: "pet", tags: ["形容词", "描述"] },
    { word: "communication", phonetic: "/kəˌmjuːnɪˈkeɪʃn/", meaning: "交流；沟通", example: "Good communication is essential in business.", exampleCn: "良好的沟通在商业中至关重要。", level: "pet", tags: ["抽象", "名词"] },
    { word: "confident", phonetic: "/ˈkɒnfɪdənt/", meaning: "自信的", example: "He is confident about passing the test.", exampleCn: "他对通过考试很有信心。", level: "pet", tags: ["情感", "形容词"] },
    { word: "convenient", phonetic: "/kənˈviːniənt/", meaning: "方便的", example: "The supermarket is very convenient for us.", exampleCn: "这家超市对我们来说很方便。", level: "pet", tags: ["形容词", "描述"] },
    { word: "curious", phonetic: "/ˈkjʊəriəs/", meaning: "好奇的", example: "I'm curious to know what happened.", exampleCn: "我很好奇发生了什么。", level: "pet", tags: ["情感", "形容词"] },
    { word: "delighted", phonetic: "/dɪˈlaɪtɪd/", meaning: "高兴的；愉快的", example: "I'm delighted to meet you.", exampleCn: "很高兴见到你。", level: "pet", tags: ["情感", "形容词"] },
    { word: "destination", phonetic: "/ˌdestɪˈneɪʃn/", meaning: "目的地", example: "Paris is a popular tourist destination.", exampleCn: "巴黎是一个热门旅游目的地。", level: "pet", tags: ["旅行", "名词"] },
    { word: "embarrassed", phonetic: "/ɪmˈbærəst/", meaning: "尴尬的", example: "I felt embarrassed when I forgot her name.", exampleCn: "当我忘记她的名字时，我感到很尴尬。", level: "pet", tags: ["情感", "形容词"] },
    { word: "equipment", phonetic: "/ɪˈkwɪpmənt/", meaning: "设备；器材", example: "We need to buy some sports equipment.", exampleCn: "我们需要买一些运动器材。", level: "pet", tags: ["物品", "名词"] },
    { word: "exhausted", phonetic: "/ɪɡˈzɔːstɪd/", meaning: "筋疲力尽的", example: "I'm exhausted after the long journey.", exampleCn: "长途旅行后我筋疲力尽了。", level: "pet", tags: ["情感", "形容词"] },
    { word: "experience", phonetic: "/ɪkˈspɪəriəns/", meaning: "经历；经验", example: "She has a lot of teaching experience.", exampleCn: "她有很多教学经验。", level: "pet", tags: ["抽象", "名词"] },
    { word: "facility", phonetic: "/fəˈsɪləti/", meaning: "设施；设备", example: "The hotel has excellent sports facilities.", exampleCn: "这家酒店有优秀的体育设施。", level: "pet", tags: ["建筑", "名词"] },
    { word: "familiar", phonetic: "/fəˈmɪliə(r)/", meaning: "熟悉的", example: "Are you familiar with this city?", exampleCn: "你熟悉这座城市吗？", level: "pet", tags: ["形容词", "认知"] },
    { word: "fascinating", phonetic: "/ˈfæsɪneɪtɪŋ/", meaning: "迷人的", example: "The museum was absolutely fascinating.", exampleCn: "这个博物馆非常迷人。", level: "pet", tags: ["形容词", "描述"] },
    { word: "frightened", phonetic: "/ˈfraɪtnd/", meaning: "害怕的", example: "The dog was frightened of fireworks.", exampleCn: "这只狗害怕烟花。", level: "pet", tags: ["情感", "形容词"] },
    { word: "generous", phonetic: "/ˈdʒenərəs/", meaning: "慷慨的", example: "He is generous with his time and money.", exampleCn: "他在时间和金钱上都很慷慨。", level: "pet", tags: ["性格", "形容词"] },
    { word: "grateful", phonetic: "/ˈɡreɪtfl/", meaning: "感激的", example: "I'm grateful for your help.", exampleCn: "我很感激你的帮助。", level: "pet", tags: ["情感", "形容词"] },
    { word: "guarantee", phonetic: "/ˌɡærənˈtiː/", meaning: "保证；担保", example: "The product comes with a money-back guarantee.", exampleCn: "这个产品带退款保证。", level: "pet", tags: ["商业", "名词"] },
    { word: "impression", phonetic: "/ɪmˈpreʃn/", meaning: "印象", example: "What was your first impression of him?", exampleCn: "你对他的第一印象是什么？", level: "pet", tags: ["抽象", "名词"] },
    { word: "independent", phonetic: "/ˌɪndɪˈpendənt/", meaning: "独立的", example: "She is very independent for her age.", exampleCn: "就她的年龄而言，她很独立。", level: "pet", tags: ["性格", "形容词"] },
    { word: "influence", phonetic: "/ˈɪnfluəns/", meaning: "影响", example: "Her parents had a big influence on her career choice.", exampleCn: "她的父母对她的职业选择有很大影响。", level: "pet", tags: ["抽象", "名词"] },
    { word: "luggage", phonetic: "/ˈlʌɡɪdʒ/", meaning: "行李", example: "How much luggage are you taking?", exampleCn: "你要带多少行李？", level: "pet", tags: ["旅行", "名词"] },
    { word: "opportunity", phonetic: "/ˌɒpəˈtjuːnəti/", meaning: "机会", example: "This is a great opportunity to learn.", exampleCn: "这是一个很好的学习机会。", level: "pet", tags: ["抽象", "名词"] },
    { word: "patient", phonetic: "/ˈpeɪʃnt/", meaning: "耐心的", example: "Teachers need to be patient with students.", exampleCn: "老师需要对学生有耐心。", level: "pet", tags: ["性格", "形容词"] },
    { word: "pollution", phonetic: "/pəˈluːʃn/", meaning: "污染", example: "We need to reduce air pollution.", exampleCn: "我们需要减少空气污染。", level: "pet", tags: ["环境", "名词"] },
    { word: "practical", phonetic: "/ˈpræktɪkl/", meaning: "实用的", example: "This is a practical solution to the problem.", exampleCn: "这是解决这个问题的实用方案。", level: "pet", tags: ["形容词", "描述"] },
    { word: "qualification", phonetic: "/ˌkwɒlɪfɪˈkeɪʃn/", meaning: "资格；学历", example: "What qualifications do you have?", exampleCn: "你有什么学历/资格？", level: "pet", tags: ["工作", "名词"] },
    { word: "recommend", phonetic: "/ˌrekəˈmend/", meaning: "推荐", example: "Can you recommend a good restaurant?", exampleCn: "你能推荐一家好餐厅吗？", level: "pet", tags: ["动词", "社交"] },
    { word: "recycle", phonetic: "/ˌriːˈsaɪkl/", meaning: "回收", example: "We should recycle paper and glass.", exampleCn: "我们应该回收纸张和玻璃。", level: "pet", tags: ["环境", "动词"] },
    { word: "responsible", phonetic: "/rɪˈspɒnsəbl/", meaning: "负责的", example: "He is responsible for the project.", exampleCn: "他负责这个项目。", level: "pet", tags: ["性格", "形容词"] },
    { word: "situation", phonetic: "/ˌsɪtʃuˈeɪʃn/", meaning: "情况；形势", example: "The economic situation is improving.", exampleCn: "经济形势正在好转。", level: "pet", tags: ["抽象", "名词"] },
    { word: "uncomfortable", phonetic: "/ʌnˈkʌmftəbl/", meaning: "不舒服的", example: "The chair is hard and uncomfortable.", exampleCn: "这把椅子很硬，不舒服。", level: "pet", tags: ["形容词", "描述"] },
    { word: "variety", phonetic: "/vəˈraɪəti/", meaning: "多样性；种类", example: "The shop sells a wide variety of products.", exampleCn: "这家店销售各种各样的产品。", level: "pet", tags: ["抽象", "名词"] },

    // 六级级别
    { word: "ambiguous", phonetic: "/æmˈbɪɡjuəs/", meaning: "模棱两可的", example: "His answer was ambiguous and confusing.", exampleCn: "他的回答模棱两可，令人困惑。", level: "cet6", tags: ["形容词", "语言"] },
    { word: "comprehensive", phonetic: "/ˌkɒmprɪˈhensɪv/", meaning: "全面的；综合的", example: "We need a comprehensive plan.", exampleCn: "我们需要一个全面的计划。", level: "cet6", tags: ["形容词", "范围"] },
    { word: "controversial", phonetic: "/ˌkɒntrəˈvɜːʃl/", meaning: "有争议的", example: "This is a controversial topic.", exampleCn: "这是一个有争议的话题。", level: "cet6", tags: ["形容词", "社会"] },
    { word: "deteriorate", phonetic: "/dɪˈtɪəriəreɪt/", meaning: "恶化", example: "The situation continues to deteriorate.", exampleCn: "情况持续恶化。", level: "cet6", tags: ["动词", "负面"] },
    { word: "elaborate", phonetic: "/ɪˈlæbərət/", meaning: "详尽的；精心制作的", example: "She gave an elaborate explanation.", exampleCn: "她给出了详尽的解释。", level: "cet6", tags: ["形容词", "描述"] },
    { word: "hypothesis", phonetic: "/haɪˈpɒθəsɪs/", meaning: "假设", example: "This hypothesis needs to be tested.", exampleCn: "这个假设需要被验证。", level: "cet6", tags: ["名词", "学术"] },
    { word: "incentive", phonetic: "/ɪnˈsentɪv/", meaning: "激励；动机", example: "Money is not the only incentive.", exampleCn: "金钱不是唯一的激励。", level: "cet6", tags: ["名词", "心理"] },
    { word: "intrinsic", phonetic: "/ɪnˈtrɪnzɪk/", meaning: "内在的；本质的", example: "The painting has intrinsic value.", exampleCn: "这幅画有内在价值。", level: "cet6", tags: ["形容词", "抽象"] },
    { word: "prerequisite", phonetic: "/priːˈrekwəzɪt/", meaning: "先决条件", example: "A degree is a prerequisite for this job.", exampleCn: "学位是这份工作的先决条件。", level: "cet6", tags: ["名词", "条件"] },
    { word: "sophisticated", phonetic: "/səˈfɪstɪkeɪtɪd/", meaning: "复杂的；精密的", example: "This is a sophisticated system.", exampleCn: "这是一个精密的系统。", level: "cet6", tags: ["形容词", "特征"] },

    // Think 2 Unit 6 No Planet B - 环保主题词汇 (子库: Think 2 U6 Reading 1)
    { word: "endangered", phonetic: "/ɪnˈdeɪndʒəd/", meaning: "濒危的；将要灭绝的", example: "The panda is an endangered species, and we need to protect it.", exampleCn: "熊猫是濒危物种，我们需要保护它。", level: "pet", tags: ["环保", "形容词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "species", phonetic: "/ˈspiːʃiːz/", meaning: "物种；种类", example: "There are many different species of birds that live in this forest.", exampleCn: "这片森林里生活着许多不同种类的鸟。", level: "pet", tags: ["环保", "生物"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "disappear", phonetic: "/ˌdɪsəˈpɪə/", meaning: "消失；不见", example: "The sun disappears behind the mountains at sunset.", exampleCn: "日落时太阳消失在山后。", level: "pet", tags: ["动词", "变化"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "expect", phonetic: "/ɪkˈspekt/", meaning: "预期；期待", example: "I expect that it will rain later today, so I brought my umbrella.", exampleCn: "我预计今天晚些时候会下雨，所以我带了伞。", level: "pet", tags: ["动词", "认知"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "plastic", phonetic: "/ˈplæstɪk/", meaning: "塑料；塑胶的", example: "Many products are made of plastic, such as water bottles and toys.", exampleCn: "许多产品都是由塑料制成的，比如水瓶和玩具。", level: "pet", tags: ["环保", "材料"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "reaction", phonetic: "/rɪˈækʃən/", meaning: "反应；反作用", example: "His reaction to the news was one of shock and disbelief.", exampleCn: "他对这个消息的反应是震惊和难以置信。", level: "pet", tags: ["名词", "抽象"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "national", phonetic: "/ˈnæʃənəl/", meaning: "国家的；全国性的", example: "The national anthem is played at the beginning of every sports game.", exampleCn: "每场体育比赛开始时都会演奏国歌。", level: "pet", tags: ["形容词", "国家"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "local", phonetic: "/ˈləʊkəl/", meaning: "当地的；本地的", example: "The local farmers market sells fresh produce from nearby farms.", exampleCn: "当地农贸市场销售来自附近农场的新鲜农产品。", level: "pet", tags: ["形容词", "地点"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "cause", phonetic: "/kɔːz/", meaning: "原因；起因；引起", example: "The cause of the fire is still under investigation.", exampleCn: "火灾的原因仍在调查中。", level: "pet", tags: ["名词", "动词", "因果"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "pollute", phonetic: "/pəˈluːt/", meaning: "污染；弄脏", example: "Factories that release chemicals into the air can pollute the environment.", exampleCn: "向空气中排放化学物质的工厂会污染环境。", level: "pet", tags: ["环保", "动词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "pollution", phonetic: "/pəˈluːʃn/", meaning: "污染；污染物", example: "The pollution from factories is causing health problems for people who live nearby.", exampleCn: "工厂造成的污染给附近居民带来了健康问题。", level: "pet", tags: ["环保", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "leader", phonetic: "/ˈliːdə/", meaning: "领导；领袖", example: "The team leader is responsible for making sure everyone knows what to do.", exampleCn: "团队领导负责确保每个人都知道该做什么。", level: "pet", tags: ["名词", "人物"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "affect", phonetic: "/əˈfekt/", meaning: "影响；影响到", example: "The rainy weather affected our plans to go to the beach.", exampleCn: "下雨的天气影响了我们去海滩的计划。", level: "pet", tags: ["动词", "因果"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "climate", phonetic: "/ˈklaɪmət/", meaning: "气候；气氛", example: "The climate in this region is usually hot and dry.", exampleCn: "这个地区的气候通常炎热干燥。", level: "pet", tags: ["环保", "名词", "自然"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "generation", phonetic: "/ˌdʒenəˈreɪʃn/", meaning: "一代人；同辈人", example: "The older generation often has different opinions about technology than the younger generation.", exampleCn: "老一辈人对技术的看法往往与年轻一代不同。", level: "pet", tags: ["名词", "社会"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "situation", phonetic: "/ˌsɪtʃuˈeɪʃn/", meaning: "情况；形势", example: "The situation in the city is getting worse due to the increase in crime.", exampleCn: "由于犯罪率上升，城市的情况正在恶化。", level: "pet", tags: ["名词", "抽象"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "result", phonetic: "/rɪˈzʌlt/", meaning: "结果；导致", example: "The result of the experiment showed that the hypothesis was correct.", exampleCn: "实验结果表明假设是正确的。", level: "pet", tags: ["名词", "因果"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "destroy", phonetic: "/dɪˈstrɔɪ/", meaning: "毁灭；摧毁", example: "The hurricane destroyed many homes and buildings in the area.", exampleCn: "飓风摧毁了该地区许多房屋和建筑物。", level: "pet", tags: ["动词", "负面"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "express", phonetic: "/ɪkˈspres/", meaning: "表达；表露", example: "She expressed her gratitude to her parents for supporting her.", exampleCn: "她向父母表达了对她支持的感激之情。", level: "pet", tags: ["动词", "交流"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "opinion", phonetic: "/əˈpɪnjən/", meaning: "意见；看法", example: "Everyone has their own opinion about what is the best type of music.", exampleCn: "每个人对什么是最好的音乐类型都有自己的看法。", level: "pet", tags: ["名词", "思维"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "behaviour", phonetic: "/bɪˈheɪvjə/", meaning: "行为；举止", example: "The teacher praised the students for their good behaviour during the field trip.", exampleCn: "老师表扬了学生们在郊游中的良好行为。", level: "pet", tags: ["名词", "社会"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "material", phonetic: "/məˈtɪəriəl/", meaning: "材料；物质的", example: "The dress is made of a soft and comfortable material.", exampleCn: "这条裙子由柔软舒适的材料制成。", level: "pet", tags: ["名词", "材料"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "promise", phonetic: "/ˈprɒmɪs/", meaning: "承诺；许诺", example: "She made a promise to always be there for her best friend.", exampleCn: "她承诺永远支持她最好的朋友。", level: "pet", tags: ["名词", "动词", "抽象"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "politician", phonetic: "/ˌpɒlɪˈtɪʃən/", meaning: "政治家；政客", example: "The politician promised to improve the healthcare system if he was elected.", exampleCn: "这位政治家承诺如果当选将改善医疗系统。", level: "pet", tags: ["名词", "人物", "政治"], subLibrary: "think2-u6-reading1", wordType: "认读" },
    { word: "activist", phonetic: "/ˈæktɪvɪst/", meaning: "活动家；积极分子", example: "The environmental activist organized a protest to stop the construction of a new factory.", exampleCn: "这位环保活动家组织抗议活动以阻止新工厂的建设。", level: "pet", tags: ["名词", "人物", "环保"], subLibrary: "think2-u6-reading1", wordType: "认读" },
    { word: "campaign", phonetic: "/kæmˈpeɪn/", meaning: "运动；活动；发起运动", example: "The campaign to reduce plastic waste has been successful in many countries.", exampleCn: "减少塑料垃圾的运动在许多国家都取得了成功。", level: "pet", tags: ["名词", "动词", "环保"], subLibrary: "think2-u6-reading1", wordType: "认读" },
    { word: "fountain", phonetic: "/ˈfaʊntɪn/", meaning: "喷泉；水池", example: "The children played in the fountain on a hot summer day.", exampleCn: "孩子们在一个炎热的夏日在喷泉里玩耍。", level: "pet", tags: ["名词", "建筑"], subLibrary: "think2-u6-reading1", wordType: "认读" },
    { word: "environmentally", phonetic: "/ɪnˌvaɪrənˈmentəli/", meaning: "环境地；环保地", example: "Many people are trying to live more environmentally friendly lifestyles.", exampleCn: "许多人正在努力过更环保的生活方式。", level: "pet", tags: ["副词", "环保"], subLibrary: "think2-u6-reading1", wordType: "认读" },
    { word: "single-use", phonetic: "/ˌsɪŋɡl ˈjuːs/", meaning: "一次性的", example: "Plastic straws are an example of single-use items that are harmful to the environment.", exampleCn: "塑料吸管是对环境有害的一次性用品的例子。", level: "pet", tags: ["形容词", "环保"], subLibrary: "think2-u6-reading1", wordType: "认读" },
    { word: "natural resources", phonetic: "", meaning: "自然资源", example: "We must protect our natural resources.", exampleCn: "我们必须保护我们的自然资源。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "renewable energy", phonetic: "", meaning: "可再生能源", example: "Solar and wind are types of renewable energy.", exampleCn: "太阳能和风能是可再生能源的类型。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "fossil fuels", phonetic: "", meaning: "化石燃料", example: "Burning fossil fuels causes air pollution.", exampleCn: "燃烧化石燃料会造成空气污染。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "solar power", phonetic: "", meaning: "太阳能", example: "Many homes now use solar power.", exampleCn: "许多家庭现在使用太阳能。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "wind power", phonetic: "", meaning: "风能", example: "Wind power is a clean source of energy.", exampleCn: "风能是一种清洁能源。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "hydroelectric power", phonetic: "", meaning: "水能", example: "Hydroelectric power comes from water.", exampleCn: "水力发电来自水。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "clean air", phonetic: "", meaning: "清洁空气", example: "Everyone has the right to clean air.", exampleCn: "每个人都有享受清洁空气的权利。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "clean water", phonetic: "", meaning: "清洁水源", example: "Clean water is essential for life.", exampleCn: "清洁的水对生命至关重要。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "fresh water", phonetic: "", meaning: "淡水", example: "Fresh water is becoming scarce.", exampleCn: "淡水正变得稀缺。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "wildlife", phonetic: "", meaning: "野生动物", example: "We need to protect wildlife in the area.", exampleCn: "我们需要保护该地区的野生动物。", level: "pet", tags: ["环保", "资源", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "habitat", phonetic: "", meaning: "栖息地", example: "The forest is the natural habitat of many animals.", exampleCn: "这片森林是许多动物的自然栖息地。", level: "pet", tags: ["环保", "资源", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "precious fuels", phonetic: "", meaning: "珍贵燃料", example: "Wood and coal are precious fuels that we should use wisely.", exampleCn: "木材和煤是珍贵燃料，我们应该明智使用。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "organic vegetables", phonetic: "", meaning: "有机蔬菜", example: "She only buys organic vegetables.", exampleCn: "她只买有机蔬菜。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "local farms", phonetic: "", meaning: "本地农场", example: "Buying from local farms supports the community economy.", exampleCn: "从本地农场购买支持社区经济。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "spare land", phonetic: "", meaning: "闲置土地", example: "Spare land in the city can be turned into community gardens.", exampleCn: "城市中的闲置土地可以变成社区花园。", level: "pet", tags: ["环保", "资源", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "pollution", phonetic: "", meaning: "污染", example: "Air pollution is a serious problem in cities.", exampleCn: "空气污染是城市中的一个严重问题。", level: "pet", tags: ["环保", "问题", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "single-use plastics", phonetic: "", meaning: "一次性塑料", example: "We should reduce single-use plastics.", exampleCn: "我们应该减少一次性塑料的使用。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "plastic waste", phonetic: "", meaning: "塑料垃圾", example: "Plastic waste harms ocean life.", exampleCn: "塑料垃圾危害海洋生物。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "litter", phonetic: "", meaning: "乱扔垃圾", example: "Please do not litter in the park.", exampleCn: "请不要在公园里乱扔垃圾。", level: "pet", tags: ["环保", "问题", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "rubbish / trash", phonetic: "", meaning: "垃圾", example: "We should reduce the amount of rubbish we produce.", exampleCn: "我们应该减少产生的垃圾量。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "climate change", phonetic: "", meaning: "气候变化", example: "Climate change affects everyone on Earth.", exampleCn: "气候变化影响着地球上的每个人。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "global warming", phonetic: "", meaning: "全球变暖", example: "Global warming is causing sea levels to rise.", exampleCn: "全球变暖正在导致海平面上升。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "deforestation", phonetic: "", meaning: "森林砍伐", example: "Deforestation destroys animal habitats.", exampleCn: "森林砍伐破坏了动物栖息地。", level: "pet", tags: ["环保", "问题", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "endangered animals / species", phonetic: "", meaning: "濒危动物 / 物种", example: "Many endangered animals need immediate protection.", exampleCn: "许多濒危动物需要立即保护。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "loss of habitat", phonetic: "", meaning: "栖息地丧失", example: "Loss of habitat is the main threat to wildlife survival.", exampleCn: "栖息地丧失是对野生动物生存的主要威胁。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "hunting", phonetic: "", meaning: "狩猎", example: "Illegal hunting has reduced the tiger population dramatically.", exampleCn: "非法狩猎大幅减少了老虎的数量。", level: "pet", tags: ["环保", "问题", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "waste", phonetic: "", meaning: "浪费", example: "Food waste is a serious problem in developed countries.", exampleCn: "食物浪费是发达国家的一个严重问题。", level: "pet", tags: ["环保", "问题", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "traffic jams", phonetic: "", meaning: "交通拥堵", example: "Traffic jams contribute to air pollution in big cities.", exampleCn: "交通拥堵加剧大城市的空气污染。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "smog", phonetic: "", meaning: "烟雾", example: "Smog makes it difficult to breathe on polluted days.", exampleCn: "烟雾使得污染天气难以呼吸。", level: "pet", tags: ["环保", "问题", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "lung infections", phonetic: "", meaning: "肺部感染", example: "Air pollution can cause serious lung infections.", exampleCn: "空气污染可能导致严重的肺部感染。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "eye infections", phonetic: "", meaning: "眼部感染", example: "Dust and pollution may lead to eye infections.", exampleCn: "灰尘和污染可能导致眼部感染。", level: "pet", tags: ["环保", "问题", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "extinct", phonetic: "", meaning: "灭绝", example: "Many species go extinct every year due to human activities.", exampleCn: "由于人类活动，每年都有许多物种灭绝。", level: "pet", tags: ["环保", "问题", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "flood", phonetic: "", meaning: "洪水", example: "Heavy rains caused a severe flood in the region.", exampleCn: "暴雨在该地区造成严重洪水。", level: "pet", tags: ["环保", "问题", "名词"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "use renewable energy", phonetic: "", meaning: "使用可再生能源", example: "Governments should encourage people to use renewable energy.", exampleCn: "政府应该鼓励人们使用可再生能源。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "save energy / water", phonetic: "", meaning: "节约能源 / 水", example: "We should save energy and water in our daily lives.", exampleCn: "我们应该在日常生活中节约能源和水。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "reduce waste", phonetic: "", meaning: "减少浪费", example: "Businesses need to find ways to reduce waste.", exampleCn: "企业需要找到减少浪费的方法。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "reuse things", phonetic: "", meaning: "重复使用", example: "It is important to reuse things instead of throwing them away.", exampleCn: "重复使用物品而不是扔掉它们很重要。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "recycle paper / plastic / glass", phonetic: "", meaning: "回收利用", example: "We should recycle paper and glass.", exampleCn: "我们应该回收纸张和玻璃。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "ban single-use plastics", phonetic: "", meaning: "禁止一次性塑料", example: "Many countries have decided to ban single-use plastics.", exampleCn: "许多国家已决定禁止一次性塑料。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "set up environmental organizations", phonetic: "", meaning: "成立环保组织", example: "Communities can set up environmental organizations to promote awareness.", exampleCn: "社区可以成立环保组织来提高意识。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "plant trees / vegetables", phonetic: "", meaning: "种树 / 种植蔬菜", example: "Schools encourage students to plant trees and vegetables.", exampleCn: "学校鼓励学生种树和种植蔬菜。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "use energy-saving light bulbs", phonetic: "", meaning: "使用节能灯泡", example: "You can use energy-saving light bulbs to reduce electricity consumption.", exampleCn: "你可以使用节能灯泡来减少电力消耗。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "use public transport / bicycles", phonetic: "", meaning: "乘坐公共交通 / 骑自行车", example: "It is better to use public transport and bicycles than drive cars.", exampleCn: "使用公共交通和骑自行车比开车更好。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "create car-free zones", phonetic: "", meaning: "设立无车区", example: "The city plans to create car-free zones in the downtown area.", exampleCn: "该市计划在市中心创建无车区。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "build pedestrian areas / cycleways", phonetic: "", meaning: "建设步行区 / 自行车道", example: "We need to build pedestrian areas and cycleways for safer transport.", exampleCn: "我们需要建设步行区和自行车道以实现更安全的交通。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "use environmentally-friendly materials", phonetic: "", meaning: "使用环保材料", example: "Manufacturers should use environmentally-friendly materials.", exampleCn: "制造商应该使用环保材料。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "pass stricter laws", phonetic: "", meaning: "出台更严格的法律", example: "The government needs to pass stricter laws on pollution.", exampleCn: "政府需要通过更严格的污染法规。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "raise awareness", phonetic: "", meaning: "提高环保意识", example: "Educational campaigns help raise awareness about environmental issues.", exampleCn: "教育活动有助于提高对环境问题的认识。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "clean up the environment / riverbanks", phonetic: "", meaning: "清理环境 / 河岸", example: "Volunteers work hard to clean up the environment and riverbanks.", exampleCn: "志愿者努力清理环境和河岸。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "use sealed stoves", phonetic: "", meaning: "使用密封炉灶", example: "Rural families can use sealed stoves to reduce indoor air pollution.", exampleCn: "农村家庭可以使用密封炉灶来减少室内空气污染。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "camera trap programmes", phonetic: "", meaning: "相机陷阱项目", example: "Camera trap programmes help monitor endangered wildlife.", exampleCn: "相机陷阱项目帮助监测濒危野生动物。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "incredible edible projects", phonetic: "", meaning: "可食用城市项目", example: "Incredible edible projects encourage urban gardening.", exampleCn: "可食用城市项目鼓励城市园艺。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "protect wildlife / habitats", phonetic: "", meaning: "保护野生动物 / 栖息地", example: "We need to protect wildlife in the area.", exampleCn: "我们需要保护该地区的野生动物。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" },
    { word: "never give up campaigning", phonetic: "", meaning: "坚持环保行动", example: "Environmental activists never give up campaigning for change.", exampleCn: "环保活动家永不放弃为变革而行动。", level: "pet", tags: ["环保", "解决方案", "短语"], subLibrary: "think2-u6-reading1", wordType: "背记" }
];

// 单词难度级别配置
const LEVEL_CONFIG = {
    elementary: { name: "小学", color: "#10b981" },
    middle: { name: "初中", color: "#3b82f6" },
    high: { name: "高中", color: "#8b5cf6" },
    pet: { name: "PET", color: "#ec4899" },
    cet4: { name: "四级", color: "#f59e0b" },
    cet6: { name: "六级", color: "#ef4444" }
};

// 子库配置
const SUB_LIBRARY_CONFIG = {
    "think2-u6-reading1": {
        name: "Think 2 U6 Reading 1",
        description: "Hot Topic: Saving the Earth - 环保主题阅读词汇",
        color: "#059669",
        source: "P56 Think 2 U6 Reading 1.pdf"
    }
};

// 获取单词数据
function getWordsByLevel(level) {
    if (level === 'all') return WORDS_DATABASE;
    return WORDS_DATABASE.filter(word => word.level === level);
}

// 获取随机单词
function getRandomWords(count, level = 'all', excludeIds = []) {
    let words = getWordsByLevel(level).filter(w => !excludeIds.includes(w.word));
    const result = [];

    for (let i = 0; i < count && words.length > 0; i++) {
        const index = Math.floor(Math.random() * words.length);
        result.push(words.splice(index, 1)[0]);
    }

    return result;
}

// 获取干扰选项（用于选择题）
function getDistractors(correctWord, count = 3) {
    const distractors = WORDS_DATABASE
        .filter(w => w.word !== correctWord.word && w.level === correctWord.level)
        .sort(() => Math.random() - 0.5)
        .slice(0, count);
    return distractors.map(w => w.meaning);
}

// 根据难度级别获取颜色
function getLevelColor(level) {
    return LEVEL_CONFIG[level]?.color || '#6366f1';
}

function getLevelName(level) {
    return LEVEL_CONFIG[level]?.name || level;
}

// 获取子库中的单词
function getWordsBySubLibrary(subLibraryId) {
    if (subLibraryId === 'all') return WORDS_DATABASE;
    return WORDS_DATABASE.filter(word => word.subLibrary === subLibraryId);
}

// 获取所有子库列表
function getSubLibraries() {
    return Object.entries(SUB_LIBRARY_CONFIG).map(([id, config]) => ({
        id,
        ...config
    }));
}

// 获取子库信息
function getSubLibraryInfo(subLibraryId) {
    return SUB_LIBRARY_CONFIG[subLibraryId] || null;
}

// 获取子库颜色
function getSubLibraryColor(subLibraryId) {
    return SUB_LIBRARY_CONFIG[subLibraryId]?.color || '#6366f1';
}

// 单词记忆辅助数据（词根词缀、联想记忆等）
const WORD_ASSOCIATIONS = {
    // 词根词缀映射
    roots: {
        'accom': { root: 'accom-', meaning: '朝向、一起', origin: '拉丁语' },
        'appoint': { root: '-point-', meaning: '点、指向', origin: '拉丁语' },
        'anxi': { root: 'anxi-', meaning: '焦虑、担忧', origin: '拉丁语' },
        'arrange': { root: 'range-', meaning: '排列、顺序', origin: '古法语' },
        'bene': { root: 'bene-', meaning: '好', origin: '拉丁语' },
        'circum': { root: 'circum-', meaning: '周围', origin: '拉丁语' },
        'con': { root: 'con-', meaning: '一起、共同', origin: '拉丁语' },
        'de': { root: 'de-', meaning: '向下、完全', origin: '拉丁语' },
        'ex': { root: 'ex-', meaning: '向外、出', origin: '拉丁语' },
        'in': { root: 'in-', meaning: '向内、进入', origin: '拉丁语' },
        'ment': { root: '-ment', meaning: '状态、结果', origin: '拉丁语' },
        'tion': { root: '-tion', meaning: '动作、状态', origin: '拉丁语' }
    },

    // 常见词的记忆技巧
    memoryTips: {
        'abundant': 'abun音似"阿本"，dant像"蛋挞"→阿本的蛋挞数量丰富',
        'accomplish': 'ac(一再)+compl(完成)+ish→一再完成→达成',
        'accommodation': 'accommodate(容纳)+ion→能容纳人的地方→住宿',
        'analysis': 'ana(分开)+lysis(松开)→分解开来分析',
        'anxious': 'anxi(焦虑)+ous(形容词)→焦虑的',
        'appointment': 'ap(朝向)+point(点)+ment→指向特定时间点→预约',
        'available': 'a(加强)+vail(价值)+able→有价值的→可用的',
        'benefit': 'bene(好)+fit(做)→做好事→好处',
        'challenge': 'chal(谐音"吵")+lenge(谐音"冷")→吵到冷场→挑战',
        'challenge': 'chal(谐音"吵")+lenge(谐音"冷")→吵到冷场→挑战',
        'circumstance': 'circum(周围)+stance(站立)→周围站立的东西→环境',
        'communication': 'com(共同)+mun(公共)+ication→共同公开→交流',
        'consequence': 'con(一起)+sequ(跟随)+ence→一起跟随→结果',
        'convenient': 'con(一起)+ven(来)+ient→一起来→方便的',
        'curious': 'cur(关心)+ious→关心太多→好奇的',
        'different': 'dif(分开)+fer(带)+ent→分开带走的→不同的',
        'efficient': 'ef(出)+fic(做)+ient→做出成果的→高效的',
        'environment': 'en(进入)+viron(围绕)+ment→进入周围→环境',
        'exhausted': 'ex(出)+haust(抽)+ed→被抽干的→筋疲力尽的',
        'experience': 'ex(出)+peri(尝试)+ence→尝试出来的→经验',
        'familiar': 'fami(家庭)+liar→像家人一样的→熟悉的',
        'fascinating': 'fascin(迷惑)+ating→让人着迷的',
        'fundamental': 'funda(基础)+mental→基础的',
        'generous': 'gene(基因)+rous→基因里带的→慷慨的',
        'grateful': 'grate(感激)+ful(充满)→感激的',
        'guarantee': 'guar(守护)+antee→保证守护→保证',
        'important': 'im(进)+port(运送)+ant→运进来的→重要的',
        'independent': 'in(不)+de(向下)+pend(挂)+ent→不挂在下面的→独立的',
        'influence': 'in(进入)+flu(流)+ence→流入→影响',
        'knowledge': 'know(知道)+ledge→知道的东西→知识',
        'opportunity': 'op(朝向)+port(港口)+unity→朝向港口→机会',
        'practice': 'prac(做)+tice→反复做→练习',
        'remember': 're(再)+member(记忆)→再记忆→记住',
        'significant': 'sign(标记)+ificant→值得标记的→重要的',
        'traditional': 'tra(横过)+dit(给)+ional→代代相传的→传统的',
        'understand': 'under(在...下)+stand(站立)→站在下面理解→理解'
    }
};

// 获取单词的记忆辅助信息
function getWordAssociations(word) {
    const associations = {
        root: null,
        synonyms: [],
        antonyms: [],
        memoryTip: null
    };

    // 查找词根
    const wordLower = word.toLowerCase();
    for (const [key, value] of Object.entries(WORD_ASSOCIATIONS.roots)) {
        if (wordLower.includes(key)) {
            associations.root = value;
            break;
        }
    }

    // 查找记忆技巧
    associations.memoryTip = WORD_ASSOCIATIONS.memoryTips[wordLower] || null;

    // 查找同义词/反义词（基于单词数据库）
    const wordData = WORDS_DATABASE.find(w => w.word.toLowerCase() === wordLower);
    if (wordData) {
        // 查找同义词（相同标签且不同单词）
        associations.synonyms = WORDS_DATABASE
            .filter(w => w.word.toLowerCase() !== wordLower &&
                        w.tags.some(tag => wordData.tags.includes(tag)) &&
                        w.meaning.includes(wordData.meaning.replace(/[；;].*/, '')))
            .map(w => w.word)
            .slice(0, 3);

        // 常见反义词映射
        const antonymMap = {
            'happy': 'sad',
            'beautiful': 'ugly',
            'different': 'same',
            'important': 'unimportant',
            'confident': 'anxious',
            'comfortable': 'uncomfortable',
            'convenient': 'inconvenient',
            'curious': 'indifferent',
            'delighted': 'disappointed',
            'efficient': 'inefficient',
            'familiar': 'unfamiliar',
            'generous': 'stingy',
            'grateful': 'ungrateful',
            'independent': 'dependent',
            'traditional': 'modern'
        };

        if (antonymMap[wordLower]) {
            associations.antonyms = [antonymMap[wordLower]];
        }
    }

    return associations;
}
