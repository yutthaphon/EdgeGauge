!define APP_NAME "EdgeGauge"
!define APP_VERSION "0.4.5"
!define APP_PUBLISHER "Yutthaphon Inchaiya"
!define APP_EXE "edgegauge.exe"
!define HELPER_EXE "edgegauge-sensor-svc.exe"
!define UNINSTALL_REG_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}"
!define APP_REG_KEY "Software\${APP_NAME}"
!define RUN_REG_KEY "Software\Microsoft\Windows\CurrentVersion\Run"
!define TASK_NAME "EdgeGaugeSensorHelper"

Unicode True
SetCompressor /SOLID lzma
RequestExecutionLevel user

Name "${APP_NAME} ${APP_VERSION}"
OutFile "..\dist\EdgeGauge_${APP_VERSION}_x64-setup.exe"
InstallDir "$LOCALAPPDATA\Programs\${APP_NAME}"
InstallDirRegKey HKCU "${APP_REG_KEY}" "InstallDir"

VIProductVersion "0.4.5.0"
VIAddVersionKey "ProductName" "${APP_NAME}"
VIAddVersionKey "FileDescription" "${APP_NAME} Setup Installer"
VIAddVersionKey "FileVersion" "${APP_VERSION}"
VIAddVersionKey "ProductVersion" "${APP_VERSION}"
VIAddVersionKey "CompanyName" "${APP_PUBLISHER}"
VIAddVersionKey "LegalCopyright" "Copyright (c) 2026 ${APP_PUBLISHER}"

!include "MUI2.nsh"
!include "FileFunc.nsh"
!include "LogicLib.nsh"

!define MUI_ABORTWARNING
!define MUI_ICON "..\src-tauri\icons\icon.ico"
!define MUI_UNICON "..\src-tauri\icons\icon.ico"

!define MUI_FINISHPAGE_RUN "$INSTDIR\${APP_EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Launch ${APP_NAME} now"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

Section "${APP_NAME} Core & Sensor Helper (Required)" SecCore
  SectionIn RO

  ; Stop scheduled task and running instances cleanly before replacing binaries
  nsExec::ExecToStack 'schtasks /End /TN ${TASK_NAME}'
  Pop $R0
  Pop $1
  ${If} ${FileExists} "$INSTDIR\${HELPER_EXE}"
    nsExec::ExecToStack '"$INSTDIR\${HELPER_EXE}" --stop'
    Pop $0
    Pop $1
  ${EndIf}
  nsExec::ExecToStack 'cmd.exe /C taskkill /F /IM ${APP_EXE} /T & taskkill /F /IM ${HELPER_EXE} /T'
  Pop $0
  Pop $1
  Sleep 400

  SetOutPath "$INSTDIR"
  File "..\dist\${APP_EXE}"
  File "..\dist\${HELPER_EXE}"
  File "..\src-tauri\icons\icon.ico"

  WriteUninstaller "$INSTDIR\uninstall.exe"

  ; Start Menu shortcuts
  CreateDirectory "$SMPROGRAMS\${APP_NAME}"
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
  CreateShortcut "$SMPROGRAMS\${APP_NAME}\Uninstall ${APP_NAME}.lnk" "$INSTDIR\uninstall.exe" "" "$INSTDIR\uninstall.exe" 0

  ; Registry metadata (per-user HKCU, no Admin needed)
  WriteRegStr HKCU "${APP_REG_KEY}" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_REG_KEY}" "DisplayName" "${APP_NAME}"
  WriteRegStr HKCU "${UNINSTALL_REG_KEY}" "DisplayVersion" "${APP_VERSION}"
  WriteRegStr HKCU "${UNINSTALL_REG_KEY}" "Publisher" "${APP_PUBLISHER}"
  WriteRegStr HKCU "${UNINSTALL_REG_KEY}" "DisplayIcon" "$INSTDIR\${APP_EXE},0"
  WriteRegStr HKCU "${UNINSTALL_REG_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTALL_REG_KEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'
  WriteRegStr HKCU "${UNINSTALL_REG_KEY}" "QuietUninstallString" '"$INSTDIR\uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINSTALL_REG_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTALL_REG_KEY}" "NoRepair" 1

  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${UNINSTALL_REG_KEY}" "EstimatedSize" "$0"

  ; Restart elevated helper task if it existed before upgrade
  ${If} $R0 == 0
    nsExec::ExecToStack 'schtasks /Run /TN ${TASK_NAME}'
    Pop $0
    Pop $1
  ${EndIf}
SectionEnd

Section "Desktop Shortcut" SecDesktop
  CreateShortcut "$DESKTOP\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
SectionEnd

Section /o "Launch on Windows Startup" SecAutostart
  WriteRegStr HKCU "${RUN_REG_KEY}" "${APP_NAME}" '"$INSTDIR\${APP_EXE}"'
SectionEnd

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecCore} "Installs ${APP_NAME} UI (${APP_EXE}), optional Tier 2 sensor helper (${HELPER_EXE}), Start Menu shortcuts, and uninstaller."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesktop} "Creates a shortcut to ${APP_NAME} on your Desktop."
  !insertmacro MUI_DESCRIPTION_TEXT ${SecAutostart} "Automatically launches ${APP_NAME} when you sign in to Windows (per-user HKCU Run key)."
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  ; Stop scheduled task and running processes first
  nsExec::ExecToStack 'schtasks /End /TN ${TASK_NAME}'
  Pop $0
  Pop $1
  ${If} ${FileExists} "$INSTDIR\${HELPER_EXE}"
    nsExec::ExecToStack '"$INSTDIR\${HELPER_EXE}" --stop'
    Pop $0
    Pop $1
  ${EndIf}
  nsExec::ExecToStack 'cmd.exe /C taskkill /F /IM ${APP_EXE} /T & taskkill /F /IM ${HELPER_EXE} /T'
  Pop $0
  Pop $1
  Sleep 400

  ; Check for optional elevated Scheduled Task and offer removal when interactive
  nsExec::ExecToStack 'schtasks /Query /TN ${TASK_NAME}'
  Pop $0
  Pop $1
  ${If} $0 == 0
    IfSilent skip_task_prompt
      MessageBox MB_YESNO|MB_ICONQUESTION "Remove the optional elevated '${TASK_NAME}' Scheduled Task as well? (Triggers UAC prompt)" IDNO skip_task_prompt
        ExecShellWait "runas" "$SYSDIR\schtasks.exe" '/Delete /TN "${TASK_NAME}" /F' SW_HIDE
    skip_task_prompt:
  ${EndIf}

  ; Remove autostart key
  DeleteRegValue HKCU "${RUN_REG_KEY}" "${APP_NAME}"

  ; Remove installed files & shortcuts
  Delete "$INSTDIR\${APP_EXE}"
  Delete "$INSTDIR\${HELPER_EXE}"
  Delete "$INSTDIR\icon.ico"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"

  Delete "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk"
  Delete "$SMPROGRAMS\${APP_NAME}\Uninstall ${APP_NAME}.lnk"
  RMDir "$SMPROGRAMS\${APP_NAME}"
  Delete "$DESKTOP\${APP_NAME}.lnk"

  ; Remove registry keys
  DeleteRegKey HKCU "${UNINSTALL_REG_KEY}"
  DeleteRegKey HKCU "${APP_REG_KEY}"

  ; Optionally remove user config during interactive uninstall only
  IfSilent skip_cfg_prompt
    IfFileExists "$LOCALAPPDATA\${APP_NAME}\config.json" 0 skip_cfg_prompt
      MessageBox MB_YESNO|MB_ICONQUESTION "Do you also want to delete saved settings in $LOCALAPPDATA\${APP_NAME}?" IDNO skip_cfg_prompt
        RMDir /r "$LOCALAPPDATA\${APP_NAME}"
  skip_cfg_prompt:
SectionEnd
