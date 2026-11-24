@echo off
set "ROOT=%~dp0"
start "TaskFlow - Backend" /D "%ROOT%backend" cmd /k npm.cmd run dev
start "TaskFlow - Frontend" /D "%ROOT%frontend" cmd /k npm.cmd run dev
