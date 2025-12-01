#!/usr/bin/env node

/**
 * Docker Build Validator
 * Validates that the project can be built and packaged for Docker
 * without requiring Docker to be installed/running locally.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

function log(msg, color = 'reset') {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

function runCommand(cmd) {
  try {
    const output = execSync(cmd, { encoding: 'utf-8', stdio: 'pipe' });
    return { success: true, output };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function validateDockerBuild() {
  log('\n=== Invoice Hooks Docker Build Validator ===\n', 'blue');

  let passed = 0;
  let failed = 0;

  // 1. Check Dockerfile exists
  log('1. Checking Dockerfile...', 'yellow');
  if (fileExists('Dockerfile')) {
    log('   ✓ Dockerfile found', 'green');
    passed++;
  } else {
    log('   ✗ Dockerfile not found', 'red');
    failed++;
  }

  // 2. Check docker-compose.yml exists
  log('2. Checking docker-compose.yml...', 'yellow');
  if (fileExists('docker-compose.yml')) {
    log('   ✓ docker-compose.yml found', 'green');
    passed++;
  } else {
    log('   ✗ docker-compose.yml not found', 'red');
    failed++;
  }

  // 3. Check package.json structure
  log('3. Checking package.json files...', 'yellow');
  const packages = ['package.json', 'server/package.json', 'client/package.json', 'server-core/package.json', 'plugin-sdk/package.json'];
  let packageCheckPass = true;
  for (const pkg of packages) {
    if (!fileExists(pkg)) {
      log(`   ✗ Missing ${pkg}`, 'red');
      packageCheckPass = false;
    }
  }
  if (packageCheckPass) {
    log('   ✓ All package.json files found', 'green');
    passed++;
  } else {
    failed++;
  }

  // 4. Verify build artifacts exist
  log('4. Checking build artifacts...', 'yellow');
  const artifacts = ['server/dist', 'client/dist', 'server-core/dist'];
  let artifactsPass = true;
  for (const artifact of artifacts) {
    if (!fileExists(artifact)) {
      log(`   ✗ Missing ${artifact}`, 'red');
      artifactsPass = false;
    }
  }
  if (artifactsPass) {
    log('   ✓ All build artifacts found', 'green');
    passed++;
  } else {
    log('   Note: Run "npm run build" first to generate dist folders', 'yellow');
    failed++;
  }

  // 5. Check Node.js version
  log('5. Checking Node.js version...', 'yellow');
  const nodeResult = runCommand('node --version');
  if (nodeResult.success) {
    log(`   ✓ Node.js ready (${nodeResult.output.trim()})`, 'green');
    passed++;
  } else {
    log('   ✗ Node.js not available', 'red');
    failed++;
  }

  // 6. Validate Dockerfile syntax
  log('6. Validating Dockerfile...', 'yellow');
  const dockerfileContent = fs.readFileSync('Dockerfile', 'utf-8');
  let dockerfileValid = true;
  const requiredKeywords = ['FROM', 'WORKDIR', 'RUN', 'COPY', 'CMD', 'EXPOSE'];
  for (const keyword of requiredKeywords) {
    if (!dockerfileContent.includes(keyword)) {
      log(`   ✗ Missing Dockerfile keyword: ${keyword}`, 'red');
      dockerfileValid = false;
    }
  }
  if (dockerfileValid) {
    log('   ✓ Dockerfile structure valid', 'green');
    passed++;
  } else {
    failed++;
  }

  // 7. Check environment defaults
  log('7. Checking docker-compose environment...', 'yellow');
  const composeContent = fs.readFileSync('docker-compose.yml', 'utf-8');
  const requiredEnvVars = ['PORT', 'CORS_ORIGINS', 'DB_CLIENT'];
  let envValid = true;
  for (const envVar of requiredEnvVars) {
    if (!composeContent.includes(envVar)) {
      log(`   ✗ Missing environment variable: ${envVar}`, 'red');
      envValid = false;
    }
  }
  if (envValid) {
    log('   ✓ Environment variables configured', 'green');
    passed++;
  } else {
    failed++;
  }

  // 8. Check plugins registry
  log('8. Checking plugins registry...', 'yellow');
  if (fileExists('plugins/registry.json')) {
    log('   ✓ Plugin registry found', 'green');
    passed++;
  } else {
    log('   ⚠ plugins/registry.json not found (optional)', 'yellow');
  }

  // 9. Validate .dockerignore
  log('9. Checking .dockerignore...', 'yellow');
  if (fileExists('.dockerignore')) {
    log('   ✓ .dockerignore configured', 'green');
    passed++;
  } else {
    log('   ⚠ .dockerignore not found (optional)', 'yellow');
  }

  // 10. Summary
  log(`\n=== Summary ===`, 'blue');
  log(`✓ Passed: ${passed}`, 'green');
  if (failed > 0) {
    log(`✗ Failed: ${failed}`, 'red');
  }

  if (failed === 0) {
    log('\n✅ Docker build is ready!', 'green');
    log('\nNext steps:');
    log('1. Ensure Docker Desktop is installed: https://www.docker.com/products/docker-desktop', 'yellow');
    log('2. Run: docker-compose up --build', 'yellow');
    log('3. Visit: http://localhost:4000', 'yellow');
    return true;
  } else {
    log('\n❌ Please fix the issues above before building Docker image', 'red');
    return false;
  }
}

// Run validation
validateDockerBuild().catch(err => {
  log(`\nError: ${err.message}`, 'red');
  process.exit(1);
});
