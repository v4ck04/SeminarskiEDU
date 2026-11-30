@echo off
rem Render the exported scene with Blender on Windows.  usage:  blender\render_windows.bat [video_id] [eevee^|cycles]
rem Frames go to out\blender\<id>\frames ; already rendered frames are skipped, so you can stop (Ctrl+C) and run it again.
setlocal
set VID=%1
if "%VID%"=="" set VID=%VIDEO%
if "%VID%"=="" set VID=07_junk
set ENG=%2
if "%ENG%"=="" set ENG=eevee
set BL=
for /d %%D in ("C:\Program Files\Blender Foundation\Blender*") do if exist "%%D\blender.exe" set BL=%%D\blender.exe
if exist "%LOCALAPPDATA%\Programs\Blender Foundation" for /d %%D in ("%LOCALAPPDATA%\Programs\Blender Foundation\Blender*") do if exist "%%D\blender.exe" set BL=%%D\blender.exe
if "%BL%"=="" (
  echo Blender not found. Install Blender 4.2 or newer from blender.org, or edit BL in this file.
  exit /b 1
)
echo Using "%BL%"  video %VID%  engine %ENG%
"%BL%" -b -P blender\render_blender.py -- out\blender\%VID% --engine %ENG% --samples 32
