# 🏟️ BookMyTurf Backend API

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens" alt="JWT" />
</p>

<p align="center">
  <strong>A comprehensive backend API for turf booking platform with advanced authentication, user management, and secure token handling.</strong>
</p>

---

## 📋 Table of Contents

- [🚀 Quick Start](#-quick-start)
- [🏗️ Project Structure](#️-project-structure)
- [🔐 Authentication System](#-authentication-system)
- [👥 User Management](#-user-management)
- [🏟️ Venue and Slot Management](#️-venue-and-slot-management)
- [🌍 Environment Configuration](#-environment-configuration)
- [📚 API Documentation](#-api-documentation)
- [🧪 Testing](#-testing)
- [🚀 Deployment](#-deployment)
- [🤝 Contributing](#-contributing)

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local installation or MongoDB Atlas)
- **npm** or **yarn**

### Installation

1. **Clone and navigate to the project:**
   ```bash
   git clone <repository-url>
   cd BookMyTurf/backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment setup:**
   ```bash
   cp .env.example .env
   # Edit .env file with your configuration
   ```

4. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

5. **Run the application:**
   ```bash
   # Development mode with hot reload
   npm run dev

   # Or standard development mode
   npm run start:dev
   
   # Production build
   npm run build
   npm run start:prod
   ```

6. **Seed the database** (optional):
   ```bash
   npm run db:seed
   ```

### Quick Links
- **API Documentation:** [http://localhost:3000/api/docs](http://localhost:3000/api/docs)
- **Health Check:** [http://localhost:3000/health](http://localhost:3000/health)

---

## 🏗️ Project Structure

```
src/
├── auth/                 # Authentication module
│   ├── guards/          # JWT and role-based guards
│   ├── strategies/      # Passport strategies
│   └── decorators/      # Custom decorators
├── modules/
│   ├── user/           # User management (players & managers)
│   │   ├── schemas/    # Mongoose schemas
│   │   ├── dto/        # Data transfer objects
│   │   └── services/   # Business logic
│   └── turf/           # Venue and slot management
│       ├── controllers/
│       ├── services/
│       ├── schemas/
│       └── dto/
├── app.module.ts        # Root application module
└── main.ts             # Application entry point

scripts/                 # Utility scripts
├── seed.ts             # Database seeding
test/                   # Test configuration
└── jest-e2e.json      # E2E test setup
```

---

## 🔐 Authentication System

The application uses JWT-based authentication with role-based access control:

### User Roles
- **Player**: Regular users who book turf slots
- **Manager**: Turf owners who manage venues and slots
- **Admin**: System administrators (future implementation)

### Key Features
- **JWT Token Authentication** with refresh tokens
- **Role-based Guards** for endpoint protection
- **Mobile OTP Verification** for enhanced security
- **Password encryption** using bcrypt

### Example Usage
```typescript
// Protected route with role guard
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('manager')
@Post('venues')
async createVenue(@Body() createVenueDto: CreateVenueDto) {
  // Only managers can create venues
}
```

---

## 👥 User Management

### Player Features
- User registration and profile management
- Mobile verification via OTP
- Booking history and statistics
- Search and discovery features

### Manager Features
- Business profile management
- Venue and slot management
- Booking analytics and earnings
- Document verification system

---

## 🏟️ Venue and Slot Management

### Venue Management
- **CRUD operations** for venues
- **Geolocation support** for nearby venue discovery
- **Rating and review system**
- **Status management** (active/inactive)

### Slot Management
- **Dynamic slot creation** and scheduling
- **Availability checking** and conflict resolution
- **Booking management** with payment integration
- **Bulk operations** for efficient management

---

## 🌍 Environment Configuration

Key environment variables in `.env`:

```env
# Application
NODE_ENV=development
PORT=3000

# Database
MONGODB_URI=mongodb://localhost:27017/bookmyturf

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGIN=http://localhost:3000
```

See `.env.example` for complete configuration options.

---

## 📚 API Documentation

### Interactive Documentation
Access the Swagger UI at: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

### Key Endpoints

#### Authentication
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh token
- `POST /auth/logout` - User logout

#### Players
- `POST /players/register` - Player registration
- `POST /players/auth/send-otp` - Send OTP
- `POST /players/auth/verify-otp` - Verify OTP

#### Venues
- `GET /venues` - List all venues
- `POST /venues` - Create venue (Manager only)
- `GET /venues/nearby` - Find nearby venues

#### Slots
- `GET /slots/availability/:venueId` - Check availability
- `POST /slots/:id/book` - Book a slot
- `POST /slots/:id/cancel` - Cancel booking

---

## 🧪 Testing

### Available Test Commands
```bash
# Unit tests
npm run test

# Test with watch mode
npm run test:watch

# Test coverage
npm run test:cov

# E2E tests
npm run test:e2e

# Debug tests
npm run test:debug
```

### Test Structure
- **Unit tests**: Located alongside source files (`*.spec.ts`)
- **E2E tests**: Located in `/test` directory
- **Coverage reports**: Generated in `/coverage` directory

---

## 🛠️ Development Tools

### Code Quality
```bash
# Linting
npm run lint              # Check and fix issues
npm run lint:check        # Check only

# Formatting
npm run format            # Format code with Prettier
```

### Build and Clean
```bash
# Build application
npm run build

# Clean build directory
npm run prebuild          # Removes dist folder
```

### Database Operations
```bash
# Seed database with sample data
npm run db:seed
```

---

## 🚀 Deployment

### Production Build
```bash
npm run build
npm run start:prod
```

### Environment Considerations
- Set `NODE_ENV=production`
- Use strong JWT secrets
- Configure proper MongoDB connection string
- Set up proper CORS origins
- Enable logging and monitoring

### Docker Support
```dockerfile
# Example Dockerfile structure
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

---

## 🤝 Contributing

### Development Workflow
1. **Fork** the repository
2. **Create** a feature branch
3. **Make** your changes
4. **Test** thoroughly
5. **Submit** a pull request

### Code Standards
- Follow **ESLint** configuration
- Use **Prettier** for formatting
- Write **comprehensive tests**
- Document **API changes**
- Follow **conventional commits**

### Commit Convention
```
feat: add user profile management
fix: resolve JWT token expiration issue
docs: update API documentation
test: add venue controller tests
```

---

## 📞 Support

For questions and support:
- **Documentation**: Check the inline code documentation
- **Issues**: Create an issue on the repository
- **API Documentation**: Visit `/api/docs` when running

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

<p align="center">
  <strong>Built with ❤️ using NestJS and TypeScript</strong>
</p>

3. **Set up environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Generate JWT secret:**
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

5. **Start development server:**
   ```bash
   npm run start:dev
   ```

6. **Access API documentation:**
   ```
   http://localhost:3001/api-docs
   ```

---

## 🏗️ Project Architecture

### Core Technologies
- **Framework**: NestJS with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT with refresh tokens
- **Validation**: class-validator & class-transformer
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest

### Project Structure
```
src/
├── auth/                    # Authentication module
│   ├── guards/             # JWT and Role-based guards
│   ├── strategies/         # Passport JWT strategy
│   └── decorators/         # Custom decorators
├── modules/
│   └── user/               # User management module
│       ├── schemas/        # Mongoose schemas
│       ├── dto/           # Data transfer objects
│       ├── controllers/   # Route handlers
│       └── services/      # Business logic
└── main.ts                # Application entry point
```

---

## 🔐 Authentication System

### Features
- **Dual Token System**: Access tokens (24h) + Refresh tokens (7d)
- **Token Blacklisting**: Instant token revocation on logout
- **Role-Based Access**: Player, Manager, Admin roles
- **Security**: bcrypt hashing, JWT with unique IDs
- **OTP Support**: Mobile verification with 6-digit OTP

### Authentication Flow

#### 1. **Login with Password**
```bash
POST /auth/login
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "password": "SecurePass123!"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "a1b2c3d4e5f6...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "mobileNumber": "+919876543210",
    "role": "player",
    "isVerified": true
  }
}
```

#### 2. **Refresh Token**
```bash
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "a1b2c3d4e5f6...",
  "userId": "507f1f77bcf86cd799439011"
}
```

#### 3. **Secure Logout**
```bash
POST /auth/logout
Authorization: Bearer <access_token>

{
  "userId": "507f1f77bcf86cd799439011"
}
```

### Security Features
- **Token Blacklisting**: Revoked tokens tracked per user
- **Automatic Rotation**: New refresh token on each refresh
- **Account Locking**: Protection against brute force attacks
- **Unique Sessions**: Prevent concurrent logins
- **Secure Storage**: Hashed refresh tokens in database

---

## 👥 User Management

### User Types

#### **Players** 🏃‍♂️
Users who book turf slots with comprehensive profile management.

**Core Features:**
- Mobile/Email registration
- OTP verification
- Google OAuth integration
- Profile management
- Password security

#### **Managers** 🏢
Venue owners who publish and manage turf bookings.

**Additional Features:**
- PAN verification
- Bank account management
- Document verification
- Rating system
- Business profile

### Player Schema
```typescript
{
  // Identity
  firstName: string (required, 2-50 chars)
  lastName: string (required, 2-50 chars)
  mobileNumber: string (required, unique, Indian format)
  email?: string (optional)
  
  // Authentication
  password?: string (optional for OTP/Google)
  authProvider: 'otp' | 'google'
  googleId?: string
  
  // Profile
  gender: 'male' | 'female' | 'other'
  dateOfBirth: Date
  profilePicture?: string
  
  // Verification & Security
  isMobileVerified: boolean
  isEmailVerified: boolean
  isVerified: boolean
  role: 'player' | 'manager' | 'admin'
  
  // Session Management
  lastLogin?: Date
  failedLoginAttempts: number
  accountLockedUntil?: Date
  uniqueKey?: string
  
  // Token Management
  refreshToken?: string (hashed)
  refreshTokenExpiry?: Date
  blacklistedTokens: string[]
}
```

### Manager Schema (extends Player)
```typescript
{
  // Business Information
  panNumber: string (required, unique, validated)
  businessName: string
  businessType: string
  businessAddress: object
  
  // Verification
  isPanVerified: boolean
  verificationStatus: 'pending' | 'verified' | 'rejected'
  isApproved: boolean
  
  // Financial
  bankAccountDetails: {
    accountNumber: string
    ifscCode: string
    bankName: string
    accountHolderName: string
    accountType: 'savings' | 'current'
  }
  
  // Performance
  averageRating: number
  totalRatings: number
  totalBookings: number
  totalTurfs: number
  
  // Venue Management
  venues: Types.ObjectId[] (references to Venue)
  totalVenues: number
  totalSlotsCreated: number
  activeSlots: number
  totalRevenue: number
  monthlyRevenue: number
  
  // Subscription
  subscriptionPlan: 'basic' | 'premium' | 'enterprise'
  subscriptionExpiresAt: Date
  
  // Documents
  documents: Array<{
    type: string
    url: string
    status: string
    uploadedAt: Date
  }>
}
```

### Venue Schema
```typescript
{
  // Basic Information
  name: string (required, 2-100 chars)
  description: string (required, 10-500 chars)
  sportType: 'football' | 'cricket' | 'badminton' | 'tennis' | 'basketball' | 'volleyball' | 'hockey' | 'multi-sport'
  gameFormats: string[] (required, min 1)
  
  // Location
  address: {
    street: string
    area: string
    city: string
    state: string
    pincode: string (6 digits)
    landmark?: string
  }
  coordinates: {
    latitude: number (-90 to 90)
    longitude: number (-180 to 180)
  }
  
  // Contact
  contactDetails: {
    phone: string (Indian mobile format)
    alternatePhone?: string
    email?: string
    whatsapp?: string
  }
  
  // Rules & Guidelines
  rules: {
    smokingAllowed: boolean
    alcoholAllowed: boolean
    petsAllowed: boolean
    dressCodes: string[]
    ageRestrictions?: {
      minAge?: number
      maxAge?: number
    }
    equipmentProvided: string[]
    customRules: string[]
  }
  
  // Policies
  policies: {
    cancellationPolicy: {
      freeUntilHours: number
      partialRefundUntilHours: number
      refundPercentage: { free: number, partial: number }
    }
    reschedulePolicy: {
      allowedTimes: number
      freeUntilHours: number
    }
    paymentPolicy: {
      advanceRequired: boolean
      advancePercentage: number
      acceptedMethods: string[]
    }
    groupSizePolicy: {
      minPlayers: number
      maxPlayers: number
      additionalChargePerExtraPlayer?: number
    }
  }
  
  // Amenities
  amenities: {
    parkingAvailable: boolean
    parkingCapacity?: number
    changeRooms: boolean
    washrooms: boolean
    waterFacility: boolean
    firstAid: boolean
    cafeteria: boolean
    lockers: boolean
    shower: boolean
    lighting: boolean
    cctv: boolean
    security: boolean
  }
  
  // Management
  managers: Types.ObjectId[] (required, min 1)
  status: 'active' | 'inactive' | 'under-maintenance' | 'permanently-closed'
  isVerified: boolean
  verifiedAt?: Date
  verifiedBy?: Types.ObjectId
  
  // Performance
  averageRating: number (0-5)
  totalRatings: number
  totalBookings: number
  images: string[]
}
```

### Slot Schema
```typescript
{
  // Basic Information
  venue: Types.ObjectId (required, ref: Venue)
  date: Date (required, today or future)
  timeSlot: {
    startTime: string (HH:MM format)
    endTime: string (HH:MM format)
  }
  duration: number (30-480 minutes)
  
  // Status & Availability
  status: 'available' | 'booked' | 'blocked' | 'cancelled' | 'completed'
  isActive: boolean
  
  // Pricing
  pricing: {
    basePrice: number (min 0)
    currency: 'INR' | 'USD' | 'EUR'
    discountPercentage?: number (0-100)
    discountedPrice?: number
    peakHourMultiplier?: number (1-3)
    weekendMultiplier?: number (1-2)
  }
  
  // Sport Details
  sportType: 'football' | 'cricket' | 'badminton' | 'tennis' | 'basketball' | 'volleyball' | 'hockey' | 'multi-sport'
  gameFormat: string
  maxPlayers: number (2-50)
  minPlayers: number (2-max)
  currentPlayers: number (default 0)
  
  // Booking Details (when booked)
  bookingDetails?: {
    playerId?: Types.ObjectId
    playerName?: string
    playerPhone?: string
    bookingId?: string (unique)
    bookedAt?: Date
    advancePaid?: number
    totalAmount?: number
    paymentMethod?: 'card' | 'upi' | 'cash' | 'wallet' | 'netbanking'
    paymentStatus?: 'pending' | 'paid' | 'partially-paid' | 'refunded'
    specialRequests?: string
  }
  
  // Management
  createdBy: Types.ObjectId (required, ref: Manager)
  lastModified?: Date
  lastModifiedBy?: Types.ObjectId
  
  // Recurring Options
  isRecurring: boolean
  recurringDays?: string[]
  recurringEndDate?: Date
  
  // Booking Rules
  advanceBookingRequired: boolean
  minAdvanceHours: number (0-168)
  maxAdvanceHours: number (1-8760)
  
  // Additional
  notes?: string
}
```

---

## 🌍 Environment Configuration

### Quick Setup
```bash
# Copy environment template
cp .env.example .env

# Generate secure JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Edit configuration
nano .env
```

### Essential Variables
```env
# Server Configuration
NODE_ENV=development
PORT=3001

# Database
MONGODB_URI=mongodb://localhost:27017/bookmyturf

# JWT Security
JWT_SECRET=your_secure_jwt_secret_key_here
JWT_EXPIRES_IN=24h
JWT_REFRESH_EXPIRES_IN=7d

# Security
BCRYPT_SALT_ROUNDS=12
MAX_LOGIN_ATTEMPTS=5
```

### Production Configuration
```env
# Production Security
NODE_ENV=production
HELMET_ENABLED=true
SECURE_COOKIES=true
TRUST_PROXY=true

# MongoDB Atlas
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/bookmyturf

# CORS
CORS_ORIGIN=https://yourdomain.com
CORS_CREDENTIALS=true
```

### External Services
```env
# SMS/OTP (Twilio)
SMS_PROVIDER=twilio
SMS_API_KEY=your_twilio_sid
SMS_API_SECRET=your_twilio_token
SMS_FROM_NUMBER=+1234567890

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Google OAuth
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# Payment (Razorpay/Stripe)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=your_secret
```

### Configuration Categories

#### 🔧 **Server Configuration**
Core application settings including port, environment mode, and cluster configuration.

#### 🛡️ **Security Configuration**  
Authentication secrets, encryption settings, session management, and security middleware configuration.

#### 🗄️ **Database Configuration**
MongoDB connection strings, replica set configuration, connection pooling, and database-specific settings.

#### 🔐 **Authentication Services**
JWT configuration, OAuth providers (Google, Facebook), token expiration settings, and refresh token configuration.

#### 📱 **Communication Services**
SMS providers (Twilio, AWS SNS), email services (SMTP, SendGrid), and notification service configurations.

#### 💳 **Payment & External APIs**
Payment gateway configurations (Razorpay, Stripe), geocoding services, file upload services, and third-party API keys.

#### 🚀 **Performance & Monitoring**
Redis caching, rate limiting, logging levels, monitoring tools, and performance optimization settings.

#### 🌐 **Deployment Configuration**
CORS settings, proxy configuration, SSL certificates, CDN settings, and production-specific optimizations.

### Environment Best Practices

1. **Never commit sensitive values** - Use `.env.example` with placeholder values
2. **Use strong secrets** - Generate cryptographically secure random strings
3. **Validate configuration** - Implement config validation in your application
4. **Use environment-specific configs** - Separate dev, staging, and production configs
5. **Rotate secrets regularly** - Update JWT secrets and API keys periodically
6. **Monitor configuration** - Log configuration changes and access patterns

### Production Checklist

- [ ] All sensitive data in environment variables
- [ ] Strong JWT secrets generated
- [ ] Database connection secured with authentication
- [ ] CORS properly configured for your domain
- [ ] Rate limiting enabled
- [ ] Logging configured for production
- [ ] Health check endpoints implemented
- [ ] Monitoring and alerting set up
- [ ] SSL/TLS certificates configured
- [ ] Backup strategies implemented

---

## 📚 API Documentation

### API Endpoints Overview

| Category | Endpoint Count | Description |
|----------|---------------|-------------|
| **Authentication** | 4 | Login, refresh, logout, verify |
| **Players** | 14 | Registration, profile, OTP, search |
| **Managers** | 20 | Registration, verification, business |
| **Venues** | 12 | Create, update, search, manage |
| **Slots** | 15 | Create, book, manage, availability |
| **Total** | **65+** | Complete booking platform |

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/login` | Login with mobile + password | ❌ |
| POST | `/auth/refresh` | Refresh access token | ❌ |
| POST | `/auth/logout` | Logout and revoke tokens | ✅ |
| POST | `/auth/verify` | Verify token validity | ❌ |

### Venue Management Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/venues` | Create new venue | ✅ Manager |
| GET | `/venues` | List all venues with filters | ❌ |
| GET | `/venues/:id` | Get venue details | ❌ |
| PATCH | `/venues/:id` | Update venue details | ✅ Manager |
| DELETE | `/venues/:id` | Delete venue | ✅ Manager |
| GET | `/venues/search` | Search venues by location | ❌ |
| POST | `/venues/:id/rate` | Rate a venue | ✅ Player |
| GET | `/venues/manager/:managerId` | Get manager's venues | ✅ Manager |
| PATCH | `/venues/:id/status` | Update venue status | ✅ Manager |
| GET | `/venues/:id/stats` | Get venue statistics | ✅ Manager |
| POST | `/venues/:id/verify` | Verify venue (Admin) | ✅ Admin |
| GET | `/venues/nearby` | Find nearby venues | ❌ |

### Slot Management Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/slots` | Create new slot | ✅ Manager |
| POST | `/slots/bulk` | Create multiple slots | ✅ Manager |
| GET | `/slots` | List slots with filters | ❌ |
| GET | `/slots/:id` | Get slot details | ❌ |
| PATCH | `/slots/:id` | Update slot details | ✅ Manager |
| DELETE | `/slots/:id` | Delete slot | ✅ Manager |
| POST | `/slots/:id/book` | Book a slot | ✅ Player |
| POST | `/slots/:id/cancel` | Cancel booking | ✅ Player |
| GET | `/slots/venue/:venueId` | Get venue slots | ❌ |
| GET | `/slots/manager/:managerId` | Get manager's slots | ✅ Manager |
| GET | `/slots/player/:playerId` | Get player's bookings | ✅ Player |
| PATCH | `/slots/:id/status` | Update slot status | ✅ Manager |
| GET | `/slots/availability` | Check slot availability | ❌ |
| GET | `/slots/stats` | Get booking statistics | ✅ Manager |
| POST | `/slots/:id/payment` | Update payment status | ✅ Manager |

### Player Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/players/register` | Register new player | ❌ |
| POST | `/players/auth/send-otp` | Send OTP to mobile | ❌ |
| POST | `/players/auth/verify-otp` | Verify OTP and login | ❌ |
| POST | `/players/auth/login` | Login with password | ❌ |
| GET | `/players/profile/:id` | Get player profile | ✅ |
| PATCH | `/players/profile/:id` | Update player profile | ✅ |
| POST | `/players/change-password/:id` | Change password | ✅ |
| GET | `/players/search` | Search players (Admin) | ✅ Admin |
| GET | `/players/stats` | Player statistics (Admin) | ✅ Admin |

### Manager Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/managers/register` | Register new manager | ❌ |
| GET | `/managers/profile/:id` | Get manager profile | ✅ |
| PATCH | `/managers/profile/:id` | Update manager profile | ✅ |
| PATCH | `/managers/bank-details/:id` | Update bank details | ✅ |
| POST | `/managers/upload-document/:id` | Upload verification docs | ✅ |
| POST | `/managers/verify` | Submit for verification | ✅ Admin |
| POST | `/managers/rate/:id` | Rate manager | ✅ |
| GET | `/managers/list` | List all managers | ❌ |
| GET | `/managers/top-rated` | Top rated managers | ❌ |

### Request/Response Examples

#### Register Player
```bash
POST /players/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "mobileNumber": "+919876543210",
  "gender": "male",
  "dateOfBirth": "1990-01-01",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### Send OTP
```bash
POST /players/auth/send-otp
Content-Type: application/json

{
  "mobileNumber": "+919876543210"
}
```

#### Verify OTP & Login
```bash
POST /players/auth/verify-otp
Content-Type: application/json

{
  "mobileNumber": "+919876543210",
  "otp": "123456"
}
```

#### Create Venue
```bash
POST /venues
Authorization: Bearer <manager_access_token>
Content-Type: application/json

{
  "name": "Elite Sports Arena",
  "description": "Premium football facility",
  "address": {
    "street": "123 Sports Complex Road",
    "area": "Sector 45",
    "city": "Gurgaon",
    "state": "Haryana",
    "pincode": "122003"
  },
  "coordinates": {
    "latitude": 28.4595,
    "longitude": 77.0266
  },
  "contactDetails": {
    "phone": "+919876543210",
    "email": "contact@elitearena.com"
  },
  "sportType": "football",
  "gameFormats": ["5v5", "7v7", "11v11"]
}
```

#### Create Slot
```bash
POST /slots
Authorization: Bearer <manager_access_token>
Content-Type: application/json

{
  "venue": "507f1f77bcf86cd799439011",
  "date": "2024-09-25",
  "timeSlot": {
    "startTime": "18:00",
    "endTime": "19:00"
  },
  "pricing": {
    "basePrice": 1200,
    "currency": "INR"
  },
  "sportType": "football",
  "gameFormat": "11v11",
  "maxPlayers": 22,
  "minPlayers": 10
}
```

#### Book Slot
```bash
POST /slots/507f1f77bcf86cd799439015/book
Authorization: Bearer <player_access_token>
Content-Type: application/json

{
  "playerId": "507f1f77bcf86cd799439012",
  "playerName": "John Doe",
  "playerPhone": "+919876543210",
  "advancePaid": 600,
  "paymentMethod": "upi"
}
```

#### Search Venues
```bash
GET /venues/search?city=Gurgaon&sportType=football&latitude=28.4595&longitude=77.0266&radius=10
```

#### Get Available Slots
```bash
GET /slots?venue=507f1f77bcf86cd799439011&date=2024-09-25&status=available
```

### Error Responses
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}

{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}

{
  "statusCode": 403,
  "message": "Access denied",
  "error": "Forbidden"
}
```

---

## 🧪 Testing

### Running Tests
```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

### Test Structure
```
test/
├── unit/
│   ├── auth.service.spec.ts
│   ├── player.service.spec.ts
│   └── manager.service.spec.ts
└── e2e/
    ├── auth.e2e-spec.ts
    ├── player.e2e-spec.ts
    └── manager.e2e-spec.ts
```

### Test Environment
```env
NODE_ENV=test
TEST_MONGODB_URI=mongodb://localhost:27017/bookmyturf_test
MOCK_SMS=true
MOCK_EMAIL=true
```

---

## 🚀 Deployment

### Development
```bash
npm run start:dev
```

### Production Build
```bash
npm run build
npm run start:prod
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["npm", "run", "start:prod"]
```

### Environment Setup
1. **Database**: MongoDB Atlas for production
2. **Environment**: Configure production .env
3. **Security**: Enable HTTPS, CORS, Helmet
4. **Monitoring**: Set up logging and error tracking

---

## 📊 API Statistics

- **Total Endpoints**: 65+
- **Venue Management**: 12 endpoints
- **Slot Management**: 15 endpoints  
- **Authentication**: JWT + Refresh tokens
- **Security**: Role-based access control
- **Validation**: Comprehensive input validation
- **Documentation**: Complete Swagger documentation
- **Testing**: Unit and E2E test coverage

---

## 🔒 Security Features

### Authentication
- ✅ JWT with refresh token rotation
- ✅ Token blacklisting for instant revocation
- ✅ Account lockout protection
- ✅ Password hashing with bcrypt
- ✅ OTP verification for mobile

### Authorization
- ✅ Role-based access control (Player/Manager/Admin)
- ✅ Resource-level permissions
- ✅ Protected route guards

### Data Protection
- ✅ Input validation and sanitization
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ Rate limiting
- ✅ CORS configuration

---

## 🏟️ Venue and Slot Management APIs

### Overview
Complete implementation of venue and slot management APIs for the BookMyTurf platform, providing a comprehensive turf booking system with role-based access control.

### 🏗️ Turf Module Architecture

#### Module Structure
```
src/modules/turf/
├── turf.module.ts          # Main module orchestrator
├── venue.module.ts         # Venue-specific module
├── slot.module.ts          # Slot-specific module
├── controllers/
│   ├── venue.controller.ts # Venue REST endpoints
│   └── slot.controller.ts  # Slot REST endpoints
├── services/
│   ├── venue.service.ts    # Venue business logic
│   └── slot.service.ts     # Slot business logic
├── schemas/
│   ├── venue.schema.ts     # Venue data model
│   └── slot.schema.ts      # Slot data model
└── dto/
    ├── venue.dto.ts        # Venue validation DTOs
    └── slot.dto.ts         # Slot validation DTOs
```

### 🎯 Features Implemented

#### Venue Management
- **CRUD Operations**: Create, read, update, delete venues
- **Role-Based Access**: Manager-only creation/editing, public viewing
- **Geospatial Search**: Find venues near specific coordinates
- **Rating System**: Player-submitted ratings and reviews
- **Verification System**: Admin-controlled venue verification
- **Status Management**: Active/inactive venue states
- **Statistics**: Comprehensive venue analytics for managers

#### Slot Management
- **Flexible Slot Creation**: Single or bulk slot creation
- **Time Management**: Comprehensive time slot validation
- **Booking System**: Player booking with payment tracking
- **Availability Checking**: Real-time slot availability
- **Pricing Engine**: Dynamic pricing with peak hour multipliers
- **Cancellation System**: Booking cancellation with policies
- **Payment Tracking**: Multiple payment statuses and methods
- **Statistics**: Detailed booking analytics

### 🔐 Security & Authorization

#### Role-Based Access Control
- **Manager Permissions**: Venue/slot creation, booking management
- **Player Permissions**: Venue rating, slot booking
- **Admin Permissions**: Venue verification
- **Authentication**: JWT-based with refresh token support

#### Data Validation
- **Comprehensive DTOs**: Full validation for all inputs
- **Business Logic Validation**: Time conflicts, booking rules
- **Schema Validation**: Mongoose schema-level constraints

### 📊 API Endpoints Summary

#### Venue Endpoints
- `POST /venues` - Create venue (Manager)
- `GET /venues` - List venues with filtering
- `GET /venues/nearby` - Geospatial venue search
- `GET /venues/my-venues` - Manager's venues
- `GET /venues/:id` - Get venue details
- `GET /venues/:id/stats` - Venue statistics (Manager)
- `PATCH /venues/:id` - Update venue (Manager)
- `PATCH /venues/:id/status` - Update venue status (Manager)
- `POST /venues/:id/rate` - Rate venue (Player)
- `PATCH /venues/:id/verify` - Verify venue (Admin)
- `DELETE /venues/:id` - Delete venue (Manager)

#### Slot Endpoints
- `POST /slots` - Create slot (Manager)
- `POST /slots/bulk` - Bulk create slots (Manager)
- `GET /slots` - List slots with filtering
- `GET /slots/availability/:venueId` - Check availability
- `GET /slots/venue/:venueId` - Venue-specific slots
- `GET /slots/my-slots` - Manager's slots
- `GET /slots/my-bookings` - Player's bookings
- `GET /slots/stats` - Booking statistics (Manager)
- `GET /slots/:id` - Get slot details
- `PATCH /slots/:id` - Update slot (Manager)
- `POST /slots/:id/book` - Book slot (Player)
- `POST /slots/:id/cancel` - Cancel booking
- `PATCH /slots/:id/payment` - Update payment (Manager)
- `DELETE /slots/:id` - Delete slot (Manager)

### 🔧 Technical Implementation Details

#### Database Relationships
- **Venue ↔ Manager**: Many-to-many relationship
- **Slot → Venue**: One-to-many relationship
- **Slot → Manager**: Many-to-one (creator)
- **Booking → Player**: Many-to-one relationship

#### Business Logic Features
- **Geospatial Queries**: MongoDB geospatial indexing for location-based search
- **Time Conflict Prevention**: Automatic slot overlap detection
- **Dynamic Pricing**: Peak hour and weekend multipliers
- **Booking Policies**: Advance booking requirements, cancellation windows
- **Rating Aggregation**: Automatic venue rating calculations
- **Subscription Management**: Manager venue limits based on subscription

#### Performance Optimizations
- **Pagination**: All list endpoints support pagination
- **Selective Population**: Efficient data loading
- **Indexing**: Strategic database indexes for common queries
- **Aggregation Pipelines**: Optimized statistics calculations

### 🎨 API Design Features

#### Comprehensive Filtering
- **Date Ranges**: Start/end date filtering
- **Price Ranges**: Min/max price filtering
- **Status Filtering**: Available/booked/cancelled status
- **Sport Type**: Filter by sport categories
- **Location**: City/state/proximity filtering

#### Sorting & Pagination
- **Multiple Sort Fields**: Date, price, rating, creation time
- **Flexible Pagination**: Configurable page sizes
- **Total Count**: Response includes total record counts

#### Error Handling
- **Descriptive Messages**: Clear error descriptions
- **HTTP Status Codes**: Proper status code usage
- **Validation Errors**: Detailed field-level validation

### 🚀 Production Ready Features

#### Scalability Considerations
- **Modular Architecture**: Easy to scale and maintain
- **Database Optimization**: Efficient queries and indexing
- **Caching Ready**: Structure supports Redis integration
- **Microservice Ready**: Modules can be extracted as separate services

#### Monitoring & Analytics
- **Comprehensive Logging**: Request/response logging capability
- **Business Metrics**: Built-in statistics and analytics
- **Performance Tracking**: Query optimization support
- **Audit Trail**: User action tracking capability

#### Integration Points
- **Payment Gateways**: Payment status tracking prepared
- **SMS/Email**: Booking confirmation integration points
- **Maps Services**: Geolocation integration capability
- **File Storage**: Venue image upload support planned
- **WebSocket Ready**: Real-time booking updates capability
- **Push Notifications**: Booking alerts integration points
- **Live Availability**: Real-time slot status updates

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Update documentation
- Use conventional commits
- Follow code style guidelines

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | NestJS |
| **Language** | TypeScript |
| **Database** | MongoDB + Mongoose |
| **Authentication** | JWT + Passport |
| **Validation** | class-validator |
| **Documentation** | Swagger/OpenAPI |
| **Testing** | Jest |
| **Security** | Helmet, CORS, bcrypt |

---

## 📞 Support

For support and questions:
- 📧 Email: support@bookmyturf.com
- 💬 Discord: [Join our community](https://discord.gg/bookmyturf)
- 📖 Documentation: [API Docs](http://localhost:3001/api-docs)

---

<p align="center">
  <strong>Built with ❤️ using NestJS</strong>
</p>