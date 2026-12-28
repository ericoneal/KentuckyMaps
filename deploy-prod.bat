@echo off
setlocal
set "REPO=ericoneal/KentuckyMaps"

where gh.exe >nul 2>&1
if errorlevel 1 (
    echo Install GitHub CLI from https://cli.github.com/ and run gh auth login.
    exit /b 1
)
gh auth status --hostname github.com
if errorlevel 1 exit /b 1

if "%~1"=="" goto redeploy
if not "%~2"=="" goto usage
set "PR=%~1"
for /f "delims=0123456789" %%A in ("%PR%") do goto usage

set "HEAD_SHA="
for /f "delims=" %%A in ('gh pr view %PR% --repo %REPO% --json baseRefName,state,headRefOid --jq "select(.baseRefName == \"main\" and .state == \"OPEN\") | .headRefOid"') do set "HEAD_SHA=%%A"
if not defined HEAD_SHA (
    echo PR #%PR% must be open and target main.
    exit /b 1
)

gh pr checks %PR% --repo %REPO%
if errorlevel 1 (
    echo CI must pass before merging.
    exit /b 1
)
choice /m "Squash merge PR #%PR% into main and deploy to kentuckymap.com"
if not "%ERRORLEVEL%"=="1" exit /b 1
gh pr merge %PR% --repo %REPO% --squash --match-head-commit "%HEAD_SHA%"
if errorlevel 1 exit /b 1
echo The merge triggers production deployment.
goto runs

:redeploy
choice /m "Deploy the current main branch to kentuckymap.com"
if not "%ERRORLEVEL%"=="1" exit /b 1
gh workflow run deploy.yml --repo %REPO% --ref main
if errorlevel 1 exit /b 1
echo Production deployment requested.

:runs
echo Follow the deployment at https://github.com/%REPO%/actions/workflows/deploy.yml
exit /b 0

:usage
echo Usage: deploy-prod.bat [pull-request-number]
exit /b 1
