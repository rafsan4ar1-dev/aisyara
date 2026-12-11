# AISYARA website (baseline)

Elegant, dignified Muslim wear. Static site: plain HTML, CSS and JavaScript, no build step. Hosted on Cloudflare Pages.

## Pages
- `index.html` home: hero slideshow, collections, Fly Away spotlight, The Edit (switches to the sale edit while a sale is live), sadaqah promise, ALady Club signup
- `collection.html?c=sun-rising|fly-away|crystal|hijab` collection story, piece selector (one piece open at a time, or View all), gallery, colour/size, Add to bag, Buy now
- `shop.html` all products with collection filter, sale filter and price sorting
- `about.html` brand story, vision and mission, series, sadaqah promise, journey, ALady Club

## Editing
Everything sellable lives in `assets/js/data.js`:
- `AIS.products`: name, price (IDR), colours, sizes, images, description
- `AIS.sale`: occasional sales (11.11, 12.12, Ramadan...). Set the name, dates and percent off per product id (or `"*"` for everything). Outside the dates the site returns to full price automatically.
- `AIS.config.whatsapp`: the number orders are sent to (country code, no +). **Placeholder, replace before launch.**

Product photos are in `assets/img` (extracted from the 2023 catalogue).

## Checkout
The bag and checkout form send a formatted order to WhatsApp. To take card, QRIS and VA payments online, connect a gateway such as Midtrans or Xendit (Cloudflare Pages Functions can host the server part).
