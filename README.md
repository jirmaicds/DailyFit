# DailyFit

<p align="center">
  <strong>Your everyday style, delivered.</strong><br>
  A mobile-first shopping demo built with HTML, CSS, and vanilla JavaScript — no backend required.
</p>

> [!NOTE]
> DailyFit is a school project. Its purpose is to understand on how to create system but focused on having a user friendly UI and UX.

---

## App Preview

### Get started

<p align="center">
  <img src="Asset/1.jpg" alt="Sign in" width="200">
  <img src="Asset/2.jpg" alt="Home" width="200">
  <img src="Asset/3.jpg" alt="Browse products" width="200">
</p>
<p align="center"><em>Sign in · Home · Browse products</em></p>

### Browse &amp; add to cart

<p align="center">
  <img src="Asset/4.jpg" alt="Product details" width="200">
  <img src="Asset/5.jpg" alt="My cart" width="200">
  <img src="Asset/6.jpg" alt="Delivery details" width="200">
</p>
<p align="center"><em>Product details · My cart · Delivery details</em></p>

### Checkout

<p align="center">
  <img src="Asset/7.jpg" alt="Checkout details" width="200">
  <img src="Asset/8.jpg" alt="Checkout summary" width="200">
  <img src="Asset/9.jpg" alt="Order placed" width="200">
</p>
<p align="center"><em>Checkout details · Order summary · Order placed</em></p>

### Account &amp; orders

<p align="center">
  <img src="Asset/10.jpg" alt="Profile" width="200">
</p>
<p align="center"><em>Profile</em></p>

<p align="center">
  <img src="Asset/11.png" alt="My orders" width="520">
</p>
<p align="center"><em>My Orders — To Ship, To Receive, To Review, and Returns</em></p>

---

## Features

- **Local demo auth**: email-first sign-in, local registration, and a demo account.
- **Product catalog**: browse products, search/filter, and open product details.
- **Shopping flow**: add to cart, buy now, checkout, and save delivery details.
- **Wishlist**: save products and reopen them from the wishlist.
- **Orders**: track orders across `To Ship`, `To Receive`, `To Review`, and `Returns` tabs.
- **Reviews**: view shopper reviews on products and submit a review from completed orders.
- **Mobile UI**: bottom navigation (Home, Cart, Profile) and app-style screens.

## Demo Account

- **Email:** `demo@dailyfit.com`
- **Password:** `demo123`

## Tech Stack

- HTML
- CSS
- Vanilla JavaScript
- Browser `localStorage` for demo data persistence

## Project Structure

```text
DailyFit/
├── Asset/
│   ├── products/        # Product images used by the app
│   └── 1.jpg - 11.png   # App screenshots
├── app.js               # App logic and localStorage data handling
├── index.html           # App markup
├── style.css            # Styling
├── dailyfit-logo.png
├── dailyfit-logo.svg
└── DailyFit.apk
```

## Run Locally

This is a static web app, so you can run it with any simple static server.

### Option 1: Open directly
Open `index.html` in your browser.

### Option 2: VS Code Live Server
1. Open the folder in VS Code.
2. Run the project with the Live Server extension.

## Notes

- This project is a **demo/prototype** and does not use a real backend or payment provider.
- App data is stored in your browser's localStorage:
  - `dailyfit_db_v1`
  - `dailyfit_session_v1`
  - `dailyfit_reviews_v1`
