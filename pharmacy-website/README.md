# Pharmacy Website

A modern pharmacy e-commerce website built with Node.js, Express, MongoDB, and EJS.

## Features

- 🏥 Product catalog with categories (17+ products)
- 🛒 Shopping cart functionality
- 👤 User authentication (Register, Login, Logout)
- 👨‍💼 Admin panel for product management
- 📦 Order management and order history
- 👤 User profiles with address management
- 💳 Checkout system
- 💾 MongoDB database integration
- 🎨 Modern, responsive UI with Bootstrap
- 🔐 Session-based cart and authentication

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env` file in the root directory:
```
MONGO_URI=mongodb://127.0.0.1:27017/pharmacy-demo
SESSION_SECRET=your-secret-key-here
PORT=8000
```

3. Seed the database with products:
```bash
npm run seed
```

4. Create an admin user:
```bash
npm run create-admin <username> <email> <password>
```
Example:
```bash
npm run create-admin admin admin@pharmacy.com admin123
```

## Running the Application

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start on `http://localhost:8000` (or the PORT specified in your .env file).

## Project Structure

```
pharmacy-website/
├── models/
│   ├── Product.js          # Product model
│   ├── User.js             # User model
│   └── Order.js            # Order model
├── routes/
│   ├── products.js         # Product routes
│   ├── cart.js             # Cart routes
│   ├── auth.js             # Authentication routes
│   ├── admin.js            # Admin routes
│   ├── orders.js           # Order routes
│   └── profile.js          # Profile routes
├── middleware/
│   └── auth.js             # Authentication middleware
├── views/
│   ├── partials/
│   │   ├── header.ejs      # Header partial
│   │   └── footer.ejs      # Footer partial
│   ├── admin/
│   │   ├── dashboard.ejs   # Admin dashboard
│   │   └── product-form.ejs # Product form
│   ├── products.ejs        # Products listing
│   ├── product.ejs         # Single product
│   ├── cart.ejs            # Shopping cart
│   ├── login.ejs           # Login page
│   ├── register.ejs        # Register page
│   ├── profile.ejs         # User profile
│   ├── checkout.ejs        # Checkout page
│   ├── orders.ejs          # Order history
│   └── order-detail.ejs    # Order details
├── public/
│   ├── css/
│   │   └── style.css       # Custom styles
│   └── img/                # Product images
├── server.js               # Main server file
├── seed.js                 # Database seeder
├── create-admin.js         # Admin user creator
└── package.json
```

## Routes

### Public Routes
- `GET /` - Redirects to products page
- `GET /products` - Display all products
- `GET /product/:id` - Display single product
- `GET /cart` - Display shopping cart
- `POST /cart/add/:id` - Add item to cart
- `POST /cart/remove/:id` - Remove one quantity from cart
- `POST /cart/clear/:id` - Remove item completely from cart

### Authentication Routes
- `GET /login` - Login page
- `POST /login` - Login user
- `GET /register` - Register page
- `POST /register` - Register new user
- `POST /logout` - Logout user

### User Routes (Requires Login)
- `GET /profile` - User profile page
- `POST /profile` - Update profile
- `GET /orders` - Order history
- `GET /orders/:id` - Order details
- `GET /checkout` - Checkout page
- `POST /orders` - Create new order

### Admin Routes (Requires Admin)
- `GET /admin` - Admin dashboard
- `GET /admin/products/new` - Add new product form
- `POST /admin/products` - Create new product
- `GET /admin/products/:id/edit` - Edit product form
- `POST /admin/products/:id` - Update product
- `POST /admin/products/:id/delete` - Delete product

## Technologies Used

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **EJS** - Template engine
- **Bootstrap 5** - CSS framework
- **express-session** - Session management
- **connect-mongo** - MongoDB session store

## License

ISC

