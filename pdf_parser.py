#!/usr/bin/env python3
"""
PDF解析工具 - 提取PDF文本内容
使用方法: python pdf_parser.py <pdf文件路径>
"""

import fitz  # PyMuPDF
import sys
import os


def extract_pdf_text(pdf_path):
    """提取PDF文本内容"""
    if not os.path.exists(pdf_path):
        print(f"错误: 文件不存在 - {pdf_path}")
        return None

    text_content = []

    try:
        doc = fitz.open(pdf_path)
        total_pages = len(doc)
        print(f"PDF共有 {total_pages} 页\n")
        print("=" * 60)

        for page_num in range(total_pages):
            page = doc[page_num]
            text = page.get_text()
            text_content.append(f"\n--- 第 {page_num + 1} 页 ---\n")
            text_content.append(text)

        doc.close()
        return "".join(text_content), total_pages

    except Exception as e:
        print(f"解析PDF时出错: {e}")
        return None


def main():
    if len(sys.argv) < 2:
        print("使用方法: python pdf_parser.py <pdf文件路径>")
        sys.exit(1)

    pdf_path = sys.argv[1]

    # 转换为绝对路径
    pdf_path = os.path.abspath(pdf_path)

    # 提取文本
    result = extract_pdf_text(pdf_path)
    if result is None:
        sys.exit(1)

    text, total_pages = result

    # 生成输出文件路径
    base_name = os.path.splitext(pdf_path)[0]
    output_path = base_name + ".txt"

    # 保存到文件
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(text)

    print("=" * 60)
    print(f"\n✓ 文本已成功提取并保存")
    print(f"  页数: {total_pages}")
    print(f"  字符数: {len(text)}")
    print(f"  输出文件: {output_path}")

    return output_path


if __name__ == "__main__":
    main()
