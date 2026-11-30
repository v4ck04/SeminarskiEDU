@echo off
rem Blender render of a video, on Windows. Run from the animated-shorts folder AFTER:
rem    set VIDEO=07_junk
rem    npm run blender-export      (scene for Blender  -> out\blender\07_junk\scene)
rem    npm run overlay             (captions / HUD / popups -> out\blender\07_junk\overlay)
rem then:   blender\render_windows.bat            (or: blender\render_windows.bat 07_junk cycles)
rem Frames go to out\blender\<id>\frames. Already rendered frames are skipped: stop with Ctrl+C and run it again to continue.
rem At the end it builds out\blender\<id>\final.mp4 (frames + overlay + audio).
setlocal
set VID=%1
if "%VID%"=="" set VID=%VIDEO%
if "%VID%"=="" set VID=07_junk
set ENG=%2
if "%ENG%"=="" set ENG=eevee
set BL=
for /d %%D in ("C:\Program Files\Blender Foundation\Blender*") do if exist "%%D\blender.exe" set "BL=%%D\blender.exe"
for /d %%D in ("%LOCALAPPDATA%\Programs\Blender Foundation\Blender*") do if exist "%%D\blender.exe" set "BL=%%D\blender.exe"
if exist "C:\Program Files (x86)\Steam\steamapps\common\Blender\blender.exe" set "BL=C:\Program Files (x86)\Steam\steamapps\common\Blender\blender.exe"
if "%BL%"=="" for /f "delims=" %%P in ('where blender 2^>nul') do set "BL=%%P"
if "%BL%"=="" for /d %%D in ("D:\Program Files\Blender Foundation\Blender*" "D:\Blender Foundation\Blender*" "C:\Blender Foundation\Blender*" "D:\Blender*" "C:\Blender*") do if exist "%%D\blender.exe" set "BL=%%D\blender.exe"
if "%BL%"=="" if exist "%LOCALAPPDATA%\Microsoft\WindowsApps\blender.exe" set "BL=%LOCALAPPDATA%\Microsoft\WindowsApps\blender.exe"
if not "%BLENDER%"=="" set "BL=%BLENDER%"
if "%BL%"=="" (
  echo Blender not found. Install Blender 4.2 or newer from blender.org, or run:  set BLENDER=C:\path\to\blender.exe  and run this again.
  exit /b 1
)
if not exist "out\blender\%VID%\scene\frames.jsonl" (
  echo No exported scene. First run:  set VIDEO=%VID%  and  npm run blender-export
  exit /b 1
)
echo Using "%BL%"  video %VID%  engine %ENG%
"%BL%" -b -P blender\render_blender.py -- out\blender\%VID% --engine %ENG% --samples 32
if errorlevel 1 exit /b 1
"%BL%" -b -P blender\finish_blender.py -- out\blender\%VID%
echo.
echo Done: out\blender\%VID%\final.mp4
