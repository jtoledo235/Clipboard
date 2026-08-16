# Funnel Vision Website

A single self-contained website for Funnel Vision (funnel cake food truck, OKC).
Everything — layout, styling, and behavior — lives in one file: `index.html`.

## How to preview it

Double-click `index.html`. It opens in your default web browser and works
exactly as it will once it's live online — no install, no server needed.

## Before it's ready to launch

1. **Add real photos.** Search the file for `img-placeholder` (there's one
   in the Hero section). Replace each placeholder `<div>` with an
   `<img src="your-photo.jpg" alt="...">` tag, using your own food photos.
2. **Set your booking email.** Search the file for `REPLACE_WITH_EMAIL`
   (in the Book Us section) and swap it for the real email address you
   want booking requests sent to.
3. Optional: if you'd rather bookings land on a website instead of opening
   an email app, sign up free at formspree.io and follow the comment
   right above the `<form>` tag in the file.

## How to publish it

Any free static host works:
- **Netlify** — drag the `funnel-vision` folder onto netlify.com/drop.
- **GitHub Pages** — push this folder to a GitHub repo and enable Pages
  in the repo settings.

No build step, no dependencies — just the one HTML file.
