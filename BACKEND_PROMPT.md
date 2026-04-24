# CCMS Backend - Comprehensive Development Prompt

## Project Overview
Build a robust backend for a Complaint/Consumer Management System (CCMS) that handles complaint lifecycle management, user authentication, role-based access control, and reporting.

---

## 1. Architecture & Tech Stack

### Recommended Stack
- **Framework**: Node.js with Express.js (or similar)
- **Database**: MongoDB with Mongoose ODM (or PostgreSQL with Sequelize)
- **Authentication**: JWT (JSON Web Tokens) with bcrypt password hashing
- **Validation**: Joi or Zod for request validation
- **Error Handling**: Custom error middleware with standardized responses
- **Logging**: Morgan or Winston for request/application logging
- **API Documentation**: OpenAPI/Swagger
- **Testing**: Jest or Mocha for unit & integration tests
- **Environment**: dotenv for configuration management

### Folder Structure
```
backend/
├── config/           # Configuration files (db, env variables)
├── models/           # Database schemas (User, Complaint, Comment)
├── controllers/      # Business logic handlers
├── routes/           # API endpoint definitions
├── middleware/       # Authentication, validation, error handling
├── services/         # Reusable business logic
├── utils/            # Helper functions, validators, formatters
├── validators/       # Request validation schemas
├── tests/            # Unit & integration tests
├── logs/             # Application logs
├── .env.example      # Example environment variables
├── server.js         # Application entry point
└── package.json      # Dependencies
```

---

## 2. Data Models & Database Schema

### User Model
```javascript
{
  _id: ObjectId,
  id: String (USR-1, USR-2, etc),
  name: String (required),
  email: String (required, unique, lowercase),
  password: String (hashed, required),
  role: Enum ["Consumer", "Admin", "Authority"] (required),
  location: String,
  phone: String,
  department: String (for Admin/Authority users),
  avatar: String (image URL),
  isActive: Boolean (default: true),
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date,
  passwordChangedAt: Date (for password reset tracking)
}
```

### Complaint Model
```javascript
{
  _id: ObjectId,
  id: String (CMP-1021, etc - auto-generated),
  title: String (required, min: 10, max: 200),
  description: String (required, min: 20, max: 1000),
  category: Enum ["Product", "Service", "Billing", "Other"] (required),
  priority: Enum ["Low", "Medium", "High"] (required),
  costRange: Enum ["Below ₹5,000", "₹5,000 - ₹10,000", "₹10,000 - ₹25,000", "₹25,000 - ₹50,000", "₹50,000 - ₹75,000"] (required),
  status: Enum ["Pending", "Assigned", "In Progress", "Resolved"] (required, default: "Pending"),
  
  // User References
  consumerId: ObjectId (reference to User, required),
  consumerName: String (denormalized for quick access),
  assignedToId: ObjectId (reference to User or Department),
  assignedToName: String (denormalized),
  
  // Escalation & Tracking
  escalated: Boolean (default: false),
  escalationDate: Date,
  escalationReason: String,
  
  // Timestamps
  date: Date (creation date, default: now),
  createdAt: Date,
  updatedAt: Date,
  resolvedAt: Date,
  dueDate: Date (calculated based on priority),
  
  // Additional Fields
  attachments: [
    {
      _id: ObjectId,
      filename: String,
      url: String,
      uploadedAt: Date,
      uploadedBy: ObjectId
    }
  ],
  tags: [String],
  sla_status: Enum ["Within SLA", "At Risk", "Breached"] (calculated field),
  resolution_notes: String,
  rating: Number (1-5, optional, post-resolution)
}
```

### Comment Model
```javascript
{
  _id: ObjectId,
  id: Number,
  complaintId: ObjectId (reference to Complaint, required),
  authorId: ObjectId (reference to User, required),
  author: String (denormalized user name),
  text: String (required, max: 500),
  date: Date (default: now),
  createdAt: Date,
  updatedAt: Date,
  isInternal: Boolean (default: false - visible only to admins/authority),
  attachments: [ObjectId] (references to file storage)
}
```

### Department Model (Optional but Recommended)
```javascript
{
  _id: ObjectId,
  name: String (required, unique),
  head: ObjectId (reference to User),
  description: String,
  email: String,
  phone: String,
  assignableComplaintsCategories: [String],
  members: [ObjectId] (references to Users),
  createdAt: Date
}
```

### ActivityLog Model (For Auditing)
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  action: String (created, updated, assigned, resolved, escalated),
  entityType: String (complaint, user, comment),
  entityId: ObjectId,
  changes: Object (before/after values),
  metadata: Object,
  timestamp: Date (default: now)
}
```

---

## 3. API Endpoints & Specifications

### 3.1 Authentication Endpoints

#### POST /api/auth/register
**Description**: Register a new user
**Body**:
```json
{
  "name": "string",
  "email": "string",
  "password": "string (min 8 chars, 1 uppercase, 1 number, 1 special char)",
  "confirmPassword": "string",
  "role": "Consumer | Admin | Authority",
  "location": "string",
  "phone": "string"
}
```
**Response** (201):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "USR-123",
    "email": "user@ccms.com",
    "role": "Consumer",
    "token": "JWT_TOKEN"
  }
}
```

#### POST /api/auth/login
**Description**: Authenticate user and receive JWT token
**Body**:
```json
{
  "email": "string",
  "password": "string"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Signed in successfully",
  "data": {
    "token": "JWT_TOKEN",
    "user": {
      "id": "USR-1",
      "name": "Aarav Mehta",
      "email": "consumer@ccms.com",
      "role": "Consumer",
      "location": "Mumbai"
    }
  }
}
```

#### POST /api/auth/logout
**Description**: Invalidate user session
**Auth**: Required
**Response** (200):
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### POST /api/auth/refresh-token
**Description**: Refresh JWT token
**Headers**: `Authorization: Bearer <refresh_token>`
**Response** (200):
```json
{
  "success": true,
  "data": {
    "token": "NEW_JWT_TOKEN"
  }
}
```

#### POST /api/auth/forgot-password
**Description**: Initiate password reset
**Body**:
```json
{
  "email": "string"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

#### POST /api/auth/reset-password
**Description**: Reset password with token
**Body**:
```json
{
  "token": "string",
  "newPassword": "string",
  "confirmPassword": "string"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

---

### 3.2 User Endpoints

#### GET /api/users/me
**Description**: Get current authenticated user details
**Auth**: Required
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "USR-1",
    "name": "Aarav Mehta",
    "email": "consumer@ccms.com",
    "role": "Consumer",
    "location": "Mumbai",
    "phone": "9876543210",
    "avatar": "url",
    "lastLogin": "2026-04-12T10:30:00Z"
  }
}
```

#### GET /api/users
**Description**: Get all users (Admin/Authority only)
**Auth**: Required (Admin/Authority)
**Query Params**: 
- `page`: number (default: 1)
- `limit`: number (default: 10)
- `role`: string (filter by role)
- `search`: string (search by name/email)
**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "USR-1",
      "name": "Aarav Mehta",
      "email": "consumer@ccms.com",
      "role": "Consumer",
      "location": "Mumbai",
      "isActive": true
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "pages": 5
  }
}
```

#### GET /api/users/:userId
**Description**: Get specific user details
**Auth**: Required
**Response** (200):
```json
{
  "success": true,
  "data": { /* user object */ }
}
```

#### PUT /api/users/:userId
**Description**: Update user profile
**Auth**: Required
**Body**:
```json
{
  "name": "string",
  "phone": "string",
  "department": "string"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { /* updated user */ }
}
```

#### PATCH /api/users/:userId/change-password
**Description**: Change user password
**Auth**: Required
**Body**:
```json
{
  "currentPassword": "string",
  "newPassword": "string",
  "confirmPassword": "string"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

#### DELETE /api/users/:userId
**Description**: Deactivate/delete user (Admin only)
**Auth**: Required (Admin)
**Response** (200):
```json
{
  "success": true,
  "message": "User deactivated successfully"
}
```

---

### 3.3 Complaint Endpoints

#### POST /api/complaints
**Description**: Create new complaint
**Auth**: Required
**Body**:
```json
{
  "title": "string",
  "description": "string",
  "category": "string",
  "priority": "string",
  "costRange": "string"
}
```
**Response** (201):
```json
{
  "success": true,
  "message": "Complaint created successfully",
  "data": {
    "id": "CMP-1026",
    "title": "Warranty claim delayed for refrigerator",
    "status": "Pending",
    "consumerId": "USR-1",
    "createdAt": "2026-04-12T10:30:00Z"
  }
}
```

#### GET /api/complaints
**Description**: Get paginated list of complaints
**Auth**: Required
**Query Params**:
- `page`: number (default: 1)
- `limit`: number (default: 10)
- `status`: string (filter)
- `priority`: string (filter)
- `category`: string (filter)
- `assignedTo`: string (filter)
- `escalated`: boolean
- `search`: string (search in title/description)
- `sortBy`: string (field to sort)
- `sortOrder`: "asc" | "desc"
**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": "CMP-1021",
      "title": "Warranty claim delayed for refrigerator",
      "category": "Product",
      "priority": "High",
      "status": "In Progress",
      "consumer": "Aarav Mehta",
      "assignedTo": "Regional Support",
      "escalated": false,
      "date": "2026-03-05",
      "dueDate": "2026-04-05"
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10
  }
}
```

#### GET /api/complaints/:complaintId
**Description**: Get complaint details with all comments
**Auth**: Required
**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "CMP-1021",
    "title": "Warranty claim delayed for refrigerator",
    "description": "The service team has postponed the replacement inspection for three weeks.",
    "category": "Product",
    "priority": "High",
    "costRange": "₹25,000 - ₹50,000",
    "status": "In Progress",
    "date": "2026-03-05",
    "consumer": {
      "id": "USR-1",
      "name": "Aarav Mehta",
      "email": "consumer@ccms.com"
    },
    "assignedTo": {
      "id": "USR-3",
      "name": "Regional Support",
      "department": "Tech Support"
    },
    "escalated": false,
    "comments": [
      {
        "id": 1,
        "author": "Aarav Mehta",
        "authorId": "USR-1",
        "text": "No update from service center.",
        "date": "2026-03-06"
      }
    ],
    "attachments": [],
    "tags": ["warranty", "urgent"],
    "dueDate": "2026-04-05",
    "sla_status": "Within SLA",
    "createdAt": "2026-03-05T10:30:00Z"
  }
}
```

#### PUT /api/complaints/:complaintId
**Description**: Update complaint details
**Auth**: Required (Consumer who created or Admin/Authority)
**Body**:
```json
{
  "title": "string",
  "description": "string",
  "priority": "string",
  "category": "string",
  "costRange": "string"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Complaint updated successfully",
  "data": { /* updated complaint */ }
}
```

#### PATCH /api/complaints/:complaintId/status
**Description**: Update complaint status
**Auth**: Required (Assigned user or Admin/Authority)
**Body**:
```json
{
  "status": "Pending | Assigned | In Progress | Resolved",
  "notes": "string (optional)"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Status updated successfully",
  "data": { /* updated complaint */ }
}
```

#### PATCH /api/complaints/:complaintId/assign
**Description**: Assign complaint to user/department
**Auth**: Required (Admin/Authority)
**Body**:
```json
{
  "assignedToId": "string (User ID or Department ID)",
  "notes": "string (optional)"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Complaint assigned successfully",
  "data": { /* updated complaint */ }
}
```

#### PATCH /api/complaints/:complaintId/escalate
**Description**: Escalate complaint
**Auth**: Required (Assigned user or Admin/Authority)
**Body**:
```json
{
  "reason": "string",
  "escalationLevel": "1 | 2 | 3"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Complaint escalated successfully",
  "data": { /* updated complaint */ }
}
```

#### POST /api/complaints/:complaintId/rate
**Description**: Rate resolved complaint
**Auth**: Required (Consumer only)
**Body**:
```json
{
  "rating": 1-5,
  "feedback": "string (optional)"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Rating submitted successfully",
  "data": { /* updated complaint */ }
}
```

#### DELETE /api/complaints/:complaintId
**Description**: Delete complaint (Admin only, only if Pending)
**Auth**: Required (Admin)
**Response** (200):
```json
{
  "success": true,
  "message": "Complaint deleted successfully"
}
```

---

### 3.4 Comment Endpoints

#### POST /api/complaints/:complaintId/comments
**Description**: Add comment to complaint
**Auth**: Required
**Body**:
```json
{
  "text": "string",
  "isInternal": false
}
```
**Response** (201):
```json
{
  "success": true,
  "message": "Comment added successfully",
  "data": {
    "id": 1,
    "author": "Aarav Mehta",
    "authorId": "USR-1",
    "text": "No update from service center.",
    "date": "2026-04-12T10:30:00Z",
    "isInternal": false
  }
}
```

#### GET /api/complaints/:complaintId/comments
**Description**: Get all comments for complaint
**Auth**: Required
**Query Params**:
- `page`: number (default: 1)
- `limit`: number (default: 20)
**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "author": "Aarav Mehta",
      "authorId": "USR-1",
      "text": "No update from service center.",
      "date": "2026-03-06"
    }
  ],
  "pagination": {
    "total": 5,
    "page": 1,
    "limit": 20,
    "pages": 1
  }
}
```

#### PUT /api/complaints/:complaintId/comments/:commentId
**Description**: Update comment
**Auth**: Required (Comment author only)
**Body**:
```json
{
  "text": "string"
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Comment updated successfully",
  "data": { /* updated comment */ }
}
```

#### DELETE /api/complaints/:complaintId/comments/:commentId
**Description**: Delete comment
**Auth**: Required (Comment author or Admin)
**Response** (200):
```json
{
  "success": true,
  "message": "Comment deleted successfully"
}
```

---

### 3.5 Reports & Analytics Endpoints

#### GET /api/reports/dashboard-stats
**Description**: Get dashboard statistics
**Auth**: Required
**Response** (200):
```json
{
  "success": true,
  "data": {
    "totalComplaints": 1000,
    "pendingComplaints": 250,
    "resolvedComplaints": 600,
    "escalatedComplaints": 150,
    "avgResolutionTime": 7.5,
    "avgRating": 4.2,
    "categoryBreakdown": {
      "Product": 400,
      "Service": 350,
      "Billing": 200,
      "Other": 50
    },
    "statusBreakdown": {
      "Pending": 250,
      "Assigned": 100,
      "In Progress": 50,
      "Resolved": 600
    },
    "priorityBreakdown": {
      "Low": 300,
      "Medium": 400,
      "High": 300
    }
  }
}
```

#### GET /api/reports/complaints-by-category
**Description**: Get complaints grouped by category with stats
**Auth**: Required
**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "category": "Product",
      "total": 400,
      "pending": 100,
      "resolved": 250,
      "avgResolutionTime": 7.2
    }
  ]
}
```

#### GET /api/reports/performance-analytics
**Description**: Get user/department performance metrics
**Auth**: Required (Admin/Authority)
**Query Params**:
- `timeFrame`: "week" | "month" | "quarter" | "year"
- `departmentId`: string (optional)
**Response** (200):
```json
{
  "success": true,
  "data": [
    {
      "userId": "USR-3",
      "name": "Sanjay Rao",
      "assignedComplaints": 50,
      "resolvedComplaints": 40,
      "avgResolutionTime": 6.5,
      "resolutionRate": 80,
      "avgRating": 4.5
    }
  ]
}
```

#### GET /api/reports/sla-compliance
**Description**: Get SLA compliance metrics
**Auth**: Required (Admin/Authority)
**Query Params**:
- `category`: string
- `priority`: string
- `timeFrame`: "week" | "month" | "quarter" | "year"
**Response** (200):
```json
{
  "success": true,
  "data": {
    "totalComplaints": 1000,
    "withinSLA": 850,
    "atRisk": 100,
    "breached": 50,
    "complianceRate": 85
  }
}
```

#### GET /api/reports/export-data
**Description**: Export complaints data (CSV/PDF)
**Auth**: Required (Admin/Authority)
**Query Params**:
- `format`: "csv" | "pdf"
- `filters`: (query filters for complaints)
**Response** (200): File download

---

### 3.6 Settings Endpoints

#### GET /api/settings
**Description**: Get system settings (Admin only)
**Auth**: Required (Admin)
**Response** (200):
```json
{
  "success": true,
  "data": {
    "sla_timelines": {
      "High": 24,
      "Medium": 72,
      "Low": 168
    },
    "autoAssignmentEnabled": false,
    "emailNotificationsEnabled": true,
    "systemName": "CCMS",
    "supportEmail": "support@ccms.com"
  }
}
```

#### PUT /api/settings
**Description**: Update system settings (Admin only)
**Auth**: Required (Admin)
**Body**:
```json
{
  "sla_timelines": { /* ... */ },
  "autoAssignmentEnabled": boolean,
  "emailNotificationsEnabled": boolean
}
```
**Response** (200):
```json
{
  "success": true,
  "message": "Settings updated successfully",
  "data": { /* updated settings */ }
}
```

---

### 3.7 Dashboard Endpoints

#### GET /api/dashboard/consumer
**Description**: Get consumer dashboard data
**Auth**: Required (Consumer)
**Response** (200):
```json
{
  "success": true,
  "data": {
    "myComplaints": [
      { /* complaint summaries */ }
    ],
    "recentActivity": [
      { /* activity log */ }
    ],
    "summary": {
      "totalFiled": 15,
      "pending": 3,
      "resolved": 10,
      "avgResolutionTime": 5
    }
  }
}
```

#### GET /api/dashboard/admin
**Description**: Get admin dashboard data
**Auth**: Required (Admin)
**Response** (200):
```json
{
  "success": true,
  "data": {
    "systemStats": { /* ... */ },
    "recentComplaints": [ /* ... */ ],
    "pendingAssignments": [ /* ... */ ],
    "escalatedComplaints": [ /* ... */ ]
  }
}
```

---

## 4. Authentication & Authorization

### JWT Implementation
- **Token Type**: Bearer Token
- **Expiry**: Access token 24 hours, Refresh token 7 days
- **Header**: `Authorization: Bearer <token>`
- **Storage**: Secure httpOnly cookies (preferred) or localStorage

### Role-Based Access Control (RBAC)
```
Consumer:
- Create complaints
- View own complaints
- Add comments to own complaints
- Rate resolved complaints
- Update own profile

Admin:
- Full CRUD on all complaints
- Assign/reassign complaints
- Create/manage users
- View all reports
- Manage system settings
- Manage departments

Authority:
- View all complaints
- Assign to departments
- Escalate complaints
- View analytics
- Similar to Admin but may have location restrictions
```

---

## 5. Validation Rules

### Complaint Validation
- Title: 10-200 characters, required
- Description: 20-1000 characters, required
- Category: Must be one of the enum values
- Priority: Must be "Low", "Medium", or "High"
- Cost Range: Must be one of the predefined ranges

### User Validation
- Email: Valid email format, unique in database
- Password: Min 8 chars, 1 uppercase, 1 number, 1 special character
- Name: 2-100 characters, required
- Phone: Valid phone format (if provided)

### Comment Validation
- Text: 1-500 characters, required
- Cannot add comments to deleted complaints

---

## 6. Error Handling

### Standard Error Response Format
```json
{
  "success": false,
  "message": "User-friendly error message",
  "error": {
    "code": "ERROR_CODE",
    "details": "Technical details"
  }
}
```

### HTTP Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation)
- `401`: Unauthorized (not authenticated)
- `403`: Forbidden (authenticated but not authorized)
- `404`: Not Found
- `409`: Conflict (duplicate email, etc.)
- `500`: Server Error

### Common Error Codes
- `INVALID_CREDENTIALS`: Login failed
- `USER_NOT_FOUND`: User doesn't exist
- `COMPLAINT_NOT_FOUND`: Complaint doesn't exist
- `UNAUTHORIZED_ACCESS`: User doesn't have permission
- `VALIDATION_ERROR`: Request validation failed
- `DUPLICATE_EMAIL`: Email already registered
- `INVALID_TOKEN`: JWT token expired or invalid
- `SLA_BREACH`: SLA timeline violated

---

## 7. Security Requirements

### Password Security
- Hash passwords with bcrypt (salt rounds: 10)
- Implement password reset with time-limited tokens
- Track password change history
- Enforce password change on first login

### JWT Security
- Use strong secret keys (min 32 characters)
- Implement token refresh mechanism
- Blacklist tokens on logout
- Sign tokens with HS256 or RS256

### API Security
- Rate limiting (e.g., 100 requests/hour per user)
- CORS configuration with allowed origins
- Input sanitization and SQL injection prevention
- XSS protection
- CSRF tokens for state-changing operations
- Helmet.js for security headers

### Data Protection
- Encrypt sensitive fields (if needed)
- Implement audit logging for sensitive actions
- GDPR compliance for user data
- Data retention policies

### File Upload Security
- Validate file types (whitelist)
- Limit file size (5MB max)
- Store files outside web root
- Use virus scanning (optional)

---

## 8. Logging & Monitoring

### Logging Levels
- `ERROR`: Failure events
- `WARN`: Potentially harmful situations
- `INFO`: High-level application events
- `DEBUG`: Detailed application flow

### Events to Log
- Authentication attempts (success/failure)
- Complaint creation, updates, deletions
- Status changes and escalations
- User access to sensitive data
- Administrative actions
- System errors

### Monitoring
- Database performance
- API response times
- Error rates
- Active user sessions
- Failed login attempts

---

## 9. Testing Strategy

### Unit Tests
- User registration and login
- Complaint CRUD operations
- Comment functionality
- Validation logic
- Permission checks

### Integration Tests
- End-to-end complaint workflow
- Multi-user scenarios
- Role-based access control
- Report generation

### Test Coverage Target: 80%+

---

## 10. Deployment & DevOps

### Environment Configuration
```
.env file variables:
- NODE_ENV (development, production)
- PORT (server port)
- DATABASE_URL (MongoDB connection string)
- JWT_SECRET (token signing key)
- REFRESH_TOKEN_SECRET (refresh token key)
- EMAIL_SERVICE (SMTP configuration)
- AWS_S3_BUCKET (for file storage)
- LOG_LEVEL (debug, info, warn, error)
```

### Database Migrations
- Version control all schema changes
- Keep migration logs
- Test migrations in staging before production

### API Documentation
- Auto-generate Swagger/OpenAPI docs
- Keep documentation in sync with code
- Host API docs at `/api-docs`

### CI/CD Pipeline
- Automated testing on push
- Code quality checks (ESLint)
- Build optimization
- Automated deployment to staging/production

---

## 11. Performance Optimization

### Database
- Index frequently queried fields
- Use pagination for large datasets
- Implement caching (Redis) for static data
- Query optimization

### API
- Implement GZIP compression
- Response caching headers
- Lazy loading of related data
- Batch operations where possible

### Monitoring
- Response time metrics
- Database query performance
- Cache hit rates
- Resource utilization

---

## 12. API Rate Limiting

```
- Authentication endpoints: 5 requests/minute per IP
- General endpoints: 100 requests/hour per user
- Report generation: 10 requests/hour per user
- File upload: 20 requests/hour per user
```

---

## 13. Optional Advanced Features

- **Email Notifications**: Send emails on complaint status changes
- **SMS Alerts**: Critical escalations
- **Multi-branch Support**: Location-based filtering
- **Bulk Operations**: Bulk assign, bulk status update
- **Webhooks**: Integrate with external systems
- **API Key Authentication**: For third-party integrations
- **Advanced Analytics**: Predictive analytics, AI-driven insights
- **Mobile App Support**: Same API with mobile auth flow
- **Document Management**: Manage complaint attachments
- **Service Level Agreements (SLA)**: Calculate and track SLA metrics

---

## Development Checklist

- [ ] Project initialization with Git
- [ ] Environment setup (.env configuration)
- [ ] Database schema design and creation
- [ ] User authentication (register, login, JWT)
- [ ] User role-based access control
- [ ] Complaint CRUD operations
- [ ] Comment system
- [ ] Status management and escalation
- [ ] Reports and analytics
- [ ] Dashboard endpoints
- [ ] File upload handling
- [ ] Input validation and error handling
- [ ] Logging and monitoring setup
- [ ] API documentation (Swagger)
- [ ] Unit tests (80%+ coverage)
- [ ] Integration tests
- [ ] Security audit
- [ ] Performance optimization
- [ ] Database indexing
- [ ] Rate limiting and CORS
- [ ] Deployment configuration
- [ ] Load testing
- [ ] Documentation

---

## Dependencies Overview

```json
{
  "express": "Web framework",
  "mongoose": "MongoDB ODM",
  "jsonwebtoken": "JWT implementation",
  "bcrypt": "Password hashing",
  "joi": "Data validation",
  "morgan": "HTTP logging",
  "helmet": "Security headers",
  "express-rate-limit": "Rate limiting",
  "dotenv": "Environment variables",
  "cors": "Cross-origin resource sharing",
  "multer": "File upload handling",
  "nodemailer": "Email sending",
  "jest": "Testing framework",
  "supertest": "HTTP assertion library"
}
```

---

## Get Started

1. Initialize Node.js project: `npm init -y`
2. Install dependencies: `npm install`
3. Create `.env` file from `.env.example`
4. Set up MongoDB database
5. Create folder structure
6. Implement authentication first
7. Build data models
8. Create API endpoints (start with complaints CRUD)
9. Add validation and error handling
10. Implement authorization middleware
11. Write tests
12. Document with Swagger
13. Deploy and monitor

---

## Support & Maintenance

- Regular security updates
- Database backups (daily)
- Performance monitoring
- Bug fixing and feature requests
- Documentation updates
- Version upgrades for dependencies
