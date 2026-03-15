# 部署指南 - 英语单词记忆大师

## 方式一：GitHub Pages（推荐，免费）

### 第1步：创建 GitHub 仓库

1. 打开 https://github.com/new
2. 输入仓库名称：`english-vocab-app`
3. 选择 **Public**（公开）
4. 点击 **Create repository**

### 第2步：上传代码

在仓库页面，点击 **"uploading an existing file"**，然后将以下文件上传：
- index.html
- styles.css
- app.js
- words-data.js
- storage.js
- algorithm.js
- games.js

### 第3步：启用 GitHub Pages

1. 在仓库页面，点击 **Settings**（设置）
2. 左侧菜单选择 **Pages**
3. Source 选择 **Deploy from a branch**
4. Branch 选择 **main**（或 master），点击 Save
5. 等待1-2分钟，页面会显示你的网址：`https://你的用户名.github.io/english-vocab-app/`

---

## 方式二：Vercel（推荐，自动部署）

1. 打开 https://vercel.com
2. 用 GitHub 账号登录
3. 点击 **Add New Project**
4. 导入你的 GitHub 仓库
5. 点击 **Deploy**
6. 等待部署完成，会获得一个网址如：`https://english-vocab-app.vercel.app`

---

## 方式三：Netlify（拖拽部署）

1. 将项目文件打包成 ZIP（不包括 .git 文件夹和 Python 脚本）
2. 打开 https://app.netlify.com/drop
3. 拖拽 ZIP 文件到页面
4. 立即获得一个网址

---

## 快速开始

最快的方式：**复制项目文件夹到任意静态托管服务**。

项目只需要这些文件即可运行：
```
index.html      (主页面)
styles.css      (样式)
app.js          (应用逻辑)
words-data.js   (单词数据)
storage.js      (本地存储)
algorithm.js    (学习算法)
games.js        (游戏功能)
```

所有数据存储在用户浏览器本地，无需后端服务器。
