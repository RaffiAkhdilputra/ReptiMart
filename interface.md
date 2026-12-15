# ReptiMart Interface & Navigation Flow

## Overview

ReptiMart provides a dual-interface marketplace: a public storefront for browsing and purchasing reptiles, and an admin dashboard for platform management. The interface is built with a mobile-first, responsive design using Tailwind CSS.

## User Interfaces

### 1. Public Storefront

The public-facing side of ReptiMart where customers browse and purchase reptiles and related products.

#### Pages

##### Home Page (`/`)
**Purpose**: Landing page showcasing featured products and value propositions
**Components**:
- Hero section with featured images
- Featured products grid
- Category highlights
- Educational article teasers
- Trust badges and seller information

**Navigation**: Primary entry point for all users

---

##### Shop Page (`/shop`)
**Purpose**: Browse all available products
**Features**:
- Product grid with pagination
- Filter sidebar (categories, price range, availability)
- Search functionality
- Sort options
- Stock status indicators

**Navigation**: Access from navbar, home page categories

---

##### Product Detail Page (`/product/:slug`)
**Purpose**: View detailed product information
**Sections**:
- Image gallery with navigation
- Product name, price, and stock status
- Reptile details (species, morph, gender, age, size, color, condition)
- Product specifications
- Description
- Add to cart / quantity selector
- Seller information
- Related products

**Navigation**: Accessed from shop, home page, or search results

---

##### Reptiles Page (`/reptiles`)
**Purpose**: Dedicated reptile browsing section
**Features**:
- Reptile-specific filters
- Species/morph browsing
- Care level indicators
- Educational sidebar

**Navigation**: Access from navbar or home page

---

##### Care Articles Page (`/care`)
**Purpose**: Educational content about reptile care
**Features**:
- Article listing with categories (Feeding, Habitat, Health, Handling)
- Search and filter by category
- Article preview cards with read time
- Author and publish date

**Navigation**: Access from navbar, footer, or home page

---

##### Article Detail Page (`/care/:slug`)
**Purpose**: Read full care article
**Sections**:
- Article title and metadata
- Hero image
- Article content (formatted)
- Related articles
- Author information

**Navigation**: Accessed from care articles listing

---

##### Cart Page (`/cart`)
**Purpose**: Review shopping cart before checkout
**Features**:
- Cart items list with images
- Quantity adjustment controls
- Remove item option
- Subtotal calculation
- Checkout button
- Empty cart state

**Navigation**: Access from navbar cart icon, product pages

---

##### Checkout Page (`/checkout`) - **Protected**
**Purpose**: Enter shipping and payment information
**Sections**:
- Shipping address form
- Order summary
- Payment method selection (Bank Transfer, QRIS)
- Terms acceptance
- Place order button

**Access**: Requires authentication

---

##### Payment Page (`/payment/:orderId`) - **Protected**
**Purpose**: Submit payment proof for order
**Features**:
- Order details and amount
- Payment instructions
- Bank transfer details / QRIS code
- Payment proof upload
- Sender information (name, bank)
- Submit button

**Access**: Requires authentication and valid order

---

##### Orders Page (`/orders`) - **Protected**
**Purpose**: View order history
**Features**:
- Orders list with status badges
- Filter by status
- Order search
- View details action
- Reorder option

**Access**: Requires authentication

---

##### Order Detail Page (`/orders/:orderId`) - **Protected**
**Purpose**: View complete order information
**Sections**:
- Order status timeline
- Items list
- Shipping information
- Payment details and proof
- Order tracking history
- Contact seller option

**Access**: Requires authentication and must be order owner

---

##### Profile Page (`/profile`) - **Protected**
**Purpose**: Manage account information
**Sections**:
- Profile information (name, email, phone)
- Address management
- Change password option
- Account preferences

**Access**: Requires authentication

---

##### Login Page (`/login`)
**Purpose**: User authentication
**Features**:
- Email and password inputs
- Login button
- Link to registration
- "Forgot password" link (placeholder)
- Back to home link

**Access**: Only for unauthenticated users

---

##### Register Page (`/register`)
**Purpose**: Create new customer account
**Features**:
- Name, email, phone, password inputs
- Registration form validation
- Terms acceptance
- Link to login
- Back to home link

**Access**: Only for unauthenticated users

---

##### Not Found Page (`*`)
**Purpose**: Handle unknown routes
**Features**:
- 404 message
- Link to home page
- Search suggestion

**Navigation**: Shown for any unmatched route

---

### 2. Authentication Layout

**Design**: Split-screen layout
- **Left Panel** (desktop only): Hero section with branding, imagery, and value propositions
- **Right Panel**: Authentication forms

**Features**:
- Responsive design
- "Back to home" link
- Brand messaging
- Clean, minimalist design

---

### 3. Admin Dashboard

The admin interface for managing the ReptiMart platform.

#### Layout Structure
- **Fixed Sidebar** (desktop) / Slide-over (mobile)
  - Navigation menu with icons and badges
  - User profile section
  - Quick actions (View Store, Logout)
- **Sticky Header**
  - Breadcrumbs
  - Mobile menu toggle
  - User avatar and name
- **Main Content Area**
  - Max-width constrained
  - Consistent padding and spacing

#### Admin Pages

##### Admin Overview (`/admin`)
**Purpose**: Dashboard overview with key metrics
**Sections**:
- Stat cards (revenue, orders, customers, products)
- Recent orders table
- Revenue chart
- Pending actions alerts
- Quick action buttons

**Navigation**: Dashboard landing page

---

##### Admin Users Page (`/admin/users`)
**Purpose**: Manage user accounts
**Features**:
- Users data table
- Search and filter
- Activate/deactivate users
- View user details
- Create new user (future feature)

**Features**: Role-based access control

---

##### Admin Products Page (`/admin/products`)
**Purpose**: Manage product catalog
**Features**:
- Products data table
- Status filters (Active, Draft, Archived)
- Search and sort
- Edit product action
- Delete product action
- Add new product button
- Bulk actions (future)

---

##### Admin Product Form Page (`/admin/products/new` or `/admin/products/:id/edit`)
**Purpose**: Create or edit products
**Sections**:
- Product details form
- Image upload
- Category selection
- Seller assignment
- Stock management
- Pricing
- Reptile details (if applicable)
- Specifications list
- Status selector

**Access**: Can only be accessed if user is admin

---

##### Admin Categories Page (`/admin/categories`)
**Purpose**: Manage product categories
**Features**:
- Categories list
- Add/Edit/Delete actions
- Image upload
- Slug management
- Usage count indicator
- Delete prevention if in use

---

##### Admin Payments Page (`/admin/payments`)
**Purpose**: Verify payment submissions
**Features**:
- Pending payments list
- Payment proof viewer (modal)
- Approve/Reject actions
- Rejection reason input
- Order details
- Customer information

**Badges**: Shows pending verification count

---

##### Admin Orders Page (`/admin/orders`)
**Purpose**: Manage all orders
**Features**:
- Orders data table
- Status filter tabs (Pending, Paid, Processing, Shipped, Completed, Cancelled)
- Search functionality
- View order details
- Update status action
- Customer info

---

##### Admin Order Detail Page (`/admin/orders/:orderId`)
**Purpose**: View and manage specific order
**Sections**:
- Complete order information
- Timeline with all events
- Customer details
- Items list
- Payment status and proof
- Status update controls
- Admin notes
- Shipping information

---

##### Admin Articles Page (`/admin/articles`)
**Purpose**: Manage educational content
**Features**:
- Articles list with status
- Published/Unpublished filter
- Create new article
- Edit article action
- Delete article action
- Toggle publish status
- Category filtering

---

##### Admin Article Form Page (`/admin/articles/new` or `/admin/articles/:id/edit`)
**Purpose**: Create or edit articles
**Sections**:
- Title input
- Category selection
- Excerpt field
- Content editor (paragraphs)
- Image upload
- Author field
- Published toggle
- Read time input

---

##### Admin Reports Page (`/admin/reports`)
**Purpose**: View analytics and reports
**Sections**:
- Revenue charts
- Sales trends
- Category performance
- Top products
- Customer insights
- Export options

---

## Navigation Flow

### Customer Journey

#### New Visitor
1. Lands on Home Page (`/`)
2. Scrolls through featured products
3. Clicks on category or product
   → Shop Page (`/shop`) or Product Detail (`/product/:slug`)
4. Browses products and adds to cart
   → Cart Page (`/cart`)
5. Proceeds to checkout
   → Redirected to Login Page (`/login`)
6. Registers new account or logs in
   → Checkout Page (`/checkout`) (resumes flow)
7. Fills shipping information and selects payment method
   → Payment Page (`/payment/:orderId`)
8. Submits payment proof
   → Order Detail Page (`/orders/:orderId`)
   Status: "Awaiting verification"

#### Returning Customer
1. Logs in at `/login`
2. Redirected to Home Page or last visited page
3. Access saved cart items
4. Views order history at `/orders`
5. Tracks order status at `/orders/:orderId`

#### Browsing Without Purchase
1. Visits Home Page (`/`)
2. Explores Shop (`/shop`) or Reptiles (`/reptiles`)
3. Reads care articles (`/care`, `/care/:slug`)
4. No authentication required

---

### Admin Journey

1. Navigates to Login Page (`/login`)
2. Logs in with admin credentials
3. Redirected to Admin Dashboard (`/admin`)
4. Sees overview with statistics and pending actions

**Typical Admin Tasks**:

**Verify Payment**:
- Sidebar → Payments (`/admin/payments`)
- Badge shows count of pending verifications
- Click payment proof to open modal
- Review submitted proof
- Approve or Reject with reason
- If approved, order status changes to "paid"

**Create New Product**:
- Sidebar → Products (`/admin/products`)
- Click "Add Product" button
- Fill product form
  - Name, price, stock
  - Category, seller
  - Description, images
  - Reptile details (if applicable)
- Save product
- Product appears in catalog

**Update Order Status**:
- Sidebar → Orders (`/admin/orders`)
- Find order by status or search
- Click on order to view details
- Change status via dropdown
  - Paid → Processing
  - Processing → Shipped
  - Shipped → Completed
- Add optional note
- Update timeline

**Manage Content**:
- Sidebar → Articles (`/admin/articles`)
- Create new article
- Edit existing content
- Toggle publish status

---

### Role-Based Access Flow

#### Guest (Unauthenticated)
**Access**:
- Public pages (Home, Shop, Products, Care, Reptiles)
- Cart (can add items)

**Redirected**:
- Login/Register if trying to access protected pages
- Dashboard if already logged in

#### Customer (Logged In)
**Access**:
- All public pages
- Cart, Checkout, Payment
- Orders, Order Detail
- Profile

**Redirected**:
- Login/Register if accessing auth pages
- Admin dashboard if trying to access admin pages

#### Admin (Logged In)
**Access**:
- All public pages
- Admin dashboard
- All management features

---

## Navigation Components

### Public Navbar
- **Logo**: Links to Home Page
- **Main Navigation**: Home, Shop, Reptiles, Care
- **Cart Icon**: Shows item count, links to Cart
- **User Menu**: 
  - If logged in: Profile, Orders, Logout
  - If not logged in: Login, Register

### Footer
- Links to care articles
- About section
- Social media links
- Contact information
- Legal links

### Dashboard Sidebar
- **Branding**: Logo
- **Navigation Items** with icons:
  - Ringkasan (Dashboard)
  - Manajemen Pengguna (Users)
  - Semua Produk (Products)
  - Tambah Produk (Add Product)
  - Kategori Produk (Categories)
  - Verifikasi Pembayaran (Payments) - with badge
  - Manajemen Pesanan (Orders)
  - Artikel Edukasi (Articles)
  - Laporan (Reports)
- **User Profile Section**: Avatar, name, role
- **Quick Actions**: View Store, Logout

### Breadcrumbs (Admin & Detail Pages)
- Shows navigation hierarchy
- Clickable links to parent pages
- Example: ReptiMart / Admin / Products / Edit

---

## Responsive Behavior

### Mobile (< 640px)
- Hamburger menu for navigation
- Slide-over sidebar in dashboard
- Stacked layouts
- Single column grids
- Collapsible filters
- Touch-friendly targets

### Tablet (640px - 1024px)
- Condensed navigation
- Partial sidebar visible
- Two-column grids
- Optimized product cards

### Desktop (> 1024px)
- Full horizontal navigation
- Persistent sidebar in dashboard
- Multi-column grids
- Hover effects and transitions
- Maximum content width constraints

---

## Interface States

### Loading States
- Skeleton screens for product grids
- Spinner overlays for actions
- Skeleton loaders for tables
- Progressive image loading

### Empty States
- Empty cart: CTA to browse products
- No orders: CTA to shop
- No search results: Message with suggestions
- No articles: Admin-only message

### Error States
- Form validation messages
- Network error fallbacks
- 404 page for unknown routes
- Image fallback handling

### Success States
- Toast notifications for actions
- Confirmation dialogs for destructive actions
- Success messages with next steps
- Email/SMS notifications (future)

---

## Keyboard Navigation

- Tab navigation through all interactive elements
- Focus indicators with clear visibility
- Enter key for form submission
- Escape key to close modals
- Arrow keys for dropdowns and selects

---

## Accessibility Features

- Semantic HTML structure
- ARIA labels for icons
- Alt text for images
- Focus management
- Color contrast compliance
- Screen reader friendly
- Keyboard-only navigation support

---

## Data Display Patterns

### Tables
- Sortable columns
- Pagination controls
- Row actions (edit, delete, view)
- Search and filter
- Status badges
- Responsive design

### Cards
- Grid layout with consistent spacing
- Image with aspect ratio
- Title and metadata
- Action buttons
- Status indicators
- Hover effects

### Forms
- Label descriptions
- Required field indicators
- Inline validation
- Error messages
- Success feedback
- Multi-step indicators

---

## Icons & Visual Language

- Lucide React icon library
- Consistent icon sizing (h-4 w-4, h-5 w-5)
- Color-coded status indicators
- Emoji sparingly for personality
- Minimal icon usage in navigation

---

## Color Usage

- **Primary**: Forest green for CTAs and highlights
- **Neutral**: Cream, off-white for backgrounds
- **Accent**: Sage for secondary elements
- **Status Colors**:
  - Green: Success, Active, Approved
  - Red: Error, Rejected, Critical
  - Yellow: Warning, Pending
  - Blue: Info, Processing
  - Gray: Inactive, Archived

---

## Typography Hierarchy

- **Display Font**: Custom serif for headings
- **Body Font**: System font stack
- **Sizes**: Tailwind scale (text-xs through text-6xl)
- **Weights**: Medium (500) and Semibold (600) for emphasis

---

## Component Patterns

### Button Variants
- Primary: High-emphasis actions
- Secondary: Lower-emphasis actions
- Ghost: Minimal, text-only
- Destructive: Red for dangerous actions
- Sizes: sm, md, lg

### Modal Patterns
- Full-screen overlay
- Centered content
- Close button (X or click outside)
- Prevent background scroll
- Focus trap

### Dropdown/Select
- Custom styled
- Keyboard accessible
- Searchable for long lists
- Multi-select option

### Toast Notifications
- Auto-dismiss after duration
- Stacking behavior
- Different styles for kinds
- Click to dismiss
- Positioned bottom-right

---

## Future Interface Considerations

- Dark mode toggle
- Wishlist functionality
- Comparison feature
- Advanced filters
- Saved payment methods
- Multi-language support
- Enhanced product viewer (3D/AR)
- Live chat support
- Review and rating system

---

## Testing Considerations

- E2E tests with Playwright
- Responsive viewport testing
- Cross-browser compatibility
- Accessibility audits
- Performance profiling
- Visual regression testing

---

## Interface Best Practices

1. **Consistency**: Maintain consistent patterns across pages
2. **Feedback**: Always acknowledge user actions
3. **Efficiency**: Minimize clicks to complete tasks
4. **Clarity**: Clear labels and instructions
5. **Forgiveness**: Easy to undo or correct errors
6. **Flexibility**: Multiple paths to complete tasks
7. **Memorability**: Intuitive, easy to remember interactions
