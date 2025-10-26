#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 TrustPay Setup Assistant\n');

// Step 1: Create .env file
console.log('📝 Step 1: Setting up environment configuration...');
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath)) {
  try {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created .env file from template');
  } catch (error) {
    console.log('⚠️ Could not copy .env file automatically');
    console.log('Please manually copy env.example to .env');
  }
} else {
  console.log('✅ .env file already exists');
}

// Step 2: Generate Stellar keypairs for testing
console.log('\n🔑 Step 2: Generating Stellar test keypairs...');

try {
  // Import Stellar SDK
  const { Keypair } = require('@stellar/stellar-sdk');
  
  // Generate admin keypair
  const adminKeypair = Keypair.random();
  const clientKeypair = Keypair.random();
  const freelancerKeypair = Keypair.random();
  
  console.log('✅ Generated Stellar keypairs for testing:');
  console.log('\n🔧 Admin Account (for dispute resolution):');
  console.log(`   Public Key:  ${adminKeypair.publicKey()}`);
  console.log(`   Secret Key:  ${adminKeypair.secret()}`);
  
  console.log('\n👤 Test Client Account:');
  console.log(`   Public Key:  ${clientKeypair.publicKey()}`);
  console.log(`   Secret Key:  ${clientKeypair.secret()}`);
  
  console.log('\n💼 Test Freelancer Account:');
  console.log(`   Public Key:  ${freelancerKeypair.publicKey()}`);
  console.log(`   Secret Key:  ${freelancerKeypair.secret()}`);
  
  // Save to a file for reference
  const keypairsData = {
    admin: {
      publicKey: adminKeypair.publicKey(),
      secretKey: adminKeypair.secret()
    },
    client: {
      publicKey: clientKeypair.publicKey(),
      secretKey: clientKeypair.secret()
    },
    freelancer: {
      publicKey: freelancerKeypair.publicKey(),
      secretKey: freelancerKeypair.secret()
    }
  };
  
  fs.writeFileSync('stellar-test-accounts.json', JSON.stringify(keypairsData, null, 2));
  console.log('\n💾 Saved test accounts to stellar-test-accounts.json');
  
  console.log('\n📋 Next Steps:');
  console.log('1. Update your .env file with the admin credentials:');
  console.log(`   ADMIN_WALLET_SECRET=${adminKeypair.secret()}`);
  console.log(`   DISPUTE_RESOLVER_ADDRESS=${adminKeypair.publicKey()}`);
  
} catch (error) {
  console.log('❌ Error generating Stellar keypairs:', error.message);
  console.log('Make sure @stellar/stellar-sdk is installed');
}

// Step 3: Database setup instructions
console.log('\n🗄️ Step 3: Database Setup');
console.log('For MongoDB, you have two options:');
console.log('\nOption A - Local MongoDB:');
console.log('1. Install MongoDB: https://docs.mongodb.com/manual/installation/');
console.log('2. Start MongoDB: mongod');
console.log('3. Use default connection: mongodb://localhost:27017/trustpay');
console.log('\nOption B - MongoDB Atlas (Cloud):');
console.log('1. Create account at: https://www.mongodb.com/atlas');
console.log('2. Create cluster and get connection string');
console.log('3. Update MONGODB_URI in .env file');

// Step 4: Fund testnet accounts
console.log('\n💰 Step 4: Fund Testnet Accounts');
console.log('After starting the server, you can fund the test accounts:');
console.log('1. Start server: npm run dev');
console.log('2. Use the funding endpoint or Stellar Laboratory');
console.log('3. Visit: https://laboratory.stellar.org/#account-creator?network=test');

// Step 5: Test the setup
console.log('\n🧪 Step 5: Test the Setup');
console.log('Run these commands to test:');
console.log('1. npm run build    # Build the project');
console.log('2. npm run dev      # Start development server');
console.log('3. curl http://localhost:3000/api/health  # Test API');

console.log('\n🎉 Setup complete! Check the generated files and update your .env as needed.');
console.log('\n📚 Documentation:');
console.log('- API Guide: API_GUIDE.md');
console.log('- Deployment: DEPLOYMENT.md');
console.log('- Implementation: IMPLEMENTATION_SUMMARY.md');
