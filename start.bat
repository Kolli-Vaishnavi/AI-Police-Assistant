@echo off
echo ========================================
echo Police AI Assistant - Starting...
echo ========================================
echo.

if not exist .env (
    echo ERROR: .env file not found!
    echo Please run setup.bat first.
    pause
    exit /b 1
)

echo Starting development servers...
echo.
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
echo Press Ctrl+C to stop the servers
echo.

npm run dev
