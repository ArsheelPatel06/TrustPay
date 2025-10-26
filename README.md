# TrustPay - Decentralized Freelancing Escrow System

TrustPay is a decentralized escrow system built on the Stellar blockchain that solves trust issues in freelancing by providing secure, transparent, and automated payment handling.

## 🌟 Features

### Core Functionality

- **Secure Escrow Creation**: Clients can create escrows with funds locked in multi-signature Stellar accounts
- **Work Submission**: Freelancers can submit work via IPFS for decentralized storage
- **Automated Payment Release**: Smart contract logic handles payment release upon approval
- **Dispute Resolution**: Built-in dispute system with admin resolution capabilities
- **Multi-Asset Support**: Support for USDC, XLM, and other Stellar assets

### Technical Features

- **Stellar Integration**: Full integration with Stellar blockchain and Horizon API
- **IPFS Storage**: Decentralized file storage for work deliverables
- **Real-time Notifications**: Socket.IO powered real-time updates
- **Email Notifications**: Automated email alerts for escrow events
- **Rate Limiting**: Protection against abuse and spam
- **Comprehensive API**: RESTful API with full documentation

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Stellar       │
│   (React/Vue)   │◄──►│   (Node.js)     │◄──►│   Network       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │   MongoDB       │    │   IPFS          │
                       │   (Database)    │    │   (File Storage)│
                       └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB
- Stellar account (testnet for development)
- IPFS node or Infura IPFS project

### Installation

1. **Clone and install dependencies**

```bash
git clone <repository-url>
cd trustpay-backend
npm install
```

2. **Environment Setup**

```bash
cp env.example .env
# Edit .env with your configuration
```

3. **Required Environment Variables**

```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/trustpay

# Stellar
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org

# JWT
JWT_SECRET=your-super-secret-jwt-key

# IPFS (Infura)
IPFS_PROJECT_ID=your-infura-project-id
IPFS_PROJECT_SECRET=your-infura-project-secret

# Email (Gmail)
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Admin
ADMIN_WALLET_SECRET=your-admin-stellar-secret
DISPUTE_RESOLVER_ADDRESS=your-dispute-resolver-address
```

4. **Start the server**

```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## 📚 API Documentation

### Authentication

#### Get Challenge Message

```http
GET /api/auth/challenge?stellarAddress=GXXX...
```

#### Authenticate Wallet

```http
POST /api/auth/wallet
Content-Type: application/json

{
  "stellarAddress": "GXXX...",
  "signature": "signature_string",
  "message": "challenge_message"
}
```

### Escrow Operations

#### Create Escrow

```http
POST /api/escrow
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "freelancerAddress": "GXXX...",
  "amount": "100.00",
  "currency": "USDC",
  "title": "Website Development",
  "description": "Build a responsive website",
  "deadline": "2024-12-31T23:59:59Z"
}
```

#### Submit Work

```http
POST /api/escrow/{escrowId}/submit-work
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

workFile: <file>
description: "Completed website as requested"
```

#### Approve Work

```http
POST /api/escrow/{escrowId}/approve
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "rating": 5,
  "feedback": "Excellent work!"
}
```

#### Initiate Dispute

```http
POST /api/escrow/{escrowId}/dispute
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "reason": "Work does not meet requirements",
  "evidence": ["https://ipfs.io/ipfs/QmXXX..."]
}
```

### Admin Operations

#### Get Active Disputes

```http
GET /api/admin/disputes
Authorization: Bearer <admin_jwt_token>
```

#### Resolve Dispute

```http
POST /api/admin/disputes/resolve
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json

{
  "disputeId": "dispute_id",
  "resolution": "favor_freelancer",
  "notes": "Work meets requirements"
}
```

## 🔧 Configuration

### Stellar Network Setup

For **Testnet** (Development):

```env
STELLAR_NETWORK=testnet
STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
```

For **Mainnet** (Production):

```env
STELLAR_NETWORK=mainnet
STELLAR_HORIZON_URL=https://horizon.stellar.org
```

### IPFS Configuration

Using **Infura IPFS**:

```env
IPFS_HOST=ipfs.infura.io
IPFS_PORT=5001
IPFS_PROTOCOL=https
IPFS_PROJECT_ID=your_project_id
IPFS_PROJECT_SECRET=your_project_secret
```

Using **Local IPFS Node**:

```env
IPFS_HOST=localhost
IPFS_PORT=5001
IPFS_PROTOCOL=http
```

## 🔐 Security Features

- **JWT Authentication**: Secure API access with JSON Web Tokens
- **Rate Limiting**: Protection against API abuse
- **Input Validation**: Comprehensive request validation using Joi
- **CORS Protection**: Configurable cross-origin resource sharing
- **Helmet Security**: Security headers and protection middleware
- **Multi-signature Escrows**: Stellar multi-sig accounts for secure fund holding

## 🏃‍♂️ Development

### Available Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm start           # Start production server
npm test            # Run tests
npm run lint        # Run ESLint
npm run lint:fix    # Fix ESLint errors
```

### Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── middleware/      # Express middleware
├── models/          # Database models
├── routes/          # API routes
├── services/        # Business logic services
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── server.ts        # Main server file
```

## 🧪 Testing

### Running Tests

```bash
npm test                    # Run all tests
npm run test:watch         # Run tests in watch mode
```

### Test Coverage

- Unit tests for services and utilities
- Integration tests for API endpoints
- Mock Stellar network interactions for testing

## 🚀 Deployment

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Setup

1. Set up MongoDB database
2. Configure Stellar network access
3. Set up IPFS storage
4. Configure email service
5. Set environment variables
6. Deploy and monitor

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

- Create an issue on GitHub
- Check the documentation
- Review the API examples

## 🔮 Roadmap

- [ ] Multi-milestone escrows
- [ ] DAO governance for disputes
- [ ] Cross-chain support
- [ ] Mobile app integration
- [ ] Advanced analytics dashboard
- [ ] Reputation system enhancements
