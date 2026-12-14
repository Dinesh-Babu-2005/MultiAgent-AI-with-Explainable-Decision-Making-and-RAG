@echo off

title CortexAI - Starting All Services

echo ==========================================
echo       CortexAI Microservices
echo ==========================================
echo.

echo Starting Gateway...
start "CortexAI Gateway" cmd /k "cd /d "%~dp0backend\gateway" && npm run dev"

echo Starting Auth Service...
start "CortexAI Auth" cmd /k "cd /d "%~dp0backend\services\auth" && npm run dev"

echo Starting Chat Service...
start "CortexAI Chat" cmd /k "cd /d "%~dp0backend\services\chat" && npm run dev"

echo Starting Agent Service...
start "CortexAI Agent" cmd /k "cd /d "%~dp0backend\services\agent" && npm run dev"

echo Starting Billing Service...
start "CortexAI Billing" cmd /k "cd /d "%~dp0backend\services\billing" && npm run dev"

echo Starting Frontend...
start "CortexAI Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ==========================================
echo       All services have been launched
echo ==========================================
echo.

pause