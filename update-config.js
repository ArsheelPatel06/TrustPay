#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

console.log('🔧 TrustPay Configuration Updater\n');

// Load test accounts
const testAccounts = JSON.parse(fs.readFileSync('stellar-test-accounts.json', 'utf8'));

// Generate secure JWT secret
const jwtSecret = crypto.randomBytes(32).toString('hex');

// Create .env content
const envContent = `# TrustPay Backend Configuration
# Generated on ${new Date().toISOString()}

# ===== SERVER CONFIGURATION =====
PORT=3000
NODE_ENV=development

# ===== STELLAR CONFIGURATION =====
# Using TESTNET for development - change to mainnet for production
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org

# ===== DATABASE CONFIGURATION =====
# Local MongoDB (make sure it's running: brew services start mongodb-community)
MONGODB_URI=mongodb://localhost:27017/trustpay

# For MongoDB Atlas (cloud), replace with your connection string:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/trustpay?retryWrites=true&w=majority

# Redis (optional, for caching)
REDIS_URL=redis://localhost:6379

# ===== SECURITY CONFIGURATION =====
# Secure JWT secret (auto-generated)
JWT_SECRET=${jwtSecret}
JWT_EXPIRES_IN=7d

# ===== ADMIN CONFIGURATION =====
# Your admin account for dispute resolution
ADMIN_WALLET_SECRET=${testAccounts.admin.secretKey}
DISPUTE_RESOLVER_ADDRESS=${testAccounts.admin.publicKey}

# ===== IPFS CONFIGURATION =====
# Option 1: Infura IPFS (recommended for production)
IPFS_HOST=ipfs.infura.io
IPFS_PORT=5001
IPFS_PROTOCOL=https
# Get these from https://infura.io/ (create account and project)
# IPFS_PROJECT_ID=your-infura-project-id
# IPFS_PROJECT_SECRET=your-infura-project-secret

# Option 2: Public IPFS gateway (for testing only)
# IPFS_HOST=ipfs.io
# IPFS_PORT=443
# IPFS_PROTOCOL=https

# ===== EMAIL CONFIGURATION =====
# For notifications (optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
# SMTP_USER=your-email@gmail.com
# SMTP_PASS=your-gmail-app-password

# ===== PLATFORM CONFIGURATION =====
MIN_ESCROW_AMOUNT=1
MAX_ESCROW_AMOUNT=100000
DEFAULT_DISPUTE_TIMEOUT_HOURS=72
PLATFORM_FEE_PERCENTAGE=2.5

# ===== RATE LIMITING =====
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# ===== WEBHOOK CONFIGURATION =====
WEBHOOK_SECRET=trustpay-webhook-${crypto.randomBytes(16).toString('hex')}

# ===== DEVELOPMENT NOTES =====
# 1. Fund your testnet accounts: https://laboratory.stellar.org/#account-creator?network=test
# 2. For production, change STELLAR_NETWORK to 'mainnet'
# 3. Update IPFS and email credentials as needed
# 4. Never commit this file to version control!
`;

// Write .env file
try {
    fs.writeFileSync('.env', envContent);
    console.log('✅ Created .env file with your configuration');
} catch (error) {
    console.log('⚠️ Could not write .env file directly');
    console.log('Please create .env file manually with the content below:\n');
    console.log(envContent);
    return;
}

// Create configuration summary
console.log('\n📋 Configuration Summary:');
console.log('='.repeat(50));
console.log(`🔐 JWT Secret: ${jwtSecret.substring(0, 16)}... (64 chars)`);
console.log(`🔧 Admin Public Key: ${testAccounts.admin.publicKey}`);
console.log(`👤 Test Client: ${testAccounts.client.publicKey}`);
console.log(`💼 Test Freelancer: ${testAccounts.freelancer.publicKey}`);
console.log(`🗄️ Database: mongodb://localhost:27017/trustpay`);
console.log(`🌟 Stellar Network: testnet`);

console.log('\n🚀 Next Steps:');
console.log('1. Fund your testnet accounts:');
console.log('   https://laboratory.stellar.org/#account-creator?network=test');
console.log('   ');
console.log('   - Admin: ' + testAccounts.admin.publicKey);
console.log('   - Client: ' + testAccounts.client.publicKey);
console.log('   - Freelancer: ' + testAccounts.freelancer.publicKey);

console.log('\n2. Optional: Set up IPFS (for file storage)');
console.log('   - Create account at https://infura.io/');
console.log('   - Create new project');
console.log('   - Update IPFS_PROJECT_ID and IPFS_PROJECT_SECRET in .env');

console.log('\n3. Optional: Set up email notifications');
console.log('   - Enable 2FA on Gmail');
console.log('   - Generate app password: https://myaccount.google.com/apppasswords');
console.log('   - Update SMTP_USER and SMTP_PASS in .env');

console.log('\n4. Start your server:');
console.log('   npm run dev');

console.log('\n5. Test everything:');
console.log('   node test-core-functionality.js');

console.log('\n📱 Ready to build mobile app after testing!');

// Create a quick test script
const testScript = `#!/usr/bin/env node

// Quick configuration test
require('dotenv').config();

console.log('🧪 Quick Configuration Test\\n');

const requiredVars = [
  'JWT_SECRET', 'ADMIN_WALLET_SECRET', 'DISPUTE_RESOLVER_ADDRESS',
  'STELLAR_NETWORK', 'MONGODB_URI'
];

let allGood = true;

requiredVars.forEach(varName => {
  if (process.env[varName]) {
    console.log(\`✅ \${varName}: \${process.env[varName].substring(0, 20)}...\`);
  } else {
    console.log(\`❌ Missing: \${varName}\`);
    allGood = false;
  }
});

if (allGood) {
  console.log('\\n🎉 Configuration looks good!');
  console.log('\\n🚀 Start server: npm run dev');
  console.log('🧪 Run tests: node test-core-functionality.js');
} else {
  console.log('\\n⚠️ Please update missing variables in .env file');
}
`;

fs.writeFileSync('test-config.js', testScript);
console.log('\n💾 Created test-config.js for quick configuration testing');
console.log('   Run: node test-config.js');

console.log('\n🎯 Configuration complete! Your TrustPay backend is ready to use.');
