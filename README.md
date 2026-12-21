<div align="center">

# Gebeya Store

**A 3D online marketplace for Ethiopia, where you walk into the store instead of scrolling a list.**

Clothing, shoes, bags, art and more. Every seller gets their own shop and one link to share.

[Live site](https://gebeya-store.vercel.app) · [Portfolio](https://haileyesus.vercel.app) · [Author on GitHub](https://github.com/haile-paa)

</div>

---

## What is Gebeya?

Gebeya (ገበያ) means *market* in Amharic. Gebeya Store is a marketplace where many independent sellers open their own shop, and buyers browse everything in one place.

Most online shops are a long grid of small photos. Gebeya opens as a **3D store room**. Clothes hang on a rail, shoes sit on a wall rack, bags stand on shelves and art hangs in a gallery. The visitor drags to look around, taps something and lands in the shops that sell it.

It is built for how people in Ethiopia really buy and sell: prices in **birr (ETB)**, payment by **Telebirr, CBE or bank transfer** with a screenshot as proof, **cash on delivery**, and **pickup or delivery** chosen per order.

---

## Screenshots

### Computer

| The 3D store | Clothing wall |
| :---: | :---: |
| ![3D store on computer](docs/screenshots/pc-store.png) | ![Clothing wall on computer](docs/screenshots/pc-clothing.png) |

| Art gallery beside the shoe wall | A seller's shop page |
| :---: | :---: |
| ![Art gallery on computer](docs/screenshots/pc-art-gallery.png) | ![Shop page on computer](docs/screenshots/pc-shop.png) |

| Product page | Cart |
| :---: | :---: |
| ![Product page on computer](docs/screenshots/pc-product.png) | ![Cart on computer](docs/screenshots/pc-cart.png) |

### Phone

<p align="center">
  <img src="docs/screenshots/phone-store.png" width="260" alt="3D store on phone">
</p>

---

## How it works

### For buyers

1. **Walk into the store.** The home page is a 3D room with four sections: Clothing, Shoes, Bags and Art. Drag to turn, or use the tabs at the bottom to jump to a section.
2. **Tap an item.** Tapping a hoodie, sneaker or painting opens the list of shops that sell that kind of product.
3. **Enter a shop.** Every shop has its own page. Clothing shops show their products hanging on a rail, and art shops open as a walk-through gallery.
4. **Look at the product in 3D.** Buyers rotate the item, pick a size and a colour, then add it to the cart.
5. **Check out.** Choose delivery or pickup, then choose how to pay. With Telebirr, CBE or a bank transfer, the buyer uploads a screenshot of the payment message. The buyer can also pay on delivery.
6. **Follow the order.** The *My orders* page shows each order moving from *Placed* to *Confirmed*, *On the way* and *Delivered*. If a payment is rejected, the buyer sees the seller's reason and can send a new proof.

### For sellers

1. **Open a shop** with a name, logo, city, delivery fee, pickup address and payment details, and get one link to share anywhere.
2. **Post products** with photos, price, discount, sizes, colours, stock and a category.
3. **Pick a 3D look.** Each product can use a ready-made 3D model (hoodie, T-shirt, jeans, jacket, sneaker, handbag and more) in the colours the seller chooses, or can turn the seller's own photo into a 3D cut-out.
4. **Manage orders** from the dashboard: check payment proofs, accept or reject them, and move each order from confirmed to delivered.
5. **Watch the numbers** on the dashboard overview.

---

## Features

### The 3D store
- A walkable room with a clothing rail, a shoe rack, a bag shelf and an art gallery
- Ready-made 3D products that take different colours, for example the same sneaker in red, blue and green
- Sections that glide into view from the bottom tabs, or by dragging
- Smooth on phones, with lighter models and fewer polygons

### Shops and products
- Ten shop types: clothing, shoes, bags, art, jewelry, electronics, beauty, hair, home and a general store
- Categories and size charts that fit each type (clothes, jeans, shoes, rings)
- Discounts shown as a percentage with the old price crossed out
- **Pre-order** badges for items that are not in stock yet
- A *Deals this week* section on the home page
- Product pages with a 3D viewer that buyers drag to rotate

### The art gallery
- Art shops open as a **virtual gallery room** where each piece hangs at its real size
- A small plaque under each piece shows the artist, year, medium and size
- Visitors walk along the walls with drag, scroll or arrow keys

### Orders and payment
- Delivery or pickup, chosen at checkout
- **Telebirr, CBE, bank transfer and cash on delivery**
- Upload a payment screenshot, the seller reviews it, then accepts or rejects it with a note
- Order and payment statuses are shown in plain language on both sides

### Seller dashboard
- Overview with shop statistics
- Product list, plus pages to add and edit products
- Orders with payment review and status updates
- Shop settings for logo, contact, delivery fee, pickup address and payment details

### Accounts
- Registration and login for buyers and sellers
- A buyer's cart, orders and order history stay with their account

---

## Built with

| Part | Technology |
| --- | --- |
| Website | Next.js and React |
| 3D | Three.js with React Three Fiber |
| Styling | Tailwind CSS |
| Server | Go |
| Database | MongoDB (including product and shop images) |
| Hosting | Vercel for the website, Render for the server |

3D models are prepared as compressed **GLB** files so a whole shelf of products loads quickly, even on a phone with a slow connection.

---

## Project layout

```
gebeya/
├── web/                 The website
│   ├── app/             Pages: store, browse, shops, product, cart,
│   │                    checkout, orders, seller dashboard, login
│   ├── components/      3D scenes, product cards, forms
│   ├── lib/             Shop types, 3D model list, helpers
│   └── public/
│       ├── models/      Ready-made 3D products (GLB)
│       └── gallery/     Pictures used in the art gallery
└── backend/             The server (Go)
    ├── handlers/        Accounts, products, shops, orders, uploads
    └── models/          Data shapes stored in MongoDB
```

---

## Roadmap

- More ready-made 3D products: dresses, trousers, bags, watches
- Amharic language for the whole site
- Order notifications for sellers
- Buyer reviews and ratings
- Shop search and filters by city

---

## About the author

Built by **Haileyesus Eyasu**, full-stack developer from Addis Ababa, Ethiopia.

- Portfolio: [haileyesus.vercel.app](https://haileyesus.vercel.app)
- GitHub: [haile-paa](https://github.com/haile-paa)
- LinkedIn: [Haileyesus Eyasu](https://linkedin.com/in/haileyesus-404795264)

---

<div align="center">

**Gebeya Store: walk in, look around, order.**

</div>
