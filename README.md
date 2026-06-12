# The Khans' 🏡
**A private, photo-first family website for The Khan family.**

A fully static HTML/CSS/JS website — no frameworks, no backend, no build tools. Just open `index.html` and it works.

---

## Project Structure

```
the-khans/
│
├── index.html               ← Entry: loading screen + welcome/name screen
├── home.html                ← Main home page (greeting + family tree + feed)
├── gallery.html             ← Full photo gallery with filters & lightbox
│
├── css/
│   ├── global.css           ← Design tokens, resets, shared utility classes
│   ├── animations.css       ← All keyframe animations & transitions
│   ├── welcome.css          ← Loading screen + welcome/entry screen styles
│   ├── home.css             ← Home page styles (greeting, tree, feed sections)
│   └── gallery.css          ← Gallery grid, filters, lightbox styles
│
├── js/
│   ├── welcome.js           ← Loading progress, name capture, greeting logic
│   ├── home.js              ← Greeting display, family tree canvas renderer
│   ├── gallery.js           ← Photo grid render, filters, lightbox, download
│   ├── familyTree.js        ← Interactive canvas family tree (pan/zoom/hover)
│   └── utils.js             ← Shared helpers (dates, session storage, DOM utils)
│
├── data/
│   ├── family.json          ← ⭐ Family tree members data — edit this
│   └── photos.json          ← ⭐ Photo metadata — edit this to add photos
│
├── photos/
│   ├── originals/           ← Full-resolution photos (for download)
│   ├── display/             ← Medium-res versions (800–1200px, for lightbox)
│   └── thumbnails/          ← Low-res thumbnails (400–500px, for gallery grid)
│
├── assets/
│   └── icons/               ← PWA icons (192×192, 512×512)
│
├── family-tree.jpeg         ← Static family tree image (fallback / shareable)
├── family-tree.png          ← Static family tree image (transparent background)
└── README.md                ← This file
```

---

## Getting Started

### 1. Open locally
No server required. Just open `index.html` in any browser:
```
Double-click index.html
```
Or with VS Code's **Go Live** extension (already installed — see taskbar).

### 2. Add your photos
1. Drop originals into `photos/originals/`
2. Create display-size versions (800px wide) → `photos/display/`
3. Create thumbnails (400px wide) → `photos/thumbnails/`
4. Add an entry for each photo in `data/photos.json`

### 3. Update family data
Edit `data/family.json` to add, remove, or update family members. The family tree and directory both read from this file.

---

## How to Add Photos (`data/photos.json`)

```json
{
  "id": 13,
  "title": "Eid 2024",
  "caption": "The whole family at Nana's house. Nani made her famous sheer khurma.",
  "date": "April 2024",
  "tag": "celebrations",
  "thumb": "photos/thumbnails/eid-2024.jpg",
  "display": "photos/display/eid-2024.jpg",
  "original": "photos/originals/eid-2024.jpg"
}
```

**Tags available:** `family` · `celebrations` · `travel` · `milestones`

**Size hints** (controls masonry emphasis):
- `"size": "normal"` — standard card
- `"size": "tall"` — portrait emphasis (spans 2 rows)
- `"size": "wide"` — landscape emphasis (spans 2 columns)

---

## How to Add Family Members (`data/family.json`)

```json
{
  "id": "zayan",
  "name": "Zayan Khan",
  "relation": "Cousin",
  "born": 2004,
  "note": "Always up for an adventure.",
  "parentIds": ["uncle1", "aunt1"],
  "spouseId": null
}
```

- `parentIds: []` → root member (grandparent level)
- `parentIds: ["dad", "mom"]` → child of those members
- `spouseId` → links two members with a dashed spouse line on the tree

---

## Photo Best Practices

### Three-tier image strategy
The site uses **three copies** of every photo for performance + quality:

| Folder | Size | Format | Purpose |
|--------|------|--------|---------|
| `thumbnails/` | ~400px wide | JPEG 70% | Gallery grid (fast load) |
| `display/` | ~900px wide | JPEG 80% | Lightbox viewer |
| `originals/` | Full resolution | JPEG/PNG original | Download button |

### Batch thumbnail generation (recommended tool: Sharp CLI)
```bash
npm install -g sharp-cli

# Make thumbnails (400px wide)
sharp -i photos/originals/*.jpg -o photos/thumbnails/ resize 400

# Make display versions (900px wide)
sharp -i photos/originals/*.jpg -o photos/display/ resize 900
```

Alternative free tools: [Squoosh.app](https://squoosh.app) (drag & drop, excellent quality).

### File naming convention
Use consistent, descriptive names for easy management:
```
YYYY_event-name_NNN.jpg

Examples:
  2024_eid-celebration_001.jpg
  2023_goa-trip_015.jpg
  2022_nana-anniversary_003.jpg
```

---

## Page Flow

```
index.html
  │
  ├── Loading screen animates (progress bar + pulse dots)
  │
  └── Welcome screen appears
        │
        ├── User enters their name
        │
        └── Greeting generated → saved to sessionStorage
              │
              └── home.html
                    │
                    ├── Greeting hero: "Good afternoon, Aleeza!"
                    ├── Interactive family tree (canvas, pan/zoom)
                    └── Recent photos feed
                              │
                              └── gallery.html
                                    ├── Masonry photo grid
                                    ├── Tag filters (All · Family · Celebrations · Travel · Milestones)
                                    ├── Lightbox with prev/next navigation
                                    └── Download original button
```

---

## Deployment

### Option 1: GitHub Pages (Free, Recommended)
```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/yourusername/the-khans.git
git push -u origin main
```
Then: GitHub repo → **Settings → Pages → Source: main branch**

Live at: `https://yourusername.github.io/the-khans/`

### Option 2: Netlify (Free + Password Protection)
1. Go to [netlify.com](https://netlify.com) → **New site → Import from GitHub**
2. Select repo → Deploy (zero config needed for static sites)
3. For privacy: **Site configuration → Access control → Password protection**

Netlify is the best option for keeping the site private to family only without building a login system.

### Option 3: Drag & Drop (Easiest)
Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag the entire `the-khans/` folder onto the page. Instant live URL, no account needed.

---

## Performance Checklist

- [ ] All photos have entries in `data/photos.json`
- [ ] Thumbnails are under 100KB each
- [ ] Display images are under 400KB each
- [ ] Run Lighthouse (Chrome DevTools → Lighthouse) — target 80+ Performance
- [ ] Test on mobile (check Chrome DevTools device emulation)
- [ ] Test on slow 3G (Chrome DevTools → Network → Slow 3G)
- [ ] All images have descriptive `alt` text in `photos.json`

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Markup | HTML5 | Semantic, accessible |
| Styling | CSS3 (vanilla) | No build tools, easy to edit |
| Interactivity | JavaScript (vanilla) | No framework dependencies |
| Family Tree | Canvas API | Interactive pan/zoom/hover |
| Data | JSON files | Edit without touching HTML |
| Hosting | GitHub Pages / Netlify | Free, fast, zero maintenance |

No npm. No build step. No React. Just files — open and it works.

---

## Browser Support

Works in all modern browsers: Chrome, Firefox, Safari, Edge.
Requires JavaScript enabled.

---

*The Khans' — Private · Secure · Made with love for the family* ❤️

<!-- THE ROOT FOLDER — the-khans/
This is your main project folder. Everything lives inside here. When you deploy to Netlify, you upload this entire folder. Nothing should sit outside this folder.

THE THREE HTML FILES
index.html — This is your welcome page. It is the first thing anyone sees when they type your website URL. It has a name input field. The visitor types their name and clicks enter. Their name gets saved in the browser memory. Then they get redirected to home.html automatically.
home.html — This is your main home page. When someone arrives here from index.html, the page reads the saved name from browser memory and greets them. If someone saved "Aleeza" on the welcome page, this page will say "Good afternoon, Aleeza". This page also has the navigation bar to go to the gallery, and it will have the family tree below the greeting.
gallery.html — This is your photo gallery page. All your family photos are displayed here in a masonry grid layout. You can click any photo to open it full screen. You can download the full resolution version. You can filter photos by year, by event, or by who is in the photo.

THE CSS FOLDER
This folder contains all the styling files. CSS is what makes your website look good — colors, fonts, spacing, layout, everything visual.
global.css — This is the foundation. It defines your color variables like the deep green and royal gold so you only define them once and use them everywhere. It also imports your Google Fonts (Cormorant Garamond, Cinzel, Raleway) and does a CSS reset so all browsers display consistently. Every other CSS file depends on this one.
welcome.css — Contains only the styles for index.html. The full screen green background, the centered card, the input field styling, the animated submit button, the logo positioning.
home.css — Contains only the styles for home.html. The header with the logo and navigation, the greeting hero section, the family tree container area, the recent photos strip, the footer.
gallery.css — Contains only the styles for gallery.html. The masonry grid, the filter bar, the photo hover effects, the lightbox overlay, the download button, the caption display.
animations.css — Contains all the CSS keyframe animations used across all pages. The fade in effects, the slide up entrances, the pulsing gold loader, the photo hover zoom. Keeping all animations in one file means you never repeat yourself.

THE JS FOLDER
This folder contains all the JavaScript files. JS is what makes your website interactive and dynamic.
welcome.js — When the visitor types their name and clicks the button, this file handles everything. It reads what they typed, checks it is not empty, saves it to localStorage (browser memory that persists until cleared), and then smoothly fades out the page and redirects to home.html.
home.js — This file runs when home.html loads. It reads the saved name from localStorage. It checks what time of day it is and picks the right greeting — Good morning before 12, Good afternoon from 12 to 5, Good evening from 5 to 9, Good night after 9. It then displays the personalised greeting with an animation. It also calls familyTree.js to draw the tree and loads the 6 most recent featured photos from photos.json to show in the preview strip.
gallery.js — This is your biggest and most important JS file. It reads photos.json and builds the entire photo grid. It uses Intersection Observer so photos only load when they scroll into view (this is how you handle thousands of photos without the page being slow). It handles the lightbox when you click a photo. It handles keyboard navigation in the lightbox using left and right arrow keys. It handles the download button to serve the original full resolution file. It handles filtering by year, event, and person.
familyTree.js — This file reads family.json and draws an interactive SVG family tree on the home page. Each family member is a circle node with their name. Lines connect parents to children and spouses to each other. You can click any node to see a small popup with their photo and details. You can zoom in and out and drag the tree around.
utils.js — This is a shared helper file. It contains small reusable functions that multiple pages need. Things like the greeting generator function, date formatting, getting the name from localStorage, and any other small utility that more than one page uses. Instead of copying the same code into multiple files, you write it once here and call it from anywhere.

THE PHOTOS FOLDER
This is where all your actual photo files live. It is split into three subfolders and this is very important to understand.
originals/ — Your full resolution photos exactly as they came from your camera or phone. You never touch these. You never modify them. You never display them directly on the website. They are your archive. When someone clicks the download button in the gallery, they get this file. Store your best quality here.
display/ — These are compressed copies of the originals, resized to 1200 pixels wide. This is what shows in the lightbox when someone clicks a photo for a full screen view. A good 1200px WebP file is around 100 to 200 KB. The same photo at original quality from a modern phone is 4 to 8 MB. You cannot load 4MB per photo on a web page without it being painfully slow. Use squoosh.app to create these.
thumbnails/ — These are tiny compressed copies resized to 400 pixels wide. This is what shows in the main gallery grid. A good thumbnail WebP file is around 15 to 30 KB. This is why thousands of photos can load quickly — you are only loading tiny previews until someone actually clicks one. Use squoosh.app to create these too.
The critical rule is that all three versions of the same photo must have exactly the same filename. If the original is 2024-eid-001.jpg then the display version is also 2024-eid-001.jpg inside the display folder and the thumbnail is also 2024-eid-001.jpg inside the thumbnails folder. This is how the JavaScript knows which files belong together.

THE DATA FOLDER
This folder contains your JSON files. JSON is just a structured text format. Think of it as your website's database but in plain text files.
photos.json — This is your photo database. Every photo on your website has one entry in this file. Each entry contains the filename, the caption, an array of people who are in the photo, the year, the event name, the date, the location, and whether it should be featured on the home page. You never need to touch HTML or JS to add a new photo. You just add the photo files to the three photo folders and add one entry to this JSON file.
family.json — This is your family tree data. Each person in the tree has an entry with their id, their name, their parent's id, their photo URL, and their birth year. The familyTree.js file reads this and draws the connections automatically. To add a new family member to the tree you just add one entry to this file.

THE ASSETS FOLDER
This folder contains supporting files that are not photos.
icons/ — Contains your website favicon (the tiny icon that shows in the browser tab), a 32px version for various uses, and the apple-touch-icon which is the icon that appears when someone adds your website to their iPhone home screen.
images/ — Contains your logo as an SVG file, a white version of the logo for use on dark backgrounds, the Islamic geometric background pattern as an SVG, and the ornamental divider SVG with the gold diamond shapes.

THE .HTACCESS FILE
This file is only needed if you host on an Apache web server like Hostinger or GoDaddy shared hosting. It contains server rules. For example it can redirect http to https, redirect www to non-www, set correct file types for WebP images, and handle 404 errors gracefully. If you deploy to Netlify or Vercel you do not need this file at all — they handle all of that automatically. -->