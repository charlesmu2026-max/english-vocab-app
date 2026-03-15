# GitHub Pages 部署指南

## 步骤 1：在 GitHub 创建仓库

1. 打开 https://github.com/new
2. 输入仓库名称：`english-vocab-app`
3. 选择 **Public**（公开）
4. 不要勾选 README、.gitignore 或 license
5. 点击 **Create repository**

创建后会看到类似这样的页面：
```
https://github.com/你的用户名/english-vocab-app
```

## 步骤 2：获取仓库地址

复制页面中显示的仓库地址，格式如下：
- HTTPS: `https://github.com/你的用户名/english-vocab-app.git`
- 或 SSH: `git@github.com:你的用户名/english-vocab-app.git`

## 步骤 3：推送代码

在 VSCode 的终端中运行以下命令（将 URL 替换为你的仓库地址）：

```bash
# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/english-vocab-app.git

# 推送到 GitHub
git push -u origin master
```

如果提示输入用户名和密码：
- 用户名：你的 GitHub 用户名
- 密码：使用 **Personal Access Token**（不是登录密码）
  - 生成地址：https://github.com/settings/tokens
  - 点击 Generate new token (classic)
  - 勾选 `repo` 权限
  - 生成后复制 token 作为密码使用

## 步骤 4：启用 GitHub Pages

1. 打开你的 GitHub 仓库页面
2. 点击 **Settings**（设置）标签
3. 左侧菜单选择 **Pages**
4. Source 部分选择 **Deploy from a branch**
5. Branch 选择 **master**，文件夹选择 **/(root)**
6. 点击 **Save**

等待 1-2 分钟，页面会显示你的网址：
```
https://你的用户名.github.io/english-vocab-app/
```

## 可选：自定义域名

如果你想使用自己的域名：
1. 在仓库根目录创建 `CNAME` 文件，内容为你的域名（如 `vocab.yourdomain.com`）
2. 在你的域名 DNS 设置中添加 CNAME 记录指向 `你的用户名.github.io`

## 更新网站

每次修改代码后，推送更新：

```bash
git add -A
git commit -m "更新说明"
git push
```

GitHub Pages 会自动更新（可能需要 1-2 分钟刷新）。

## 文件说明

必须推送到 GitHub 的文件：
- `index.html` - 主页面
- `styles.css` - 样式文件
- `app.js` - 应用逻辑
- `words-data.js` - 单词数据
- `storage.js` - 本地存储
- `algorithm.js` - 学习算法
- `games.js` - 游戏功能

可选文件（开发工具）：
- `extract_words.py` - 单词提取脚本
- `fix_examples.py` - 例句修复脚本
- `*.json` - 数据备份
