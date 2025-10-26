# TrustPay API Guide

## 🚀 Quick Start

### 1. Setup Environment

```bash
# Copy environment template
cp env.example .env

# Edit .env with your configuration
# Required: MONGODB_URI, JWT_SECRET, STELLAR_NETWORK
```

### 2. Start Development Server

```bash
npm run dev:setup
```

## 📋 API Endpoints

### Base URL

- Development: `http://localhost:3000/api`
- Production: `https://your-domain.com/api`

### Authentication Flow

#### 1. Get Challenge Message

```http
GET /auth/challenge?stellarAddress=GXXXXXXX...
```

**Response:**

```json
{
  "success": true,
  "data": {
    "message": "TrustPay Authentication\nAddress: GXXXXXXX...\nTimestamp: 1640995200000\nPlease sign this message to authenticate.",
    "timestamp": 1640995200000
  }
}
```

#### 2. Authenticate Wallet

```http
POST /auth/wallet
Content-Type: application/json

{
  "stellarAddress": "GXXXXXXX...",
  "signature": "signature_from_wallet",
  "message": "challenge_message_from_step_1"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "stellarAddress": "GXXXXXXX...",
      "reputation": 0,
      "totalEscrows": 0,
      "successfulEscrows": 0
    },
    "expiresIn": "7d"
  }
}
```

### Escrow Operations

#### Create Escrow

```http
POST /escrow
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "freelancerAddress": "GYYYYYYY...",
  "amount": "100.00",
  "currency": "USDC",
  "title": "Website Development Project",
  "description": "Build a responsive website with React",
  "deadline": "2024-12-31T23:59:59Z"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "escrow": {
      "id": "escrow_id",
      "clientAddress": "GXXXXXXX...",
      "freelancerAddress": "GYYYYYYY...",
      "amount": "100.00",
      "currency": "USDC",
      "title": "Website Development Project",
      "description": "Build a responsive website with React",
      "status": "created",
      "deadline": "2024-12-31T23:59:59Z",
      "platformFee": "2.50"
    },
    "escrowAccountId": "GZZZZZZ...",
    "fundingInstructions": {
      "accountId": "GZZZZZZ...",
      "amount": "102.50",
      "currency": "USDC",
      "memo": "TrustPay Escrow escrow_id"
    }
  }
}
```

#### Get User's Escrows

```http
GET /escrow/my?status=funded&limit=10&offset=0
Authorization: Bearer <jwt_token>
```

#### Submit Work

```http
POST /escrow/{escrowId}/submit-work
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

workFile: <file>
description: "Completed website as per requirements"
```

#### Approve Work

```http
POST /escrow/{escrowId}/approve
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "rating": 5,
  "feedback": "Excellent work, delivered on time!"
}
```

#### Initiate Dispute

```http
POST /escrow/{escrowId}/dispute
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "reason": "Work does not meet the specified requirements",
  "evidence": ["https://ipfs.io/ipfs/QmXXX..."]
}
```

### Admin Operations (Admin Only)

#### Get Active Disputes

```http
GET /admin/disputes
Authorization: Bearer <admin_jwt_token>
```

#### Resolve Dispute

```http
POST /admin/disputes/resolve
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json

{
  "disputeId": "dispute_id",
  "resolution": "favor_freelancer",
  "notes": "Work meets the requirements as specified"
}
```

## 🔧 Error Handling

All API responses follow this format:

**Success Response:**

```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

**Error Response:**

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message"
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Common Error Codes

- `MISSING_AUTH_TOKEN` - Authorization header missing
- `INVALID_TOKEN` - JWT token is invalid or expired
- `VALIDATION_ERROR` - Request validation failed
- `ESCROW_NOT_FOUND` - Escrow ID not found
- `UNAUTHORIZED_ACCESS` - User not authorized for this action
- `RATE_LIMIT_EXCEEDED` - Too many requests

## 🔐 Security

### Rate Limiting

- General endpoints: 100 requests per 15 minutes
- Sensitive operations: 10 requests per 15 minutes

### Authentication

- JWT tokens expire in 7 days
- Stellar wallet signature verification
- CORS protection enabled

### Input Validation

- All inputs validated using Joi schemas
- File upload restrictions (50MB max, specific types only)
- Stellar address format validation

## 📊 Real-time Updates

### WebSocket Events

Connect to Socket.IO at the same base URL:

```javascript
const socket = io("http://localhost:3000");

// Authenticate for notifications
socket.emit("authenticate", {
  stellarAddress: "GXXXXXXX...",
});

// Listen for notifications
socket.on("notification", (data) => {
  console.log("New notification:", data);
});

// Join escrow room for updates
socket.emit("join_escrow", {
  escrowId: "escrow_id",
});
```

### Notification Types

- `escrow_created` - New escrow created
- `escrow_funded` - Escrow has been funded
- `work_submitted` - Work submitted for review
- `payment_released` - Payment released to freelancer
- `dispute_initiated` - Dispute started
- `dispute_resolved` - Dispute resolved

## 🧪 Testing

### Health Check

```http
GET /health
```

### Testnet Account Funding (Development)

```http
POST /auth/fund-testnet
Authorization: Bearer <jwt_token>
```

## 📱 Integration Examples

### Frontend Integration (React)

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("trustpay_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Create escrow
const createEscrow = async (escrowData) => {
  const response = await api.post("/escrow", escrowData);
  return response.data;
};

// Submit work
const submitWork = async (escrowId, file, description) => {
  const formData = new FormData();
  formData.append("workFile", file);
  formData.append("description", description);

  const response = await api.post(`/escrow/${escrowId}/submit-work`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};
```

### Mobile Integration (React Native)

```javascript
import { DocumentPicker } from "react-native-document-picker";

const submitWork = async (escrowId, description) => {
  const file = await DocumentPicker.pick({
    type: [DocumentPicker.types.allFiles],
  });

  const formData = new FormData();
  formData.append("workFile", {
    uri: file[0].uri,
    type: file[0].type,
    name: file[0].name,
  });
  formData.append("description", description);

  const response = await fetch(`${API_URL}/escrow/${escrowId}/submit-work`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
    body: formData,
  });

  return response.json();
};
```

## 🔄 Workflow Examples

### Complete Escrow Flow

1. **Client creates escrow** → `POST /escrow`
2. **Client funds escrow** → Stellar transaction to escrow account
3. **Freelancer submits work** → `POST /escrow/{id}/submit-work`
4. **Client reviews and approves** → `POST /escrow/{id}/approve`
5. **Payment released** → Automatic Stellar transaction

### Dispute Flow

1. **Either party initiates dispute** → `POST /escrow/{id}/dispute`
2. **Admin reviews evidence** → `GET /admin/disputes/{id}`
3. **Admin resolves dispute** → `POST /admin/disputes/resolve`
4. **Funds distributed** → Automatic Stellar transaction

## 📞 Support

For API support:

- Check error codes and messages
- Verify authentication tokens
- Ensure proper request format
- Test on development environment first
