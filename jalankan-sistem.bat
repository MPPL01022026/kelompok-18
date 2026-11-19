@echo off
echo ======================================================================
echo   KLINIK BAN LANGSA - STARTUP SYSTEM (KELOMPOK 18 MPPL)
echo ======================================================================
echo.
echo [1/2] Menjalankan Server REST API Backend (Port 5000)...
start "Klinik Ban Backend API" cmd /k "cd backend && npm run dev"

echo [2/2] Menjalankan Vite React Frontend (Port 5173)...
start "Klinik Ban Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ======================================================================
echo   Sistem berhasil dijalankan!
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:5000/api
echo ======================================================================
echo.
pause

