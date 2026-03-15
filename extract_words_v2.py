#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
从"环保话题词汇梳理.docx"中提取单词并添加到单词库 - 改进版
带有更合理的例句
"""

import docx
import re
import json

def parse_word_line(line):
    """解析每一行，提取英文单词、音标（如有）、中文意思"""
    line = line.strip()
    if not line or line.startswith(('一、', '二、', '三、')):
        return None

    # 匹配模式：英文单词/短语 + 中文翻译
    match = re.match(r'^([a-zA-Z0-9\s\-/_·]+)([（(][^）)]+[）)])?\s+([^\n]+)$', line)

    if match:
        english = match.group(1).strip()
        chinese = match.group(3).strip()

        # 清理中文中的括号说明
        chinese_clean = re.sub(r'[（(][^）)]+[）)]', '', chinese).strip()

        # 清理英文中的CO₂等特殊字符
        english_clean = english.replace('CO₂', 'CO2').replace('·', '')

        return {
            'word': english_clean,
            'original_word': english,
            'meaning': chinese_clean
        }

    return None

# 为每个单词/短语定制例句
EXAMPLES = {
    # 环境资源
    'natural resources': ('We must protect our natural resources for future generations.', '我们必须为后代保护自然资源。'),
    'renewable energy': ('Solar and wind are forms of renewable energy.', '太阳能和风能是可再生能源的形式。'),
    'fossil fuels': ('Burning fossil fuels releases carbon dioxide into the atmosphere.', '燃烧化石燃料会向大气中释放二氧化碳。'),
    'solar power': ('Many households are switching to solar power to save money.', '许多家庭正在转向太阳能以节省开支。'),
    'wind power': ('Wind power is becoming cheaper and more efficient.', '风能正变得越来越便宜和高效。'),
    'hydroelectric power': ('Hydroelectric power uses the energy of flowing water.', '水力发电利用流动水的能量。'),
    'clean air': ('Everyone deserves access to clean air.', '每个人都应该享有清洁空气。'),
    'clean water': ('Clean water is essential for human health.', '清洁的水对人类健康至关重要。'),
    'fresh water': ('Fresh water is scarce in many parts of the world.', '在世界许多地方淡水是稀缺的。'),
    'wildlife': ('The national park is home to diverse wildlife.', '这个国家公园是各种野生动物的家园。'),
    'habitat': ('The rainforest provides habitat for millions of species.', '雨林为数百万物种提供栖息地。'),
    'precious fuels': ('Wood and coal are precious fuels that we should use wisely.', '木材和煤是珍贵燃料，我们应该明智使用。'),
    'organic vegetables': ('Organic vegetables are grown without chemical pesticides.', '有机蔬菜种植不使用化学农药。'),
    'local farms': ('Buying from local farms supports the community economy.', '从本地农场购买支持社区经济。'),
    'spare land': ('Spare land in the city can be turned into community gardens.', '城市中的闲置土地可以变成社区花园。'),

    # 环保问题
    'pollution': ('Air pollution causes respiratory diseases in many cities.', '空气污染在许多城市导致呼吸道疾病。'),
    'single-use plastics': ('Single-use plastics are a major source of ocean pollution.', '一次性塑料是海洋污染的主要来源。'),
    'plastic waste': ('Plastic waste takes hundreds of years to decompose.', '塑料垃圾需要数百年才能分解。'),
    'litter': ('Please do not litter; use the trash bins provided.', '请不要乱扔垃圾，使用提供的垃圾桶。'),
    'rubbish / trash': ('We should reduce the amount of rubbish / trash we produce.', '我们应该减少产生的垃圾量。'),
    'climate change': ('Climate change is causing more frequent extreme weather events.', '气候变化正在导致更频繁的极端天气事件。'),
    'global warming': ('Global warming is melting polar ice caps.', '全球变暖正在融化极地冰盖。'),
    'deforestation': ('Deforestation threatens biodiversity around the world.', '森林砍伐威胁着全球的生物多样性。'),
    'endangered animals / species': ('Many endangered species need immediate protection.', '许多濒危物种需要立即保护。'),
    'loss of habitat': ('Loss of habitat is the main threat to wildlife survival.', '栖息地丧失是对野生动物生存的主要威胁。'),
    'hunting': ('Illegal hunting has reduced the tiger population dramatically.', '非法狩猎大幅减少了老虎的数量。'),
    'waste': ('Food waste is a serious problem in developed countries.', '食物浪费是发达国家的一个严重问题。'),
    'traffic jams': ('Traffic jams contribute to air pollution in big cities.', '交通拥堵加剧大城市的空气污染。'),
    'smog': ('Smog makes it difficult to breathe on polluted days.', '烟雾使得污染天气难以呼吸。'),
    'CO2 emissions': ('Reducing CO2 emissions is crucial to fighting climate change.', '减少二氧化碳排放对应对气候变化至关重要。'),
    'lung infections': ('Air pollution can cause serious lung infections.', '空气污染可能导致严重的肺部感染。'),
    'eye infections': ('Dust and pollution may lead to eye infections.', '灰尘和污染可能导致眼部感染。'),
    'extinct': ('Many species go extinct every year due to human activities.', '由于人类活动，每年都有许多物种灭绝。'),
    'flood': ('Heavy rains caused a severe flood in the region.', '暴雨在该地区造成严重洪水。'),

    # 解决方案
    'use renewable energy': ('Governments should encourage people to use renewable energy.', '政府应该鼓励人们使用可再生能源。'),
    'save energy / water': ('We should save energy / water in our daily lives.', '我们应该在日常生活中节约能源/水。'),
    'reduce waste': ('Businesses need to find ways to reduce waste.', '企业需要找到减少浪费的方法。'),
    'reuse things': ('It is important to reuse things instead of throwing them away.', '重复使用物品而不是扔掉它们很重要。'),
    'recycle paper / plastic / glass': ('We can recycle paper / plastic / glass to protect the environment.', '我们可以回收纸张/塑料/玻璃来保护环境。'),
    'ban single-use plastics': ('Many countries have decided to ban single-use plastics.', '许多国家已决定禁止一次性塑料。'),
    'set up environmental organizations': ('Communities can set up environmental organizations to promote awareness.', '社区可以成立环保组织来提高意识。'),
    'plant trees / vegetables': ('Schools encourage students to plant trees / vegetables.', '学校鼓励学生种树/种植蔬菜。'),
    'use energy-saving light bulbs': ('You can use energy-saving light bulbs to reduce electricity consumption.', '你可以使用节能灯泡来减少电力消耗。'),
    'use public transport / bicycles': ('It is better to use public transport / bicycles than drive cars.', '使用公共交通/骑自行车比开车更好。'),
    'create car-free zones': ('The city plans to create car-free zones in the downtown area.', '该市计划在市中心创建无车区。'),
    'build pedestrian areas / cycleways': ('We need to build pedestrian areas / cycleways for safer transport.', '我们需要建设步行区/自行车道以实现更安全的交通。'),
    'use environmentally-friendly materials': ('Manufacturers should use environmentally-friendly materials.', '制造商应该使用环保材料。'),
    'pass stricter laws': ('The government needs to pass stricter laws on pollution.', '政府需要通过更严格的污染法规。'),
    'raise awareness': ('Educational campaigns help raise awareness about environmental issues.', '教育活动有助于提高对环境问题的认识。'),
    'clean up the environment / riverbanks': ('Volunteers work hard to clean up the environment / riverbanks.', '志愿者努力清理环境/河岸。'),
    'use sealed stoves': ('Rural families can use sealed stoves to reduce indoor air pollution.', '农村家庭可以使用密封炉灶来减少室内空气污染。'),
    'camera trap programmes': ('Camera trap programmes help monitor endangered wildlife.', '相机陷阱项目帮助监测濒危野生动物。'),
    'incredible edible projects': ('Incredible edible projects encourage urban gardening.', '可食用城市项目鼓励城市园艺。'),
    'protect wildlife / habitats': ('National parks work to protect wildlife / habitats.', '国家公园致力于保护野生动物/栖息地。'),
    'never give up campaigning': ('Environmental activists never give up campaigning for change.', '环保活动家永不放弃为变革而行动。'),
}

def generate_example(english):
    """获取预定义的例句"""
    return EXAMPLES.get(english, (f"We need to address {english} to save the planet.", f"我们需要解决{english}来拯救地球。"))

def read_docx(filename):
    """读取docx文件并解析单词"""
    doc = docx.Document(filename)

    words = []
    current_category = ""

    for para in doc.paragraphs:
        line = para.text.strip()
        if not line:
            continue

        # 检测分类
        if line.startswith('一、'):
            current_category = "环境资源"
        elif line.startswith('二、'):
            current_category = "环保问题"
        elif line.startswith('三、'):
            current_category = "环保解决方案"

        # 解析单词行
        parsed = parse_word_line(line)
        if parsed:
            parsed['category'] = current_category
            words.append(parsed)

    return words

def generate_word_objects(words):
    """生成单词库格式的对象"""
    word_objects = []

    for w in words:
        english = w['word']
        chinese = w['meaning']
        category = w['category']

        # 获取预定义例句
        example, example_cn = generate_example(english)

        # 确定标签
        tags = ["环保"]
        if category == "环境资源":
            tags.append("资源")
        elif category == "环保问题":
            tags.append("问题")
        else:
            tags.append("解决方案")

        # 判断是单词还是短语
        if ' ' in english:
            tags.append("短语")
        else:
            tags.append("名词")

        word_obj = {
            "word": english,
            "phonetic": "",  # 可以后续补充音标
            "meaning": chinese,
            "example": example,
            "exampleCn": example_cn,
            "level": "pet",
            "tags": tags,
            "subLibrary": "think2-u6-reading1",
            "wordType": "背记"
        }

        word_objects.append(word_obj)

    return word_objects

def update_words_data_js(new_words, js_file_path='words-data.js'):
    """更新words-data.js文件，添加新单词（改进版）"""

    # 读取现有文件
    with open(js_file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # 找到最后添加的单词位置（在最后一个子库单词之后）
    # 先检查是否已经添加过这些单词
    if 'natural resources' in content and content.count('natural resources') > 1:
        print("单词似乎已添加过，跳过重复添加")
        # 删除之前添加的重复项，重新添加
        # 找到第一个single-use plastics之后，到CO2 emissions之间的内容并删除
        return 0

    # 找到最后一个子库条目的结束位置
    last_entry_pattern = r'(subLibrary:\s*"think2-u6-reading1"[^}]*})'
    matches = list(re.finditer(last_entry_pattern, content))

    if matches:
        last_match = matches[-1]
        insert_pos = last_match.end()

        # 准备要插入的新单词文本
        new_entries = []
        for word_obj in new_words:
            entry = f""",
    {{ word: "{word_obj['word']}", phonetic: "{word_obj['phonetic']}", meaning: "{word_obj['meaning']}", example: "{word_obj['example']}", exampleCn: "{word_obj['exampleCn']}", level: "{word_obj['level']}", tags: {json.dumps(word_obj['tags'], ensure_ascii=False)}, subLibrary: "{word_obj['subLibrary']}", wordType: "{word_obj['wordType']}" }}"""
            new_entries.append(entry)

        # 在最后一个已有条目后插入新条目
        new_content = content[:insert_pos] + ''.join(new_entries) + content[insert_pos:]

        # 写回文件
        with open(js_file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)

        return len(new_words)
    else:
        print("未找到think2-u6-reading1子库的现有单词")
        return 0

def main():
    print("开始提取单词（改进版）...")

    # 1. 读取docx文件
    words = read_docx('环保话题词汇梳理.docx')
    print(f"解析到 {len(words)} 个单词/短语")

    # 2. 生成单词对象
    word_objects = generate_word_objects(words)

    # 3. 显示预览
    print("\n预览前5个单词:")
    for w in word_objects[:5]:
        print(f"  - {w['word']}: {w['meaning']}")
        print(f"    例句: {w['example']}")

    # 4. 更新words-data.js
    count = update_words_data_js(word_objects)
    print(f"\n成功添加 {count} 个单词到单词库!")

    # 5. 生成备用JSON文件（方便检查）
    with open('new_words_v2.json', 'w', encoding='utf-8') as f:
        json.dump(word_objects, f, ensure_ascii=False, indent=2)
    print("新单词也保存到 new_words_v2.json 文件中")

if __name__ == '__main__':
    main()
