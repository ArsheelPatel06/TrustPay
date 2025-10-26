# 🔧 TrustPay Configuration Guide

## Step-by-Step Setup Instructions

### **Step 1: Create and Update .env File**

1. **Create the .env file** (if it doesn't exist):

```bash
cd "/Users/arsheelpatel/Desktop/TrustPay App"
cp env.example .env
```

2. **Open .env file in your text editor** and update these values:

```env
# ===== REQUIRED UPDATES =====

# Server Configuration
PORT=3000
NODE_ENV=development

# Stellar Network (KEEP AS TESTNET FOR DEVELOPMENT)
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org

# Database (UPDATE IF USING CLOUD DATABASE)
MONGODB_URI=mongodb://localhost:27017/trustpay
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/trustpay

# JWT Secret (CHANGE THIS!)
JWT_SECRET=your-super-secret-jwt-key-change-this-to-something-random-and-secure
JWT_EXPIRES_IN=7d

# Admin Configuration (UPDATE WITH YOUR ADMIN KEYS)
ADMIN_WALLET_SECRET=SBEKRPWPLZFJAOTU725ZEAG6JWIPGQT6HLAGC6GSVYAFVZZUHXTYYBTD
DISPUTE_RESOLVER_ADDRESS=GA3Y4RCSKHTH2H4OU2SEJPCE4PDUGDFSECOLSZYFAZSDNQ4H4UQA3D6U

# ===== OPTIONAL UPDATES =====

# IPFS Configuration (FOR FILE STORAGE)
IPFS_HOST=ipfs.infura.io
IPFS_PORT=5001
IPFS_PROTOCOL=https
# Get these from https://infura.io/
IPFS_PROJECT_ID=your-infura-project-id
IPFS_PROJECT_SECRET=your-infura-project-secret

# Email Configuration (FOR NOTIFICATIONS)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password

# Platform Settings
MIN_ESCROW_AMOUNT=1
MAX_ESCROW_AMOUNT=100000
PLATFORM_FEE_PERCENTAGE=2.5
```

---

### **Step 2: Your Generated Test Accounts**

**🔧 Admin Account (for dispute resolution):**

- **Public Key**: `GA3Y4RCSKHTH2H4OU2SEJPCE4PDUGDFSECOLSZYFAZSDNQ4H4UQA3D6U`
- **Secret Key**: `SBEKRPWPLZFJAOTU725ZEAG6JWIPGQT6HLAGC6GSVYAFVZZUHXTYYBTD`

**👤 Test Client Account:**

- **Public Key**: `GBEMXVSW2U73P5XA4YTULUOEXVCUTI2JFXKH63KNLVFOSM6WEAZRAGG6`
- **Secret Key**: `SAIDZEAXQDV3JNQCWNB4QM76BOSLBURBXL43O77OZ7BOQW3BJOGLMXAS`

**💼 Test Freelancer Account:**

- **Public Key**: `GCEJWPDLOZN4BDLQTAG4X4EC42FP5FVZJ2VG7JJFUO3JDV7IZA7IFHR7`
- **Secret Key**: `SBJGVCU26QTAR4777GWOE74FOMTLJFI7AZQHC3SXIDW43SKL3LAUMIIC`

---

### **Step 3: Fund Your Testnet Accounts**

**Option A: Using Stellar Laboratory (Recommended)**

1. Go to: https://laboratory.stellar.org/#account-creator?network=test
2. Paste each public key and click "Create Account"
3. This gives each account 10,000 XLM for testing

**Option B: Using TrustPay API (After server is running)**

```bash
# Start your server first
npm run dev

# Then fund accounts via API
curl -X POST http://localhost:3000/api/auth/fund-testnet \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

### **Step 4: Optional Services Setup**

#### **4.1 IPFS Setup (For File Storage)**

**Option A: Use Infura IPFS (Recommended)**

1. Go to: https://infura.io/
2. Create account and new project
3. Get Project ID and Secret
4. Update in .env:

```env
IPFS_PROJECT_ID=your-actual-project-id
IPFS_PROJECT_SECRET=your-actual-project-secret
```

**Option B: Use Public Gateway (Limited)**

```env
IPFS_HOST=ipfs.io
IPFS_PORT=443
IPFS_PROTOCOL=https
# Leave PROJECT_ID and SECRET empty
```

#### **4.2 Email Notifications Setup**

**For Gmail:**

1. Enable 2-Factor Authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Update in .env:

```env
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-character-app-password
```

#### **4.3 MongoDB Setup**

**Option A: Local MongoDB (Current)**

```env
MONGODB_URI=mongodb://localhost:27017/trustpay
```

**Option B: MongoDB Atlas (Cloud)**

1. Go to: https://www.mongodb.com/atlas
2. Create free cluster
3. Get connection string
4. Update in .env:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/trustpay?retryWrites=true&w=majority
```

---

### **Step 5: Security Updates**

#### **5.1 Generate Secure JWT Secret**

```bash
# Generate random 32-character secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and update JWT_SECRET in .env

#### **5.2 Production Settings (When Ready)**

```env
NODE_ENV=production
STELLAR_NETWORK=mainnet
STELLAR_HORIZON_URL=https://horizon.stellar.org
```

---

### **Step 6: Verify Configuration**

Run the test to make sure everything works:

```bash
cd "/Users/arsheelpatel/Desktop/TrustPay App"
node test-core-functionality.js
```

---

## 📱 **Mobile App Configuration**

When you create the Flutter app, you'll need these endpoints:

```dart
// lib/config/api_config.dart
class ApiConfig {
  static const String baseUrl = 'http://localhost:3000/api';
  static const String wsUrl = 'http://localhost:3000';

  // For production:
  // static const String baseUrl = 'https://your-domain.com/api';
}
```

---

## 🔐 **Security Checklist**

- [ ] Changed JWT_SECRET to random 32+ character string
- [ ] Updated ADMIN_WALLET_SECRET with your admin key
- [ ] Set up IPFS with proper credentials
- [ ] Configured email with app password (not main password)
- [ ] Using testnet for development
- [ ] MongoDB connection secured
- [ ] Environment variables not committed to git

---

## 🚀 **Quick Start Commands**

```bash
# 1. Update configuration
nano .env

# 2. Fund testnet accounts
# Visit: https://laboratory.stellar.org/#account-creator?network=test

# 3. Start server
npm run dev

# 4. Test everything
node test-core-functionality.js

# 5. Start building mobile app!
```

---

## 🆘 **Need Help?**

**Common Issues:**

- **MongoDB not connecting**: Run `brew services start mongodb-community`
- **Stellar accounts need funding**: Use Stellar Laboratory
- **IPFS not working**: Check Infura credentials or use public gateway
- **Email not sending**: Verify Gmail app password

**Test Individual Components:**

```bash
# Test MongoDB
node -e "require('mongoose').connect('mongodb://localhost:27017/trustpay').then(() => console.log('DB OK'))"

# Test Stellar
node -e "console.log(require('@stellar/stellar-sdk').Keypair.random().publicKey())"

# Test Server
curl http://localhost:3000/api/health
```
