#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
修复words-data.js中不合理的例句
"""

import re

# 需要修复的例句映射
FIXES = {
    'local farms': (
        "Buying from local farms supports the community economy.",
        "从本地农场购买支持社区经济。"
    ),
    'spare land': (
        "Spare land in the city can be turned into community gardens.",
        "城市中的闲置土地可以变成社区花园。"
    ),
    'rubbish / trash': (
        "We should reduce the amount of rubbish we produce.",
        "我们应该减少产生的垃圾量。"
    ),
    'hunting': (
        "Illegal hunting has reduced the tiger population dramatically.",
        "非法狩猎大幅减少了老虎的数量。"
    ),
    'waste': (
        "Food waste is a serious problem in developed countries.",
        "食物浪费是发达国家的一个严重问题。"
    ),
    'traffic jams': (
        "Traffic jams contribute to air pollution in big cities.",
        "交通拥堵加剧大城市的空气污染。"
    ),
    'smog': (
        "Smog makes it difficult to breathe on polluted days.",
        "烟雾使得污染天气难以呼吸。"
    ),
    'lung infections': (
        "Air pollution can cause serious lung infections.",
        "空气污染可能导致严重的肺部感染。"
    ),
    'eye infections': (
        "Dust and pollution may lead to eye infections.",
        "灰尘和污染可能导致眼部感染。"
    ),
    'extinct': (
        "Many species go extinct every year due to human activities.",
        "由于人类活动，每年都有许多物种灭绝。"
    ),
    'flood': (
        "Heavy rains caused a severe flood in the region.",
        "暴雨在该地区造成严重洪水。"
    ),
    'use renewable energy': (
        "Governments should encourage people to use renewable energy.",
        "政府应该鼓励人们使用可再生能源。"
    ),
    'save energy / water': (
        "We should save energy and water in our daily lives.",
        "我们应该在日常生活中节约能源和水。"
    ),
    'reduce waste': (
        "Businesses need to find ways to reduce waste.",
        "企业需要找到减少浪费的方法。"
    ),
    'reuse things': (
        "It is important to reuse things instead of throwing them away.",
        "重复使用物品而不是扔掉它们很重要。"
    ),
    'ban single-use plastics': (
        "Many countries have decided to ban single-use plastics.",
        "许多国家已决定禁止一次性塑料。"
    ),
    'set up environmental organizations': (
        "Communities can set up environmental organizations to promote awareness.",
        "社区可以成立环保组织来提高意识。"
    ),
    'plant trees / vegetables': (
        "Schools encourage students to plant trees and vegetables.",
        "学校鼓励学生种树和种植蔬菜。"
    ),
    'use energy-saving light bulbs': (
        "You can use energy-saving light bulbs to reduce electricity consumption.",
        "你可以使用节能灯泡来减少电力消耗。"
    ),
    'use public transport / bicycles': (
        "It is better to use public transport and bicycles than drive cars.",
        "使用公共交通和骑自行车比开车更好。"
    ),
    'create car-free zones': (
        "The city plans to create car-free zones in the downtown area.",
        "该市计划在市中心创建无车区。"
    ),
    'build pedestrian areas / cycleways': (
        "We need to build pedestrian areas and cycleways for safer transport.",
        "我们需要建设步行区和自行车道以实现更安全的交通。"
    ),
    'use environmentally-friendly materials': (
        "Manufacturers should use environmentally-friendly materials.",
        "制造商应该使用环保材料。"
    ),
    'pass stricter laws': (
        "The government needs to pass stricter laws on pollution.",
        "政府需要通过更严格的污染法规。"
    ),
    'raise awareness': (
        "Educational campaigns help raise awareness about environmental issues.",
        "教育活动有助于提高对环境问题的认识。"
    ),
    'clean up the environment / riverbanks': (
        "Volunteers work hard to clean up the environment and riverbanks.",
        "志愿者努力清理环境和河岸。"
    ),
    'use sealed stoves': (
        "Rural families can use sealed stoves to reduce indoor air pollution.",
        "农村家庭可以使用密封炉灶来减少室内空气污染。"
    ),
    'camera trap programmes': (
        "Camera trap programmes help monitor endangered wildlife.",
        "相机陷阱项目帮助监测濒危野生动物。"
    ),
    'incredible edible projects': (
        "Incredible edible projects encourage urban gardening.",
        "可食用城市项目鼓励城市园艺。"
    ),
    'never give up campaigning': (
        "Environmental activists never give up campaigning for change.",
        "环保活动家永不放弃为变革而行动。"
    ),
    'loss of habitat': (
        "Loss of habitat is the main threat to wildlife survival.",
        "栖息地丧失是对野生动物生存的主要威胁。"
    ),
    'endangered animals / species': (
        "Many endangered animals need immediate protection.",
        "许多濒危动物需要立即保护。"
    ),
    'precious fuels': (
        "Wood and coal are precious fuels that we should use wisely.",
        "木材和煤是珍贵燃料，我们应该明智使用。"
    ),
}

def fix_examples(js_file_path='words-data.js'):
    """修复words-data.js文件中的例句"""

    # 读取现有文件
    with open(js_file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    fix_count = 0

    for word, (new_example, new_example_cn) in FIXES.items():
        # 转义特殊字符用于正则
        word_escaped = re.escape(word)

        # 查找并替换这个单词的例句
        # 匹配模式: word: "...", ... example: "...", exampleCn: "..."
        pattern = rf'(word:\s*"{word_escaped}"[^}}]*?example:\s*")([^"]*)("[^}}]*?exampleCn:\s*")([^"]*)(")'

        def replacer(match):
            return f'{match.group(1)}{new_example}{match.group(3)}{new_example_cn}{match.group(5)}'

        new_content, count = re.subn(pattern, replacer, content, flags=re.DOTALL)

        if count > 0:
            content = new_content
            fix_count += count
            print(f"[OK] 修复: {word}")
        else:
            print(f"[SKIP] 未找到: {word}")

    # 写回文件
    with open(js_file_path, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"\n总共修复了 {fix_count} 个例句")

if __name__ == '__main__':
    fix_examples()
