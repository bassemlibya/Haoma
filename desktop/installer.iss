[Setup]
AppName=HAOMA EDU
AppVersion=0.1.0
AppPublisher=HAOMA
DefaultDirName={autopf}\HAOMA EDU
OutputDir=..
OutputBaseFilename=HAOMA-EDU-Setup
Compression=lzma2
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64
UninstallDisplayIcon={app}\HAOMA EDU.exe

[Files]
Source: "..\dist\HAOMA EDU\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\HAOMA EDU"; Filename: "{app}\HAOMA EDU.exe"
Name: "{autodesktop}\HAOMA EDU"; Filename: "{app}\HAOMA EDU.exe"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "Create a desktop icon"; GroupDescription: "Additional icons:"

[Run]
Filename: "{app}\HAOMA EDU.exe"; Description: "Launch HAOMA EDU"; Flags: nowait postinstall skipifsilent