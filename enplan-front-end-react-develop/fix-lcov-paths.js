const fs = require('fs');
const path = require('path');

const apps = ['admin-app', 'home-app', 'common-app', 'budgeting-app', 'dataManagement-app', 'entitySetup-app', 'userManagement-app','settingsAndConfig-app','login-app','master-app'];

// Detect if running in CI environment (Jenkins/GitLab)
// In CI, the repo is cloned into ENPLAN-Frontend directory and sonar runs from workspace root
// Check if the script is inside ENPLAN-Frontend directory OR if CI environment variables are set
const isInsideEnplanFrontend = __dirname.includes('ENPLAN-Frontend');
const hasCI_Env = process.env.CI || process.env.JENKINS_HOME || process.env.GITLAB_CI || process.env.BUILD_ID;
const isCI = isInsideEnplanFrontend || hasCI_Env;
const pathPrefix = isCI ? 'ENPLAN-Frontend/' : '';

console.log(`\n=== fix-lcov-paths.js ===`);
console.log(`Running in ${isCI ? 'CI' : 'LOCAL'} mode (pathPrefix: '${pathPrefix}')`);
console.log(`  __dirname: ${__dirname}`);
console.log(`  isInsideEnplanFrontend: ${isInsideEnplanFrontend}`);
console.log(`  Environment: CI=${!!process.env.CI}, JENKINS=${!!process.env.JENKINS_HOME}, BUILD_ID=${!!process.env.BUILD_ID}\n`);

apps.forEach(app => {
  const lcovPath = path.join(__dirname, app, 'coverage', 'lcov.info');
  if (fs.existsSync(lcovPath)) {
    let content = fs.readFileSync(lcovPath, 'utf8');
    const originalLines = content.split('\n').filter(line => line.startsWith('SF:')).slice(0, 2);
    
    // Replace SF:src\... or SF:src/... with SF:app/src/...
    content = content.replace(/^SF:src[\\/]/gm, `SF:${app}/src/`);
    
    // In CI mode, also handle paths that are already prefixed with app name but missing ENPLAN-Frontend/
    // This makes the script work correctly even if run multiple times
    if (isCI) {
      // Match SF:app-name/... but NOT SF:ENPLAN-Frontend/...
      const appPrefixRegex = new RegExp(`^SF:${app}/`, 'gm');
      content = content.replace(appPrefixRegex, `SF:${pathPrefix}${app}/`);
    }
    
    // CRITICAL: Normalize all backslashes to forward slashes in SF: lines for cross-platform compatibility
    // SonarQube expects forward slashes regardless of OS
    content = content.replace(/^SF:(.*)$/gm, (match, filePath) => {
      return 'SF:' + filePath.replace(/\\/g, '/');
    });
    
    const updatedLines = content.split('\n').filter(line => line.startsWith('SF:')).slice(0, 2);
    
    fs.writeFileSync(lcovPath, content, 'utf8');
    console.log(`✓ Fixed paths in ${app}/coverage/lcov.info`);
    if (originalLines.length > 0 && originalLines[0] !== updatedLines[0]) {
      console.log(`  Example: ${originalLines[0]} → ${updatedLines[0]}`);
    }
  } else {
    console.log(`⚠ Coverage file not found: ${lcovPath}`);
  }
});

console.log(`\n=== Completed ===\n`);