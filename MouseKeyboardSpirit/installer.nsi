; 鼠标按键精灵安装程序脚本

; 包含现代UI
!include "MUI2.nsh"
!include "x64.nsh"

; 定义应用程序名称和版本
!define PRODUCT_NAME "鼠标按键精灵"
!define PRODUCT_VERSION "1.0"
!define PRODUCT_PUBLISHER "MouseKeyboardSpirit"
!define PRODUCT_WEB_SITE "https://github.com/yourusername/MouseKeyboardSpirit"
!define PRODUCT_DIR_REGKEY "Software\Microsoft\Windows\CurrentVersion\App Paths\MouseKeyboardSpirit.exe"
!define PRODUCT_UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${PRODUCT_NAME}"

; 定义安装程序属性
Name "${PRODUCT_NAME}"
OutFile "MouseKeyboardSpirit-Setup-${PRODUCT_VERSION}.exe"
InstallDir "$PROGRAMFILES64\${PRODUCT_NAME}"
InstallDirRegKey HKLM "${PRODUCT_DIR_REGKEY}" ""
ShowInstDetails show
ShowUnInstDetails show
RequestExecutionLevel admin

; MUI界面设置
!define MUI_ABORTWARNING
!define MUI_ICON "${NSISDIR}\Contrib\Graphics\Icons\modern-install.ico"
!define MUI_UNICON "${NSISDIR}\Contrib\Graphics\Icons\modern-uninstall.ico"

; 欢迎页面
!insertmacro MUI_PAGE_WELCOME
; 许可协议页面
!insertmacro MUI_PAGE_LICENSE "license.txt"
; 安装目录选择页面
!insertmacro MUI_PAGE_DIRECTORY
; 安装过程页面
!insertmacro MUI_PAGE_INSTFILES
; 完成页面
!define MUI_FINISHPAGE_RUN "$INSTDIR\MouseKeyboardSpirit.exe"
!insertmacro MUI_PAGE_FINISH

; 卸载页面
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; 语言设置
!insertmacro MUI_LANGUAGE "SimpChinese"

Section "MainSection" SEC01
    SetOutPath "$INSTDIR"
    SetOverwrite try
    
    ; 检查.NET运行时
    DetailPrint "检查.NET运行时..."
    nsExec::ExecToStack 'dotnet --list-runtimes'
    Pop $0
    Pop $1
    ${If} $1 == ""
        DetailPrint ".NET运行时未安装，开始下载..."
        NSISdl::download "https://download.visualstudio.microsoft.com/download/pr/85473c45-8d91-48cb-ab41-86ec7abc1000/83cd0c82f0cde9a566bae4245ea5a65b/windowsdesktop-runtime-6.0.16-win-x64.exe" "$TEMP\dotnet-runtime-installer.exe"
        ExecWait '"$TEMP\dotnet-runtime-installer.exe" /quiet'
        Delete "$TEMP\dotnet-runtime-installer.exe"
    ${EndIf}

    ; 复制主程序文件
    File "bin\Debug\net6.0-windows\MouseKeyboardSpirit.exe"
    File "bin\Debug\net6.0-windows\MouseKeyboardSpirit.dll"
    File "bin\Debug\net6.0-windows\MouseKeyboardSpirit.deps.json"
    File "bin\Debug\net6.0-windows\MouseKeyboardSpirit.runtimeconfig.json"
    
    ; 复制依赖项
    File "bin\Debug\net6.0-windows\*.dll"
    
    ; 创建资源目录
    CreateDirectory "$INSTDIR\Resources"
    CreateDirectory "$INSTDIR\Resources\Icons"
    CreateDirectory "$INSTDIR\Resources\Images"
    CreateDirectory "$INSTDIR\Resources\Animations"
    
    ; 复制资源文件
    SetOutPath "$INSTDIR\Resources\Icons"
    File "src\Resources\Icons\*.png"
    File "src\Resources\Icons\*.ico"
    
    SetOutPath "$INSTDIR\Resources\Images"
    File "src\Resources\Images\*.jpg"
    File "src\Resources\Images\*.png"
    
    SetOutPath "$INSTDIR\Resources\Animations"
    File "src\Resources\Animations\*.json"
    
    ; 创建桌面快捷方式
    CreateShortCut "$DESKTOP\${PRODUCT_NAME}.lnk" "$INSTDIR\MouseKeyboardSpirit.exe"
    
    ; 创建卸载信息
    WriteUninstaller "$INSTDIR\uninst.exe"
    WriteRegStr HKLM "${PRODUCT_DIR_REGKEY}" "" "$INSTDIR\MouseKeyboardSpirit.exe"
    WriteRegStr HKLM "${PRODUCT_UNINST_KEY}" "DisplayName" "$(^Name)"
    WriteRegStr HKLM "${PRODUCT_UNINST_KEY}" "UninstallString" "$INSTDIR\uninst.exe"
    WriteRegStr HKLM "${PRODUCT_UNINST_KEY}" "DisplayIcon" "$INSTDIR\MouseKeyboardSpirit.exe"
    WriteRegStr HKLM "${PRODUCT_UNINST_KEY}" "DisplayVersion" "${PRODUCT_VERSION}"
    WriteRegStr HKLM "${PRODUCT_UNINST_KEY}" "Publisher" "${PRODUCT_PUBLISHER}"
SectionEnd

Section Uninstall
    ; 删除程序文件和目录
    Delete "$INSTDIR\MouseKeyboardSpirit.exe"
    Delete "$INSTDIR\MouseKeyboardSpirit.dll"
    Delete "$INSTDIR\*.json"
    Delete "$INSTDIR\*.dll"
    Delete "$INSTDIR\uninst.exe"
    
    Delete "$DESKTOP\${PRODUCT_NAME}.lnk"
    
    RMDir /r "$INSTDIR\Resources"
    RMDir "$INSTDIR"
    
    ; 删除注册表信息
    DeleteRegKey HKLM "${PRODUCT_UNINST_KEY}"
    DeleteRegKey HKLM "${PRODUCT_DIR_REGKEY}"
SectionEnd
