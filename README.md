# Gebeya marketplace

Multi-seller marketplace. Next.js + Tailwind + React Three Fiber on the front, Go (Gin) + MongoDB on the back.
Palette: cream, ink black, burnt orange only. No emoji anywhere; icons are Lucide.

## Run

Backend (Go 1.22+, MongoDB running locally)

    cd backend
    cp .env.example .env
    go mod tidy
    go run .

Frontend (Node 20+)

    cd web
    cp .env.example .env.local
    npm install
    npm run dev

Open http://localhost:3000. Register as a seller, set payment accounts in Shop settings, post a product, share the shop link.

## Commission (off by default)

In backend/.env:

    COMMISSION_ENABLED=false     # set true to switch on
    COMMISSION_PERCENT=5
    COMMISSION_FLAT=0

When on, the fee is stored on each order when it is marked delivered (services/commission.go) and the
seller dashboard shows the commission owed. When off, the code stays in place and every fee is 0.

## Flow

- Anyone can browse products and open a shop link (/s/<slug>) without an account.
- Ordering needs an account: checkout sends guests to register, then back.
- Checkout is per shop. Payment: Telebirr, CBE, other banks (buyer attaches screenshot and/or SMS text) or cash on delivery.
- Seller reviews proof in Dashboard > Orders: accept (order becomes confirmed) or reject with a reason; buyer can resubmit.
- Pre-order items skip the stock check. Delivery fee and free-delivery threshold come from each shop's settings.

## Notes

- Uploads (product photos, logos, payment screenshots) are saved to backend/uploads and served at /uploads. Use object storage (S3, R2) before real traffic, and keep payment proofs private.
- Money is float64 rounded to 2 decimals; fine for ETB at this scale.
- Rate limiting, email/SMS verification and an admin panel are not included yet.

## Shop types and 3D

- Sellers choose a shop type at sign-up (jewelry, human hair, shoes, clothing, electronics, bags, beauty, home, general). It sets the product categories, size sets and which premade 3D models are offered first. It can be changed in Shop settings.
- Product form, "3D view" section:
  - Premade model: stylised parametric models (phone, headphones, ring, necklace, bangle, watch, sneaker, t-shirt, handbag, hair bundle, gift box) that take the colours the seller picks. Buyers switch colour on the product page and the model changes with it. Models live in `web/components/models3d.js`; add one by adding a builder and an entry in `web/lib/presets.js`.
  - My photo: the background is removed in the seller's browser, the PNG is uploaded, and the product is shown as a rounded, shiny 3D piece (`web/lib/cutout.js`) that sways and can be dragged.
- The phone model is a generic Pro-style phone, not Apple's official model. For an exact device, use My photo, or add a licensed GLB file and load it with a GLTF loader in `Product3DScene.js`.
- Background removal loads `@imgly/background-removal` from a CDN at runtime (`web/lib/removeBackground.js`). It is AGPL-3.0, so check the licence before a commercial launch, or swap that one function for a hosted API or your own rembg service. This part could not be run in the build sandbox (no access to the model download), so test it once on your machine.

## Art gallery room

- Choose "Art gallery" as the shop type. The product form then asks for artist, medium, real width and height (cm), year and framed or unframed.
- `/s/<slug>/gallery` is a 3D hall: artworks hang on both walls at their real proportions with a plaque under each, an orange runner on the floor and the shop name on the far wall.
- Visitors drag to look around, scroll / arrow keys / on-screen buttons to walk, and click a piece to walk up to it and see the details card with a link to order. Works on phones (drag to look and walk).
- The seller dashboard shows the gallery link next to the shop link. The shop page for art shops opens with an "Enter the gallery" banner, and each artwork page has "See it in the gallery".
- The gallery shows up to 40 artworks (`MAX_ENTRIES` in `web/components/GalleryRoomScene.js`). Use a straight-on photo as the first image of each piece.

## Front page (3D store room)

The home page is a full-screen 3D room modelled on the inspiration video: "Walk in. Look around.", a floating menu pill (Store, Clothing, Shoes, Bags, Jewelry, more), a clothing rail with a store sign, a wire shelf for shoes, a wooden cubby for bags and a pegboard for jewelry.

- Drag to turn the room. Tap a wall tag, a pill, or the wall itself to walk up to it; drag sideways to slide along it.
- Each wall shows the newest real products of that shop type (`web/lib/storeWalls.js` sets the wall order, shop types and slots). Products with a transparent cut-out photo hang as objects, others as framed photos. Empty slots show stylised placeholder models until sellers fill the wall.
- The main navbar is hidden on the home page (the round menu button top-left replaces it). Deals, new arrivals, the seller banner and the footer sit below the room.
- The room keeps the site palette (cream, ink black, burnt orange) instead of the video's cool grey.
