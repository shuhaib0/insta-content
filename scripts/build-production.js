#!/usr/bin/env node

/**
 * Production Build Script
 * 
 * This script runs a comprehensive production build process including:
 * - Type checking
 * - Linting
 * - Testing (optional)
 * - Building
 * - Bundle analysis (optional)
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ANSI color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function logStep(step, message) {
  log(`\n${colors.bright}${colors.blue}[${step}]${colors.reset} ${message}`);
}

function logSuccess(message) {
  log(`${colors.green}✓ ${message}${colors.reset}`);
}

function logError(message) {
  log(`${colors.red}✗ ${message}${colors.reset}`);
}

function logWarning(message) {
  log(`${colors.yellow}⚠ ${message}${colors.reset}`);
}

function runCommand(command, description) {
  try {
    log(`Running: ${colors.cyan}${command}${colors.reset}`);
    execSync(command, { stdio: 'inherit' });
    logSuccess(description);
    return true;
  } catch (error) {
    logError(`${description} failed`);
    return false;
  }
}

function checkFileExists(filePath) {
  return fs.existsSync(path.resolve(filePath));
}

function main() {
  log(`${colors.bright}${colors.magenta}🚀 Starting Production Build Process${colors.reset}\n`);

  const startTime = Date.now();
  let success = true;

  // Parse command line arguments
  const args = process.argv.slice(2);
  const skipTests = args.includes('--skip-tests');
  const analyze = args.includes('--analyze');
  const verbose = args.includes('--verbose');

  // Step 1: Environment Check
  logStep('1/7', 'Checking environment...');
  
  if (!checkFileExists('package.json')) {
    logError('package.json not found');
    process.exit(1);
  }

  if (!checkFileExists('.env.local.example')) {
    logWarning('.env.local.example not found - consider creating one for documentation');
  }

  if (!checkFileExists('.env.local')) {
    logWarning('.env.local not found - make sure environment variables are configured');
  }

  logSuccess('Environment check completed');

  // Step 2: Type Checking
  logStep('2/7', 'Running TypeScript type checking...');
  if (!runCommand('npm run type-check', 'Type checking')) {
    success = false;
  }

  // Step 3: Linting
  logStep('3/7', 'Running ESLint...');
  if (!runCommand('npm run lint', 'Linting')) {
    success = false;
  }

  // Step 4: Code Formatting Check
  logStep('4/7', 'Checking code formatting...');
  if (!runCommand('npm run format:check', 'Format checking')) {
    logWarning('Code formatting issues found. Run "npm run format" to fix them.');
  }

  // Step 5: Testing (optional)
  if (!skipTests) {
    logStep('5/7', 'Running tests...');
    if (!runCommand('npm run test:run', 'Testing')) {
      logWarning('Tests failed. Use --skip-tests to skip testing in development builds.');
      success = false;
    }
  } else {
    logStep('5/7', 'Skipping tests (--skip-tests flag provided)');
  }

  // Step 6: Building
  logStep('6/7', 'Building application...');
  const buildCommand = analyze ? 'npm run build:analyze' : 'npm run build';
  if (!runCommand(buildCommand, 'Building')) {
    success = false;
  }

  // Step 7: Post-build checks
  logStep('7/7', 'Running post-build checks...');
  
  // Check if build output exists
  if (!checkFileExists('.next')) {
    logError('Build output (.next directory) not found');
    success = false;
  } else {
    logSuccess('Build output verified');
  }

  // Check bundle size (if build succeeded)
  if (success && checkFileExists('.next/static')) {
    try {
      const buildInfo = fs.readFileSync('.next/build-manifest.json', 'utf8');
      const manifest = JSON.parse(buildInfo);
      logSuccess('Build manifest generated successfully');
    } catch (error) {
      logWarning('Could not read build manifest');
    }
  }

  // Final results
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  log('\n' + '='.repeat(60));
  
  if (success) {
    log(`${colors.bright}${colors.green}🎉 Production build completed successfully!${colors.reset}`);
    log(`${colors.green}Build time: ${duration}s${colors.reset}`);
    
    log('\n📦 Next steps:');
    log('  • Deploy to your hosting platform');
    log('  • Configure environment variables');
    log('  • Test the production deployment');
    
    if (analyze) {
      log('\n📊 Bundle analysis available at: http://localhost:8888');
    }
  } else {
    log(`${colors.bright}${colors.red}❌ Production build failed!${colors.reset}`);
    log(`${colors.red}Build time: ${duration}s${colors.reset}`);
    
    log('\n🔧 To fix issues:');
    log('  • Check the error messages above');
    log('  • Fix TypeScript/ESLint errors');
    log('  • Ensure all tests pass');
    log('  • Run individual commands to debug');
  }

  log('='.repeat(60));

  process.exit(success ? 0 : 1);
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logError(`Uncaught exception: ${error.message}`);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logError(`Unhandled rejection at: ${promise}, reason: ${reason}`);
  process.exit(1);
});

// Run the main function
main();