@echo off
echo 开始构建安装包...

:: 设置路径变量
set MSBUILD="C:\Program Files\Microsoft Visual Studio\2022\Professional\MSBuild\Current\Bin\MSBuild.exe"
set NSIS="C:\Program Files (x86)\NSIS\makensis.exe"

echo 清理旧的构建文件...
if exist bin\Release rd /s /q bin\Release
if exist MouseKeyboardSpirit-Setup-*.exe del MouseKeyboardSpirit-Setup-*.exe

echo 开始构建Release版本...
%MSBUILD% MouseKeyboardSpirit.csproj /p:Configuration=Release /p:Platform="Any CPU" /t:Rebuild

if errorlevel 1 (
    echo 构建失败！
    pause
    exit /b 1
)

echo 构建Release版本完成。

echo 开始生成安装包...
%NSIS% installer.nsi

if errorlevel 1 (
    echo 生成安装包失败！
    pause
    exit /b 1
)

echo 构建完成！
echo 安装包已生成：MouseKeyboardSpirit-Setup-1.0.exe

pause
