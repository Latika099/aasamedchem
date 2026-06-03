# AASA MedChem Inventory Management System

## Overview

A role-based inventory and quotation management system built using Next.js, Prisma ORM, Neon PostgreSQL, and deployed on Vercel.

The system allows Admins, Sellers, and Buyers to manage products, inventory, pricing, quotations, and orders with unit conversion support.

---

## Features

### Admin
- View inventory levels
- Monitor quotations and orders
- Manage products
- Access overall system data

### Seller
- Create products
- Update products
- Delete products
- Configure stock quantities
- Set product pricing

### Buyer
- Browse marketplace
- Search and filter products
- Select quantity and units
- Submit quotations/orders

---

## Supported Units

### Weight
- grams (g)
- kilograms (kg)

### Volume
- milliliters (mL)
- liters (L)

### Count
- unit/count

---

## Unit Conversion Strategy

Conversions are handled before calculations and storage.

Examples:

- 1 kg = 1000 g
- 1 L = 1000 mL

Products are stored using a base unit and converted dynamically when users place orders using different units.

---

## Pricing Strategy

Prices are stored using PostgreSQL Decimal/Numeric types.

This provides:

- High decimal precision
- Accurate quotation calculations
- Support for large numeric values

Prices are displayed in INR (₹).

---

## Technology Stack

- Next.js
- TypeScript
- Prisma ORM
- Neon PostgreSQL
- Tailwind CSS
- Vercel

---

## Database Tables

### Product

| Field | Type |
|---------|---------|
| id | Int |
| name | String |
| sku | String |
| stockQty | Decimal |
| baseUnit | String |
| basePrice | Decimal |

### Order

| Field | Type |
|---------|---------|
| id | Int |
| productId | Int |
| quantity | Decimal |
| unit | String |
| totalPrice | Decimal |
| status | String |

---

## Authentication

Role-based authentication is implemented for:

- Admin
- Seller
- Buyer

Users are redirected to role-specific dashboards after login.

---

## Order Flow

1. Seller creates products.
2. Products become visible in the marketplace.
3. Buyer searches and selects products.
4. Buyer enters quantity and unit.
5. System calculates quotation value.
6. Order/quotation is stored in PostgreSQL.
7. Admin can review submitted orders.

---

## Local Setup

```bash
npm install
npx prisma generate
npm run dev
```

### Environment Variables

```env
DATABASE_URL=
DIRECT_URL=
```

---

## Deployment

The application is deployed on Vercel.

Deployment steps:

1. Connect GitHub repository.
2. Configure environment variables.
3. Deploy.

---

## Project Structure

- Frontend: Next.js App Router
- Backend: Next.js API Routes
- Database: Neon PostgreSQL
- ORM: Prisma

---

## Author

Latika Dhiman