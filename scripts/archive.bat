@echo off
setlocal

cd /d "%~dp0.."
if exist subadub.zip del subadub.zip
cd dist
rem The full path is needed because Git's tar, which can't make zip files, may come first
"%SystemRoot%\System32\tar.exe" -a -cf ..\subadub.zip * || exit /b 1
echo Created subadub.zip
