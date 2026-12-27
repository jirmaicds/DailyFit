# DailyFit

DailyFit is a mobile-first e-commerce demo web app for browsing and buying casual wear. It runs entirely in the browser using local `localStorage` data (no backend), making it easy to demo authentication, shopping, checkout, and order flows.

## Screenshots

| Sign in | Home | Browse products |
| --- | --- | --- |
| ![Sign in](Asset/Screenshot_2026-12-17-19-40-58-30_db5781404c0d82fde20e29b897284562.jpg) | ![Home](Asset/Screenshot_2026-12-17-19-41-05-01_db5781404c0d82fde20e29b897284562.jpg) | ![Browse products](Asset/Screenshot_2026-12-17-19-42-42-64_db5781404c0d82fde20e29b897284562.jpg) |

| Product details | Reviews | My cart |
| --- | --- | --- |
| ![Product details](Asset/product-details.png) | ![Reviews](Asset/Screenshot_2026-12-17-21-00-09-92_db5781404c0d82fde20e29b897284562.jpg) | ![My cart](Asset/Screenshot_2026-12-17-19-50-06-65_db5781404c0d82fde20e29b897284562.jpg) |

| Checkout | Delivery details | Order placed |
| --- | --- | --- |
| ![Checkout](Asset/Screenshot_2026-12-17-19-51-20-35_db5781404c0d82fde20e29b897284562.jpg) | ![Delivery details](Asset/Screenshot_2026-12-17-19-50-45-30_db5781404c0d82fde20e29b897284562.jpg) | ![Order placed](Asset/Screenshot_2026-12-17-19-51-29-20_db5781404c0d82fde20e29b897284562.jpg) |

| Create account | Profile | Orders |
| --- | --- | --- |
| ![Create account](Asset/Screenshot_2026-12-17-19-42-17-21_db5781404c0d82fde20e29b897284562.jpg) | ![Profile](Asset/Screenshot_2026-12-17-19-52-04-44_db5781404c0d82fde20e29b897284562.jpg) | ![Orders](Asset/orders.png) |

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
│   └── *.png, *.jpg     # App screenshots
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
