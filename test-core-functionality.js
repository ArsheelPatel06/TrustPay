#!/usr/bin/env node

const axios = require('axios');
const fs = require('fs');

require('dotenv').config();

console.log('🧪 TrustPay Core Functionality Test\n');

async function testCoreComponents() {
    console.log('🔧 Testing Core Components...\n');

    let allPassed = true;

    // Test 1: MongoDB Connection
    console.log('1️⃣ Testing MongoDB Connection...');
    try {
        const mongoose = require('mongoose');
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/trustpay');

        // Test write operation
        const testResult = await mongoose.connection.db.collection('test').insertOne({
            test: 'core_functionality_test',
            timestamp: new Date()
        });

        // Clean up
        await mongoose.connection.db.collection('test').deleteOne({ _id: testResult.insertedId });
        await mongoose.disconnect();

        console.log('   ✅ MongoDB: Connected, Write/Read operations successful');
    } catch (error) {
        console.log('   ❌ MongoDB:', error.message);
        allPassed = false;
    }

    // Test 2: Stellar SDK
    console.log('\n2️⃣ Testing Stellar SDK...');
    try {
        const { Keypair, Networks, TransactionBuilder, Operation, Asset } = require('@stellar/stellar-sdk');

        // Test keypair generation
        const clientKeypair = Keypair.random();
        const freelancerKeypair = Keypair.random();
        const escrowKeypair = Keypair.random();

        console.log('   ✅ Stellar SDK: Keypair generation working');
        console.log(`   📍 Client Address: ${clientKeypair.publicKey()}`);
        console.log(`   📍 Freelancer Address: ${freelancerKeypair.publicKey()}`);
        console.log(`   📍 Escrow Address: ${escrowKeypair.publicKey()}`);

        // Test asset creation
        const usdcAsset = new Asset('USDC', 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5');
        console.log('   ✅ Stellar SDK: Asset creation working');

        // Test network configuration
        const network = Networks.TESTNET;
        console.log(`   ✅ Stellar SDK: Network configured (${network})`);

    } catch (error) {
        console.log('   ❌ Stellar SDK:', error.message);
        allPassed = false;
    }

    // Test 3: Server Health
    console.log('\n3️⃣ Testing Server Health...');
    try {
        const response = await axios.get('http://localhost:3000/api/health', { timeout: 5000 });

        if (response.data.success) {
            console.log('   ✅ Server: Health check passed');
            console.log(`   📊 Status: ${response.data.data.status}`);
            console.log(`   🏷️ Service: ${response.data.data.service}`);
        } else {
            throw new Error('Health check returned unsuccessful');
        }
    } catch (error) {
        console.log('   ❌ Server:', error.message);
        allPassed = false;
    }

    // Test 4: Stellar Test Endpoint
    console.log('\n4️⃣ Testing Stellar Integration Endpoint...');
    try {
        const response = await axios.get('http://localhost:3000/api/test/stellar', { timeout: 5000 });

        if (response.data.success) {
            console.log('   ✅ Stellar Endpoint: Working');
            console.log(`   📍 Test Address: ${response.data.data.testAddress}`);
            console.log(`   🌐 Network: ${response.data.data.network}`);
        } else {
            throw new Error('Stellar test endpoint failed');
        }
    } catch (error) {
        console.log('   ❌ Stellar Endpoint:', error.message);
        allPassed = false;
    }

    // Test 5: Database Test Endpoint
    console.log('\n5️⃣ Testing Database Integration Endpoint...');
    try {
        const response = await axios.get('http://localhost:3000/api/test/database', { timeout: 5000 });

        if (response.data.success) {
            console.log('   ✅ Database Endpoint: Working');
            console.log(`   🔗 Connection: ${response.data.data.connection}`);
        } else {
            throw new Error('Database test endpoint failed');
        }
    } catch (error) {
        console.log('   ❌ Database Endpoint:', error.message);
        allPassed = false;
    }

    // Test 6: Mock Escrow Creation
    console.log('\n6️⃣ Testing Mock Escrow Creation...');
    try {
        const escrowData = {
            freelancerAddress: 'GCEJWPDLOZN4BDLQTAG4X4EC42FP5FVZJ2VG7JJFUO3JDV7IZA7IFHR7',
            amount: '150.00',
            currency: 'USDC',
            title: 'Mobile App Development',
            description: 'Build TrustPay mobile app with Flutter',
            deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
        };

        const response = await axios.post('http://localhost:3000/api/escrow', escrowData, {
            headers: { 'Content-Type': 'application/json' },
            timeout: 5000
        });

        if (response.data.success) {
            console.log('   ✅ Escrow Creation: Working');
            console.log(`   🆔 Escrow ID: ${response.data.data.escrow.id}`);
            console.log(`   💰 Amount: ${response.data.data.escrow.amount} ${response.data.data.escrow.currency}`);
            console.log(`   💳 Platform Fee: ${response.data.data.escrow.platformFee}`);
            console.log(`   🏦 Escrow Account: ${response.data.data.escrowAccountId}`);
        } else {
            throw new Error('Escrow creation failed');
        }
    } catch (error) {
        console.log('   ❌ Escrow Creation:', error.response?.data || error.message);
        allPassed = false;
    }

    // Test 7: Environment Configuration
    console.log('\n7️⃣ Testing Environment Configuration...');
    const requiredEnvVars = ['PORT', 'NODE_ENV', 'STELLAR_NETWORK', 'MONGODB_URI', 'JWT_SECRET'];
    let envConfigValid = true;

    requiredEnvVars.forEach(envVar => {
        if (process.env[envVar]) {
            console.log(`   ✅ ${envVar}: ${process.env[envVar]}`);
        } else {
            console.log(`   ❌ Missing: ${envVar}`);
            envConfigValid = false;
            allPassed = false;
        }
    });

    if (envConfigValid) {
        console.log('   ✅ Environment: All required variables present');
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('🎯 CORE FUNCTIONALITY TEST SUMMARY');
    console.log('='.repeat(60));

    if (allPassed) {
        console.log('🎉 ALL CORE TESTS PASSED!');
        console.log('\n✅ TrustPay Backend Core Components:');
        console.log('   🗄️ MongoDB Database - WORKING');
        console.log('   🌟 Stellar Blockchain SDK - WORKING');
        console.log('   🖥️ Express Server - WORKING');
        console.log('   🔗 API Endpoints - WORKING');
        console.log('   ⚙️ Environment Config - WORKING');
        console.log('   💼 Escrow Logic - WORKING');

        console.log('\n🚀 READY FOR MOBILE APP DEVELOPMENT!');
        console.log('\n📱 Next Steps:');
        console.log('   1. ✅ Backend is fully functional');
        console.log('   2. 📱 Create Flutter mobile app');
        console.log('   3. 🔗 Connect mobile app to backend API');
        console.log('   4. 🌟 Integrate Stellar wallet in mobile app');
        console.log('   5. 🚀 Deploy to production');

        console.log('\n🎯 Mobile App Features to Implement:');
        console.log('   📱 Wallet Connection (Freighter/Albedo)');
        console.log('   💼 Create/Manage Escrows');
        console.log('   📤 Submit Work (File Upload)');
        console.log('   ✅ Approve/Dispute Work');
        console.log('   🔔 Real-time Notifications');
        console.log('   📊 Dashboard & Statistics');

    } else {
        console.log('⚠️ Some core components need attention');
        console.log('\n🔧 Fix the failed components above before proceeding');
    }

    return allPassed;
}

// Run the test
testCoreComponents().catch(console.error);
