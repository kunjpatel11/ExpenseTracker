@echo off
setlocal enabledelayedexpansion

if not defined JAVA_HOME (
  if exist "C:\Program Files\Java\jdk-24\bin\java.exe" (
    set "JAVA_HOME=C:\Program Files\Java\jdk-24"
  )
)

set "MAVEN_VERSION=3.9.9"
set "MAVEN_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip"
set "WRAPPER_DIR=%USERPROFILE%\.m2\wrapper\dists\apache-maven-%MAVEN_VERSION%"
set "MVN_BIN=%WRAPPER_DIR%\apache-maven-%MAVEN_VERSION%\bin\mvn.cmd"

if not exist "%MVN_BIN%" (
  echo Downloading Apache Maven %MAVEN_VERSION%...
  powershell -NoProfile -ExecutionPolicy Bypass -Command "$dir='%WRAPPER_DIR%'; New-Item -ItemType Directory -Force -Path $dir | Out-Null; $zip=Join-Path $dir 'maven.zip'; Invoke-WebRequest -Uri '%MAVEN_URL%' -OutFile $zip; Expand-Archive -Path $zip -DestinationPath $dir -Force; Remove-Item $zip -Force"
  if errorlevel 1 (
    echo Failed to download Apache Maven %MAVEN_VERSION%.
    exit /b 1
  )
)

call "%MVN_BIN%" %*
exit /b %errorlevel%
