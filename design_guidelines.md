# Waste2Worth Design Guidelines (Compact)

## Design Principles & References

**Inspiration:** Airbnb (marketplace cards), Linear (clean typography), Instagram (community feed), DoorDash (logistics tracking)

**Core Values:**
1. Trust & Safety via verification badges and food safety indicators
2. Multi-role clarity without complexity
3. Actionable data driving user decisions
4. Visual celebration of community impact

---

## Typography

**Fonts (Google CDN):**
- **Inter** (400, 500, 600, 700): UI, body, data
- **Poppins** (600, 700): headings, metrics

**Scale:**
```
Hero/Dashboard: text-4xl font-bold (Poppins)
Section Headers: text-2xl font-semibold (Poppins)
Card Titles: text-lg font-semibold (Inter)
Body: text-base (Inter)
Labels: text-sm font-medium (Inter)
Captions: text-xs (Inter)
KPI Metrics: text-5xl font-bold (Poppins)
```

---

## Layout & Spacing

**Spacing Units:** 2, 4, 6, 8, 12, 16, 24
- Component padding: `p-4`, `p-6`
- Sections: `py-8`, `py-12`, `py-16`
- Grids: `gap-4`, `gap-6`

**Grid Patterns:**
```
Donation cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
KPI tiles: grid-cols-2 lg:grid-cols-4
Map/List split: 60/40 (desktop), toggle (mobile)
Forms: max-w-2xl single column
```

**Containers:**
- Dashboard: `max-w-7xl mx-auto px-6`
- Forms: `max-w-2xl mx-auto`
- Feed: `max-w-4xl mx-auto`

---

## Components

### Navigation
**Top Bar:** `h-16`, fixed, backdrop-blur-md
- Logo (left) → Role switcher (center) → Profile/Notifications (right)
- **Role Switcher:** Segmented control with icons (Donor: gift, NGO: building, Volunteer: truck, Admin: shield)
- Mobile: Hamburger menu

### Food Hub (Unified Feed)
**Sticky Filter Bar** (`h-20`):
- Tier toggles (1/2/3, color-coded)
- Distance slider (0-10km)
- Time remaining filter
- Food type (veg/non-veg checkboxes)
- Search input
- Grid/Map view toggle

### Donation Cards
**Structure:** `min-h-80`, `rounded-2xl`
- Image: 40% height (`aspect-video`), tier-colored gradient fallback
- Floating badges: Status (top-right), Tier (prominent)
- Content (`p-6`):
  - Title (`text-lg font-semibold`)
  - Quantity + veg/non-veg badges
  - Time countdown (color-coded: green <2hr, yellow 2-4hr, red >4hr)
  - Distance (map pin icon)
  - Donor name + verification checkmark
  - Pickup window (calendar + time)
- Full-width action button (role-aware)
- Hover: `scale-[1.02]` + shadow

### Map Integration
- Full-height with tier-colored markers
- Marker clusters, info popup with mini card
- "Navigate" → Google Maps
- Current location indicator + tier legend

### Forms

**Add Donation (5-step wizard):**
- Progress dots indicator
- Large drag-drop photo upload with preview grid
- Auto-tier suggestion (alert banner with explanation)
- Time picker with time-since indicator
- Icon-based storage method selection
- Address autocomplete + map preview
- "Quick Donate" for repeat donors
- Large submit button with loading state

**Claim Flow (Modal):**
- `backdrop-blur-sm` with slide-in animation
- Donation summary
- OTP display: Large monospace in bordered box
- Pickup ETA input
- Contact/terms checkboxes
- Dual buttons: "Confirm Claim" (primary), "Cancel" (secondary)

### Verification

**OTP/QR Interface:**
- Centered QR code (256x256px)
- OTP format: `XXX-XXX` with copy button
- Circular timer countdown
- Photo upload for proof (camera icon)
- "Verify Handover" button post-upload
- Success animation + receipt

**Trust Badges** (`w-5 h-5`, inline with names):
- NGO verified: Shield checkmark
- Food safety: Green checkmark
- Active volunteer: Star rating

### Impact Wall

**Feed Layout:** Masonry grid
- Header: Name + avatar + timestamp
- Impact photos (full-width, rounded)
- Impact text (emphasized): "Fed 25 people today"
- Donation reference link
- Engagement: Likes, comments, share
- Badges earned
- Infinite scroll with skeleton

**KPI Tiles** (`min-h-32`, `p-6`):
- Icon (colored circle, 32x32px)
- Number (`text-5xl font-bold`)
- Label (`text-sm`)
- Percentage change ("+12% this week")
- Subtle gradient background
- Sparkline trend chart

### Volunteer Tasks

**Task Cards:** Horizontal layout
- Map snapshot (left, 30%)
- Distance/ETA (top-right)
- Pickup/dropoff addresses with route
- Accept/Decline buttons
- Status stepper: Pickup → In Transit → Delivered
- "Navigate" button → Google Maps

**Delivery Tracking:**
- Horizontal stepper (desktop), vertical (mobile)
- Contextual "Mark Picked Up"/"Mark Delivered" buttons
- Photo upload for proof
- OTP entry with instant validation

### Analytics Dashboard

**Charts:**
- Donations over time: Line chart (tier breakdown)
- Top donors: Leaderboard with avatars
- Geographic heatmap
- Tier distribution: Donut chart

### Admin Panel

**Sidebar** (`w-64`, fixed, collapsible mobile):
- Sections: Dashboard, Listings, Users, NGO Verification, Logs, Settings
- Active state: Solid background + left border accent

**Data Tables:**
- Striped rows, sortable headers
- Action overflow menu (mobile)
- Bulk selection checkboxes
- Pagination: "X-Y of Z results"

**Verification Queue:**
- Card layout for pending NGOs
- Document thumbnails
- Approve/Reject with reason textarea
- Checklist with completion indicators

---

## Interactions

**Loading:**
- Skeleton screens: Pulsing gray rectangles
- Form submit: Inline spinner
- Uploads: Progress bar

**Animations (minimal):**
- Card hover: `scale-[1.02]` + shadow
- Page transitions: Fade
- Notifications: Slide-in toast (top-right)
- Success: Checkmark + confetti (major actions only)

**Toast Notifications:** 5s duration, progress bar
- Types: Success (✓), Error (✗), Info (i), Warning (!)
- Optional action button

---

## Images

**Dashboard:** NO hero image—use 3-tier routing illustration (custom graphic)

**Content:**
- Donation cards: User-uploaded food (`aspect-video`)
- Impact Wall: Distribution photos
- Profiles: Logos, avatars, team photos
- Admin: Scanned documents

**Placeholders:**
- Food: Tier-colored gradient + tier icon
- Profiles: Initial-based avatar (role color)
- Empty states: Illustration + helpful text

---

## Accessibility & Safety

**Food Safety:**
- Checklist modal on donation form (required)
- Time countdown timers (color-coded urgency)
- Disclaimer text (muted)
- Recommended pickup windows

**Accessibility:**
- Touch targets: 44px minimum
- Focus: Visible `ring-2` outline
- Labels: Always visible (no placeholder-only)
- Contrast: WCAG AA minimum
- Screen reader labels for icon buttons
- Full keyboard navigation

---

**Key Constraint:** Dashboard-first app—no traditional hero sections. Trust indicators and tier-based routing are central to all interfaces.