!include "MUI2.nsh"

Name "Calander.Q"
OutFile "release/calander-q-setup-windows-amd64.exe"
Unicode True
InstallDir "$LOCALAPPDATA\Programs\Calander.Q"
InstallDirRegKey HKCU "Software\CalanderQ" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma

!define MUI_ABORTWARNING
!define MUI_ICON "public/favicon.ico"
!define MUI_UNICON "public/favicon.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Calander.Q.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Launch Calander.Q"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "English"

Section "Calander.Q" SecMain
  SetOutPath "$INSTDIR"
  File /r "release/win-unpacked/*.*"
  File "/oname=calander-q.ico" "public/favicon.ico"

  ; Write installation metadata & Windows Settings -> Installed Apps entry
  WriteRegStr HKCU "Software\CalanderQ" "InstallDir" "$INSTDIR"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CalanderQ" "DisplayName" "Calander.Q"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CalanderQ" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CalanderQ" "Publisher" "Calander.Q"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CalanderQ" "DisplayIcon" "$INSTDIR\calander-q.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CalanderQ" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CalanderQ" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CalanderQ" "NoRepair" 1

  ; Start Menu & Desktop Shortcuts using the Calander.Q icon
  CreateDirectory "$SMPROGRAMS\Calander.Q"
  CreateShortcut "$SMPROGRAMS\Calander.Q\Calander.Q.lnk" "$INSTDIR\Calander.Q.exe" "" "$INSTDIR\calander-q.ico" 0
  CreateShortcut "$SMPROGRAMS\Calander.Q\Uninstall Calander.Q.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\calander-q.ico" 0
  CreateShortcut "$DESKTOP\Calander.Q.lnk" "$INSTDIR\Calander.Q.exe" "" "$INSTDIR\calander-q.ico" 0
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\Calander.Q.lnk"
  Delete "$SMPROGRAMS\Calander.Q\Calander.Q.lnk"
  Delete "$SMPROGRAMS\Calander.Q\Uninstall Calander.Q.lnk"
  RMDir "$SMPROGRAMS\Calander.Q"

  RMDir /r "$INSTDIR"

  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\CalanderQ"
  DeleteRegKey HKCU "Software\CalanderQ"
SectionEnd
