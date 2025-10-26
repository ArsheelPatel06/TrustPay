#!/usr/bin/env node

const axios = require('axios');
const fs = require('fs');

console.log('💰 Funding Stellar Testnet Accounts\n');

// Load test accounts
const testAccounts = JSON.parse(fs.readFileSync('stellar-test-accounts.json', 'utf8'));

async function fundAccount(publicKey, accountType) {
    try {
        console.log(`💸 Funding ${accountType} account: ${publicKey}`);

        const response = await axios.get(`https://friendbot.stellar.org?addr=${publicKey}`, {
            timeout: 10000
        });

        if (response.status === 200) {
            console.log(`✅ ${accountType} account funded successfully`);
            return true;
        } else {
            console.log(`❌ Failed to fund ${accountType} account`);
            return false;
        }
    } catch (error) {
        console.log(`❌ Error funding ${accountType} account:`, error.message);
        return false;
    }
}

async function checkBalance(publicKey, accountType) {
    try {
        const response = await axios.get(`https://horizon-testnet.stellar.org/accounts/${publicKey}`);
        const account = response.data;

        console.log(`💰 ${accountType} Balance:`);
        account.balances.forEach(balance => {
            if (balance.asset_type === 'native') {
                console.log(`   XLM: ${parseFloat(balance.balance).toFixed(2)}`);
            } else {
                console.log(`   ${balance.asset_code}: ${parseFloat(balance.balance).toFixed(2)}`);
            }
        });

        return true;
    } catch (error) {
        console.log(`❌ Could not check ${accountType} balance:`, error.message);
        return false;
    }
}

async function fundAllAccounts() {
    console.log('🚀 Starting account funding process...\n');

    const accounts = [
        { key: testAccounts.admin.publicKey, type: 'Admin' },
        { key: testAccounts.client.publicKey, type: 'Client' },
        { key: testAccounts.freelancer.publicKey, type: 'Freelancer' }
    ];

    let successCount = 0;

    // Fund accounts
    for (const account of accounts) {
        const success = await fundAccount(account.key, account.type);
        if (success) successCount++;

        // Wait a bit between requests
        await new Promise(resolve => setTimeout(resolve, 2000));
    }

    console.log(`\n📊 Funding Results: ${successCount}/${accounts.length} accounts funded\n`);

    // Check balances
    if (successCount > 0) {
        console.log('💰 Checking account balances...\n');

        for (const account of accounts) {
            await checkBalance(account.key, account.type);
            console.log('');
        }
    }

    if (successCount === accounts.length) {
        console.log('🎉 All accounts funded successfully!');
        console.log('\n✅ Your TrustPay setup is complete!');
        console.log('\n🚀 Next steps:');
        console.log('1. Start server: npm run dev');
        console.log('2. Test backend: node test-core-functionality.js');
        console.log('3. Build mobile app!');
    } else {
        console.log('⚠️ Some accounts failed to fund. You can:');
        console.log('1. Try running this script again');
        console.log('2. Fund manually at: https://laboratory.stellar.org/#account-creator?network=test');
        console.log('\nAccount addresses:');
        accounts.forEach(account => {
            console.log(`   ${account.type}: ${account.key}`);
        });
    }
}

// Run the funding process
fundAllAccounts().catch(console.error);
