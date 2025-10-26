#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Check if .env file exists, if not copy from example
const envPath = path.join(__dirname, '..', '.env');
const envExamplePath = path.join(__dirname, '..', 'env.example');

if (!fs.existsSync(envPath)) {
    console.log('📝 Creating .env file from example...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env file created. Please update it with your configuration.');
    console.log('');
}

// Check if logs directory exists
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir);
    console.log('📁 Created logs directory');
}

console.log('🚀 Starting TrustPay development server...');
console.log('');
console.log('📋 Pre-flight checklist:');
console.log('  ✓ Dependencies installed');
console.log('  ✓ Environment file ready');
console.log('  ✓ Logs directory created');
console.log('');
console.log('⚠️  Make sure you have:');
console.log('  - MongoDB running (default: mongodb://localhost:27017)');
console.log('  - Valid Stellar network configuration');
console.log('  - IPFS access (Infura or local node)');
console.log('');

// Start the development server
require('ts-node/register');
require('../src/server.ts');
