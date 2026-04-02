## Multi-Tenant CRM System – Backend

A production-ready backend built with Node.js, Express.js, and MongoDB, supporting multi-organization data isolation, concurrency-safe customer assignment, soft-delete integrity, activity logging, and high-performance scalable design.

### 📌 Tech Stack

NodeJS (Express) MongoDB + Mongoose JWT Authentication MongoDB Transactions Index Optimized Queries Soft Delete using deletedAt Role-based Access Control (RBAC)

## Project Folder Structure

src/
├── config/
│ └── db.js
├── controllers/
│ ├── authController.js
│ ├── userController.js
│ ├── customerController.js
│ ├── noteController.js
│ ├── assignmentController.js
│ └── activityLogController.js
├── middleware/
│ ├── authMiddleware.js
│ └── roleMiddleware.js
├── models/
│ ├── Organization.js
│ ├── User.js
│ ├── Customer.js
│ ├── Note.js
│ └── ActivityLog.js
├── routes/
│ ├── authRoutes.js
│ ├── userRoutes.js
│ ├── customerRoutes.js
│ ├── notesRoutes.js
│ ├── assignmentRoutes.js
│ └── activityLogRoutes.js
├── utils/
│ └── asyncHandler.js
| |\_\_ logger.js
└── server.js

🔐 Authentication & Authorization ✔
JWT-based authentication ✔
RBAC (Admin, Member) ✔
One user belongs to one organization ✔
User cannot access other organization’s data ✔
Admin can manage users ✔

## Installation

npm install
npm run dev

```bash
npm install
npm run dev
```

## Create .env:

```bash
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d
```

## 🧩 Mongoose Indexes (Performance Optimized)

These indexes support 100,000 customers/org efficiently.

## Customer Model Indexes

```bash
customerSchema.index({ organizationId: 1 });
customerSchema.index({ name: 1, organizationId: 1 });
customerSchema.index({ email: 1, organizationId: 1 });
customerSchema.index({ assignedTo: 1 });
customerSchema.index({ deletedAt: 1 });
```

## Notes Indexes

```bash
noteSchema.index({ customerId: 1 });
noteSchema.index({ organizationId: 1 });
```

## Activity Logs Indexes

```bash
activityLogSchema.index({ entityId: 1 });
activityLogSchema.index({ organizationId: 1 });
```

## 🚀 API Documentation

1️⃣ AUTH APIs
localhost5000/api/auth/register-admin

Creates organization + admin.

Request

```bash
{
  "name": "Alice Admin",
  "email": "admin@example.com",
  "password": "Password123!",
  "organizationName": "ACME Corp"
}
```

response

```bash
{
  "message": "Admin registered",
  "token": "JWT_TOKEN"
}
```

## POST /api/auth/login

request:

```bash
{
  "email": "admin@example.com",
  "password": "Password123!"
}
```

response

```bash
{
  "token": "JWT_TOKEN",
  "user": {
    "id": "65f1...",
    "name": "Alice",
    "role": "admin"
  }
```

## 2️⃣ USER APIs (Admin Only)

POST /api/users/

Create user under same organization.

Request

```bash
{
  "name": "John Member",
  "email": "john@example.com",
  "password": "Password123!",
  "role": "member"
}
```

response

```bash
{
  "message": "User created successfully"
}
```

## GET /api/users/

Returns users from same organization.

## 3️⃣ CUSTOMER APIs

POST /api/customers/

Creates a customer.
Auto-assigned to creator user.

## Request

```bash
{
  "name": "John Doe",
  "email": "john@doe.com",
  "phone": "1234567"
}
```

## Response

```bash
{
  "message": "Customer created",
  "customer": { ... }
}
```

## GET /api/customers?search=&page=&limit=

Supports:

Pagination
Search (name/email)
Excludes deleted customers automatically

## Response

```bash
{
  "page": 1,
  "limit": 10,
  "total": 122,
  "customers": [ ... ]
}
```

## PUT /api/customers/:id

Updates customer.

## DELETE /api/customers/:id (Soft Delete)

## Response

```bash
{
  "message": "Customer soft deleted"
}
```

## PATCH /api/customers/:id/restore

Restores customer from soft-delete.

## 4️⃣ NOTES APIs

POST /api/notes/

## Request

```bash
{
"customerId": "65f1...",
"content": "Customer contacted."
}
```

## GET /api/notes/:customerId

Returns all notes of that customer.

## 5️⃣ CUSTOMER ASSIGNMENT (Concurrency Safe)

POST /api/assign/

Max 5 active customers per user
Atomic transaction prevents race conditions

## Request

```bash

{
  "customerId": "65f1...",
  "userId": "65f2..."
}

```

## response

```bash
{
  "message": "Customer assigned successfully",
  "customer": { ... }
}
```

response 2

```bash
{
  "message": "User already has 5 active customers assigned"
}
```

## 6️⃣ ACTIVITY LOG APIs

GET /api/activity-logs?entityType=&page=&limit=

## Response

```bash
{
  "page": 1,
  "logs": [
    {
      "entityType": "customer",
      "entityId": "65f1...",
      "action": "customer_created",
      "performedBy": "65f1...",
      "timestamp": "2026-04-01T10:00:00Z"
    }
  ]
}
```

## 🧠 Advanced Requirements Explanation

✔ Concurrency-Safe Assignment (Mandatory)
How we solved:
Use MongoDB Transactions
Count customer assignments inside transaction
If count >= 5 → abort
Save customer with assignedTo
Commit transaction

This prevents race conditions even under 10 parallel requests.
