@echo off
chcp 65001 >nul
echo ============================================
echo   推送到 GitHub
echo ============================================
echo.

set /p GITHUB_URL="请输入你的 GitHub 仓库地址 (https://github.com/用户名/english-vocab-app.git): "

echo.
echo 正在配置远程仓库...
git remote add origin %GITHUB_URL%

echo.
echo 正在推送代码到 GitHub...
git push -u origin master

echo.
echo ============================================
if %ERRORLEVEL% == 0 (
    echo 推送成功！
    echo.
    echo 下一步：启用 GitHub Pages
echo 1. 打开 %GITHUB_URL:.git=%
echo 2. 点击 Settings -> Pages
echo 3. Branch 选择 master，点击 Save
echo 4. 等待 1-2 分钟，访问 https://你的用户名.github.io/english-vocab-app/
) else (
    echo 推送失败，请检查：
    echo - 仓库地址是否正确
echo - 是否已在 GitHub 创建仓库
echo - 用户名和密码/PAT 是否正确
)
echo.
pause
