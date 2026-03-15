@echo off
chcp 65001 >nul
echo ============================================
echo   英语单词记忆大师 - 快速部署工具
echo ============================================
echo.
echo 正在部署到 Surge.sh...
echo.
echo 首次使用需要：
echo 1. 输入邮箱地址（作为账号）
echo 2. 设置密码
echo 3. 回车确认
echo.
cd deploy
surge --project . --domain english-vocab-app.surge.sh
echo.
echo 部署完成！
echo 访问地址：https://english-vocab-app.surge.sh
echo.
pause
