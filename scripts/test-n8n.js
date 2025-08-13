#!/usr/bin/env node

/**
 * n8n API Test Script
 * 
 * This script tests the n8n API endpoints to verify connectivity
 * and proper configuration.
 */

const https = require('https');
const http = require('http');

// Load environment variables from .env.local manually
const fs = require('fs');
const path = require('path');

function loadEnvFile() {
  try {
    const envPath = path.join(__dirname, '..', '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const envVars = {};
    
    envContent.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...valueParts] = trimmed.split('=');
        if (key && valueParts.length > 0) {
          envVars[key] = valueParts.join('=');
        }
      }
    });
    
    return envVars;
  } catch (error) {
    console.log('Could not load .env.local file:', error.message);
    return {};
  }
}

const envVars = loadEnvFile();
const BASE_URL = envVars.NEXT_PUBLIC_N8N_BASE_URL;
const START_PATH = envVars.NEXT_PUBLIC_START_PATH || '/n8n/ig-rewriter/start';
const STATUS_PATH = envVars.NEXT_PUBLIC_STATUS_PATH || '/n8n/ig-rewriter/status';
const RESULT_PATH = envVars.NEXT_PUBLIC_RESULT_PATH || '/n8n/ig-rewriter/result';

console.log('🧪 Testing n8n API Connectivity\n');
console.log('Configuration:');
console.log(`Base URL: ${BASE_URL}`);
console.log(`Start Path: ${START_PATH}`);
console.log(`Status Path: ${STATUS_PATH}`);
console.log(`Result Path: ${RESULT_PATH}\n`);

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'n8n-test-script/1.0',
        ...options.headers
      },
      timeout: 10000
    };

    const req = client.request(requestOptions, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          statusCode: res.statusCode,
          statusMessage: res.statusMessage,
          headers: res.headers,
          data: data
        });
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (options.body) {
      req.write(options.body);
    }

    req.end();
  });
}

async function testEndpoint(name, url, options = {}) {
  console.log(`Testing ${name}...`);
  
  try {
    const response = await makeRequest(url, options);
    
    console.log(`✅ ${name}: ${response.statusCode} ${response.statusMessage}`);
    
    if (response.data) {
      try {
        const jsonData = JSON.parse(response.data);
        console.log(`   Response: ${JSON.stringify(jsonData, null, 2).substring(0, 200)}...`);
      } catch (e) {
        console.log(`   Response: ${response.data.substring(0, 200)}...`);
      }
    }
    
    return true;
  } catch (error) {
    console.log(`❌ ${name}: ${error.message}`);
    return false;
  }
}

async function main() {
  if (!BASE_URL) {
    console.log('❌ NEXT_PUBLIC_N8N_BASE_URL is not configured');
    process.exit(1);
  }

  let allPassed = true;

  // Test 1: Base URL connectivity
  console.log('1. Testing base URL connectivity...');
  const baseUrlTest = await testEndpoint('Base URL', BASE_URL);
  allPassed = allPassed && baseUrlTest;

  console.log('\n2. Testing API endpoints...');
  
  // Test 2: Start endpoint with POST request
  const startUrl = `${BASE_URL.replace(/\/$/, '')}${START_PATH}`;
  const startTest = await testEndpoint('Start Endpoint', startUrl, {
    method: 'POST',
    body: JSON.stringify({ username: 'test_user' })
  });
  allPassed = allPassed && startTest;

  // Test 3: Status endpoint
  const statusUrl = `${BASE_URL.replace(/\/$/, '')}${STATUS_PATH}/test-run-id`;
  const statusTest = await testEndpoint('Status Endpoint', statusUrl);
  allPassed = allPassed && statusTest;

  // Test 4: Result endpoint
  const resultUrl = `${BASE_URL.replace(/\/$/, '')}${RESULT_PATH}/test-run-id`;
  const resultTest = await testEndpoint('Result Endpoint', resultUrl);
  allPassed = allPassed && resultTest;

  console.log('\n' + '='.repeat(50));
  
  if (allPassed) {
    console.log('🎉 All tests passed! n8n API appears to be working.');
  } else {
    console.log('⚠️  Some tests failed. Check the n8n configuration.');
    console.log('\nTroubleshooting steps:');
    console.log('1. Verify the n8n workflow is deployed and active');
    console.log('2. Check if the webhook URLs are correct');
    console.log('3. Ensure the n8n instance is accessible from your network');
    console.log('4. Verify the workflow has the correct endpoints configured');
  }
}

main().catch(console.error);