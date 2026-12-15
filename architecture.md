# ReptiMart Architecture

## Overview

ReptiMart is a marketplace platform for reptile enthusiasts, built with React and TypeScript. The application connects buyers with verified sellers and provides educational content about reptile care.

## Technology Stack

### Frontend
- **Framework**: React 18.3.1 with TypeScript 5.6.3
- **Build Tool**: Vite 6.0.5
- **Routing**: React Router DOM 7.18.7
- **State Management**: Zustand 5.0.2 with persistence middleware
- **Styling**: Tailwind CSS 3.4.17
- **Icons**: Lucide React 0.468.0
- **Charts**: Recharts 2.13.3

### Testing
- **E2E Testing**: Playwright 1.65.2

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────┐    ┌────────────┐    ┌────────────┐       │
│  │   React    │───▶│   Zustand  │───▶│ LocalStorage│       │
│  │   UI       │    │   Store    │    │  (Demo)    │       │
│  └────────────┘    └────────────┘    └────────────┘       │
│         │                                                      │
│         │                                                      │
│         ▼                                                      │
│  ┌────────────────────────────────────────────┐              │
│  │         React Router Dom v7                │              │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  │              │
│  │  │  Public  │  │  Auth    │  │ Dashboard│  │              │
│  │  │ Layout   │  │ Layout   │  │  Layout  │  │              │
│  │  └──────────┘  └──────────┘  └──────────┘  │              │
│  └────────────────────────────────────────────┘              │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

## State Management Architecture

### Store Structure

The application uses Zustand with persistence to manage all application state.

```
AppState
├── users: User[]
├── sellers: Seller[]
├── products: Product[]
├── categories: ProductCategory[]
├── orders: Order[]
├── articles: Article[]
├── cart: CartItem[]
├── currentUserId: string | null
└── toasts: Toast[]
```

### Store Actions

#### Authentication
- `login(email, password)`: Authenticate user
- `logout()`: Clear current session
- `registerCustomer(input)`: Create new customer account
- `updateProfile(input)`: Update user profile

#### Cart & Orders
- `addToCart(productId, quantity)`: Add item to cart
- `updateCartQty(productId, quantity)`: Adjust item quantity
- `removeFromCart(productId)`: Remove item from cart
- `placeOrder(shipping, method)`: Create new order
- `submitPayment(orderId, proofImage, senderName, senderBank)`: Submit payment proof
- `verifyPayment(orderId, approve, reason)`: Admin verifies payment
- `updateOrderStatus(orderId, status, note)`: Update order status

#### Product Management
- `addProduct(draft)`: Create new product
- `updateProduct(id, patch)`: Update existing product
- `deleteProduct(id)`: Remove product

#### Seller Management
- `addSeller(input)`: Register new seller
- `updateSellerProfile(sellerId, input)`: Update seller info
- `approveSeller(sellerId)`: Approve seller application
- `rejectSeller(sellerId, reason)`: Reject seller application

#### Category Management
- `addCategory(input)`: Create new category
- `updateCategory(id, patch)`: Update category
- `deleteCategory(id)`: Remove category (only if unused)

#### Article Management
- `saveArticle(article)`: Create or update article
- `deleteArticle(id)`: Remove article
- `toggleArticlePublished(id)`: Publish/unpublish article

#### User Management
- `toggleUserActive(userId)`: Activate/deactivate user account

## Component Architecture

### Layout Hierarchy

```
App
├── ErrorBoundary
│   ├── ScrollToTop
│   └── Routes
│       ├── PublicLayout
│       │   ├── Navbar
│       │   ├── main (Outlet)
│       │   └── Footer
│       │   ├── HomePage
│       │   ├── ShopPage
│       │   ├── ProductDetailPage
│       │   ├── ReptilesPage
│       │   ├── ArticlesPage
│       │   ├── ArticleDetailPage
│       │   ├── CartPage
│       │   ├── RequireAuth
│       │   │   ├── CheckoutPage
│       │   │   ├── PaymentPage
│       │   │   ├── OrdersPage
│       │   │   ├── OrderDetailPage
│       │   │   └── ProfilePage
│       │   └── NotFoundPage
│       │
│       ├── AuthLayout
│       │   ├── GuestOnly
│       │   │   ├── LoginPage
│       │   │   └── RegisterCustomerPage
│       │
│       └── RequireAuth (admin)
│           └── DashboardLayout
│               ├── Sidebar (fixed left panel)
│               ├── Header (sticky top bar)
│               └── main (Outlet)
│                   ├── AdminOverviewPage
│                   ├── AdminUsersPage
│                   ├── AdminProductsPage
│                   ├── AdminProductFormPage
│                   ├── AdminCategoriesPage
│                   ├── AdminPaymentsPage
│                   ├── AdminOrdersPage
│                   ├── AdminOrderDetailPage
│                   ├── AdminArticlesPage
│                   ├── AdminArticleFormPage
│                   └── AdminReportsPage
```

### Layout Components

#### PublicLayout
- Default layout for public-facing pages
- Includes Navbar, main content area, and Footer
- Used for browsing, shopping, and cart pages

#### AuthLayout
- Split-screen layout for authentication pages
- Left: Hero section with branding and value propositions
- Right: Authentication forms
- Redirects authenticated users to dashboard

#### DashboardLayout
- Admin panel with sidebar navigation
- Fixed sidebar on desktop, slide-over on mobile
- Sticky header with breadcrumbs
- Content area with max-width constraint

## Routing Architecture

### Route Structure

```
/ (HomePage)
├── /shop (ShopPage)
├── /product/:slug (ProductDetailPage)
├── /reptiles (ReptilesPage)
├── /care (ArticlesPage)
│   └── /care/:slug (ArticleDetailPage)
├── /cart (CartPage - public access)
├── /login (LoginPage - GuestOnly)
├── /register (RegisterCustomerPage - GuestOnly)
├── /checkout (CheckoutPage - RequireAuth)
├── /payment/:orderId (PaymentPage - RequireAuth)
├── /orders (OrdersPage - RequireAuth)
│   └── /orders/:orderId (OrderDetailPage - RequireAuth)
├── /profile (ProfilePage - RequireAuth)
└── /admin/* (RequireAuth: admin)
    ├── / (AdminOverviewPage)
    ├── /users (AdminUsersPage)
    ├── /products (AdminProductsPage)
    │   ├── /new (AdminProductFormPage)
    │   └── /:id/edit (AdminProductFormPage)
    ├── /categories (AdminCategoriesPage)
    ├── /payments (AdminPaymentsPage)
    ├── /orders (AdminOrdersPage)
    │   └── /:orderId (AdminOrderDetailPage)
    ├── /articles (AdminArticlesPage)
    │   ├── /new (AdminArticleFormPage)
    │   └── /:id/edit (AdminArticleFormPage)
    └── /reports (AdminReportsPage)
```

### Route Guards

#### RequireAuth
- Validates user is logged in
- Optionally checks for specific roles
- Redirects to `/login` with return path in state
- Redirects to dashboard if wrong role

#### GuestOnly
- Validates user is NOT logged in
- Redirects authenticated users to their dashboard

## Data Architecture

### Core Entities

#### User
```typescript
{
  id: string
  name: string
  email: string
  password: string
  role: 'customer' | 'admin'
  phone: string
  city?: string
  address?: string
  active: boolean
  createdAt: string
}
```

#### Seller
```typescript
{
  id: string
  ownerName: string
  storeName: string
  email: string
  phone: string
  city: string
  description: string
  logo?: string
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason?: string
  appliedAt: string
  verifiedAt?: string
  bankName?: string
  bankAccount?: string
}
```

#### Product
```typescript
{
  id: string
  sellerId: string
  categoryId: string
  name: string
  slug: string
  price: number
  stock: number
  description: string
  images: string[]
  status: 'active' | 'draft' | 'archived'
  createdAt: string
  sold: number
  reptile?: ReptileDetails
  specs?: ProductSpec[]
}
```

#### Order
```typescript
{
  id: string
  customerId: string
  customerName: string
  items: OrderItem[]
  shipping: ShippingInfo
  subtotal: number
  shippingCost: number
  total: number
  payment: Payment
  status: OrderStatus
  createdAt: string
  updatedAt: string
  timeline: TimelineEvent[]
}
```

### Order Lifecycle

```
pending_payment → paid → processing → shipped → completed
       ↓          ↓         ↓            ↓
       └──────────────────────────────────▼
                                       cancelled
```

### Payment Flow

```
1. Customer creates order (status: pending_payment)
2. Customer submits payment proof
3. Payment status: awaiting_verification
4. Admin reviews proof
   ├─ Approve → status: paid, order status: paid
   └─ Reject → status: rejected, order stays pending_payment
5. Admin updates order through lifecycle
```

## Data Persistence

- **Storage**: Browser localStorage via Zustand persist middleware
- **Key**: `reptimart-demo-v1`
- **Version**: 2
- **Persisted Data**: users, sellers, products, categories, orders, articles, cart, currentUserId
- **Initialization**: Seeded with demo data from `src/data/seed.ts`

## Utility Modules

### Library Functions (`src/lib/`)
- `format.ts`: Currency, date formatting, slug generation, ID generation
- `constants.ts`: Application constants and dashboard paths
- `image.ts`: Image handling utilities
- `analytics.ts`: Analytics tracking

### Selectors (`src/store/selectors.ts`)
- `useCurrentUser()`: Get current authenticated user
- Computed selectors for filtered data

## Component Categories

### Common Components
- ErrorBoundary, ToastHost, Modal, ConfirmDialog
- SectionHeading, StatusBadge, EmptyState, SafeImage, Logo

### Layout Components
- PublicLayout, AuthLayout, DashboardLayout
- Navbar, Footer

### Product Components
- ProductGrid, ProductCard, FilterSidebar

### Form Components
- Field, PasswordInput, ImageUpload

### Dashboard Components
- StatCard, DataTable, Charts, OrderTracker, PageHeader

### Cart Components
- QuantityStepper

### Admin Components
- PaymentReviewModal

## Security Considerations

- Password stored in plain text (demo only - not production-ready)
- Client-side role checking via route guards
- Data persisted in browser localStorage (no backend)
- Payment verification requires admin authentication

## File Structure

```
src/
├── components/
│   ├── admin/         # Admin-specific components
│   ├── cart/          # Shopping cart components
│   ├── common/        # Shared UI components
│   ├── dashboard/     # Dashboard widgets
│   ├── forms/         # Form components
│   ├── layout/        # Layout components
│   ├── products/      # Product display components
│   └── routing/       # Route guards and utilities
├── data/
│   ├── seed.ts        # Demo seed data
│   └── photos.ts      # Photo references
├── lib/
│   ├── format.ts      # Formatting utilities
│   ├── constants.ts   # App constants
│   ├── image.ts       # Image utilities
│   └── analytics.ts   # Analytics helpers
├── pages/
│   ├── admin/         # Admin dashboard pages
│   ├── auth/          # Authentication pages
│   ├── customer/      # Customer pages
│   └── public/        # Public-facing pages
├── store/
│   ├── useAppStore.ts # Main Zustand store
│   └── selectors.ts   # State selectors
├── types/
│   └── index.ts       # TypeScript type definitions
├── App.tsx            # Main app component
├── main.tsx           # Entry point
└── index.css          # Global styles
```

## Build & Deployment

### Scripts
- `npm run dev`: Start development server
- `npm run build`: Type check and build for production
- `npm run preview`: Preview production build
- `npm run typecheck`: TypeScript type checking
- `npm test`: Run Playwright E2E tests
- `npm run test:ui`: Run tests with UI
- `npm run test:report`: View test report

### Output
- Production build in `dist/`
- Single-page application (SPA)
- No backend required for demo

## Architecture Patterns

1. **Component-Based Architecture**: Modular, reusable components
2. **State Management**: Centralized Zustand with selector pattern
3. **Layout Pattern**: Shared layouts with outlet-based routing
4. **Guard Pattern**: Route-based authentication and authorization
5. **Persistence Pattern**: Client-side state persistence for demo
6. **Type-Safe Architecture**: Full TypeScript coverage