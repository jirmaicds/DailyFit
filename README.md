# DailyFit

DailyFit is a mobile-first e-commerce demo web app for browsing and buying casual wear. It runs entirely in the browser using local `localStorage` data (no backend), making it easy to demo authentication, shopping, checkout, and order flows.

## Screenshots

Use the arrows or numbers to move through the carousel:

[1](#slide-1) · [2](#slide-2) · [3](#slide-3) · [4](#slide-4) · [5](#slide-5) · [6](#slide-6) · [7](#slide-7) · [8](#slide-8) · [9](#slide-9) · [10](#slide-10) · [11](#slide-11)

<a name="slide-1"></a>

**1 / 11 — Sign in** · [← Prev](#slide-11) · [Next →](#slide-2)

![Sign in](Asset/1.jpg)

<a name="slide-2"></a>

**2 / 11 — Home** · [← Prev](#slide-1) · [Next →](#slide-3)

![Home](Asset/2.jpg)

<a name="slide-3"></a>

**3 / 11 — Browse products** · [← Prev](#slide-2) · [Next →](#slide-4)

![Browse products](Asset/3.jpg)

<a name="slide-4"></a>

**4 / 11 — Product details** · [← Prev](#slide-3) · [Next →](#slide-5)

![Product details](Asset/4.jpg)

<a name="slide-5"></a>

**5 / 11 — My cart** · [← Prev](#slide-4) · [Next →](#slide-6)

![My cart](Asset/5.jpg)

<a name="slide-6"></a>

**6 / 11 — Delivery details** · [← Prev](#slide-5) · [Next →](#slide-7)

![Delivery details](Asset/6.jpg)

<a name="slide-7"></a>

**7 / 11 — Checkout details** · [← Prev](#slide-6) · [Next →](#slide-8)

![Checkout details](Asset/7.jpg)

<a name="slide-8"></a>

**8 / 11 — Checkout summary** · [← Prev](#slide-7) · [Next →](#slide-9)

![Checkout summary](Asset/8.jpg)

<a name="slide-9"></a>

**9 / 11 — Order placed** · [← Prev](#slide-8) · [Next →](#slide-10)

![Order placed](Asset/9.jpg)

<a name="slide-10"></a>

**10 / 11 — Profile** · [← Prev](#slide-9) · [Next →](#slide-11)

![Profile](Asset/10.jpg)

<a name="slide-11"></a>

**11 / 11 — Orders** · [← Prev](#slide-10) · [Next →](#slide-1)

![Orders](Asset/11.png)

[Back to slide 1](#slide-1)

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
│   └── 1.jpg - 11.png   # App screenshot carousel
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
