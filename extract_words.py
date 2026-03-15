#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
从"环保话题词汇梳理.docx"中提取单词并添加到单词库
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
    # 处理括号中的内容，如：fossil fuels 化石燃料（coal, oil）
    match = re.match(r'^([a-zA-Z\s\-/]+)([（(][^）)]+[）)])?\s+([^\n]+)$', line)

    if match:
        english = match.group(1).strip()
        chinese = match.group(3).strip()

        # 清理中文中的括号说明
        chinese_clean = re.sub(r'[（(][^）)]+[）)]', '', chinese).strip()

        return {
            'word': english,
            'meaning': chinese_clean
        }

    return None

def generate_example(english, chinese):
    """生成简单的例句"""
    # 这里可以扩展更多例句模板
    examples = {
        'natural resources': ('We must protect our natural resources.', '我们必须保护我们的自然资源。'),
        'renewable energy': ('Solar and wind are types of renewable energy.', '太阳能和风能是可再生能源的类型。'),
        'fossil fuels': ('Burning fossil fuels causes air pollution.', '燃烧化石燃料会造成空气污染。'),
        'solar power': ('Many homes now use solar power.', '许多家庭现在使用太阳能。'),
        'wind power': ('Wind power is a clean source of energy.', '风能是一种清洁能源。'),
        'hydroelectric power': ('Hydroelectric power comes from water.', '水力发电来自水。'),
        'clean air': ('Everyone has the right to clean air.', '每个人都有享受清洁空气的权利。'),
        'clean water': ('Clean water is essential for life.', '清洁的水对生命至关重要。'),
        'fresh water': ('Fresh water is becoming scarce.', '淡水正变得稀缺。'),
        'wildlife': ('We need to protect wildlife in the area.', '我们需要保护该地区的野生动物。'),
        'habitat': ('The forest is the natural habitat of many animals.', '这片森林是许多动物的自然栖息地。'),
        'organic vegetables': ('She only buys organic vegetables.', '她只买有机蔬菜。'),
        'pollution': ('Air pollution is a serious problem in cities.', '空气污染是城市中的一个严重问题。'),
        'single-use plastics': ('We should reduce single-use plastics.', '我们应该减少一次性塑料的使用。'),
        'plastic waste': ('Plastic waste harms ocean life.', '塑料垃圾危害海洋生物。'),
        'litter': ('Please do not litter in the park.', '请不要在公园里乱扔垃圾。'),
        'climate change': ('Climate change affects everyone on Earth.', '气候变化影响着地球上的每个人。'),
        'global warming': ('Global warming is causing sea levels to rise.', '全球变暖正在导致海平面上升。'),
        'deforestation': ('Deforestation destroys animal habitats.', '森林砍伐破坏了动物栖息地。'),
        'endangered species': ('The panda is an endangered species.', '熊猫是濒危物种。'),
        'recycle': ('We should recycle paper and glass.', '我们应该回收纸张和玻璃。'),
    }

    # 尝试匹配例句
    for key, (en, cn) in examples.items():
        if key.lower() in english.lower():
            return en, cn

    # 默认例句
    return f"We need to protect {english} for future generations.", f"我们需要为后代保护{chinese}。"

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

        # 生成例句
        example, example_cn = generate_example(english, chinese)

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
    """更新words-data.js文件，添加新单词"""

    # 读取现有文件
    with open(js_file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # 找到WORDS_DATABASE数组的结束位置（倒数第二个];之前）
    # 找到最后一个单词的结尾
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
    print("开始提取单词...")

    # 1. 读取docx文件
    words = read_docx('环保话题词汇梳理.docx')
    print(f"解析到 {len(words)} 个单词/短语")

    # 2. 生成单词对象
    word_objects = generate_word_objects(words)

    # 3. 显示预览
    print("\n预览前5个单词:")
    for w in word_objects[:5]:
        print(f"  - {w['word']}: {w['meaning']}")

    # 4. 更新words-data.js
    count = update_words_data_js(word_objects)
    print(f"\n成功添加 {count} 个单词到单词库!")

    # 5. 生成备用JSON文件（方便检查）
    with open('new_words.json', 'w', encoding='utf-8') as f:
        json.dump(word_objects, f, ensure_ascii=False, indent=2)
    print("新单词也保存到 new_words.json 文件中")

if __name__ == '__main__':
    main()
