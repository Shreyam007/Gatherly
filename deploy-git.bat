@echo off
echo Initializing Git repository...
git init
echo Creating .gitignore...
(
echo node_modules/
echo .env
echo dist/
echo .vercel
echo .system_generated/
echo scratch/
echo test_delete.js
echo test_cross_delete.js
) > .gitignore

echo Adding files to git...
git add .
echo Committing files...
git commit -m "Initialize project and prepare for Render/Vercel deployment"
echo.
echo =========================================================================
echo Git repository initialized and committed locally!
echo.
echo To push this to your GitHub:
echo 1. Go to https://github.com/new and create a new repository (do NOT add README).
echo 2. Run the following commands in this directory:
echo    git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
echo    git branch -M main
echo    git push -u origin main
echo =========================================================================
pause
