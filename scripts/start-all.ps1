# start-all.ps1
# Script para iniciar el frontend y backend de la aplicacion simultaneamente
#
# NOTA IMPORTANTE:
# Este script usa npm.cmd en lugar de npm para evitar problemas con
# las politicas de ejecucion de PowerShell. npm.cmd ejecuta el archivo
# batch directamente, lo cual no esta sujeto a restricciones de scripts.

Write-Host "===========================================" -ForegroundColor Cyan
Write-Host "  Iniciando SQM QR Devices - Full Stack   " -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""

# Obtener la ruta raiz del proyecto
$projectRoot = Split-Path -Parent $PSScriptRoot

# Limpiar puertos en uso
Write-Host "Limpiando puertos anteriores..." -ForegroundColor Gray
$port3000 = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
$port5173 = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($port3000) {
    Write-Host "  Liberando puerto 3000..." -ForegroundColor Gray
    Stop-Process -Id $port3000 -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 500
}

if ($port5173) {
    Write-Host "  Liberando puerto 5173..." -ForegroundColor Gray
    Stop-Process -Id $port5173 -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 500
}

# Iniciar el backend en una nueva ventana
# Usar npm.cmd para evitar problemas con politicas de ejecucion
Write-Host "Iniciando backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", "cd '$projectRoot\backend'; Write-Host 'Backend Server' -ForegroundColor Green; npm.cmd run dev"

# Esperar un momento para que el backend se inicie
Start-Sleep -Seconds 3

# Iniciar el frontend en una nueva ventana
# Usar npm.cmd para evitar problemas con politicas de ejecucion
Write-Host "Iniciando frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-Command", "cd '$projectRoot'; Write-Host 'Frontend Dev Server' -ForegroundColor Blue; npm.cmd run dev"

Write-Host ""
Write-Host "Aplicacion iniciada exitosamente" -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  http://localhost:3000" -ForegroundColor Gray
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Gray
Write-Host ""
Write-Host "Presiona cualquier tecla para salir..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')
