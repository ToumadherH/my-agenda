# MyAgenda – Design System & Screen Specifications

> **Source of Truth:** Stitch Project `projects/14305757483889115152` ("MyAgenda Productivity App UI/UX")  
> **Aesthetic Direction:** Warm Editorial Minimalism, Baby-Pink & Rose Quartz tones, tactile mobile ergonomics, high-agency personal productivity.

---

## 1. Design System Foundations

### 1.1 Brand & Aesthetic Philosophy
- **Warm Editorial Minimalism:** Built on an ultra-soft porcelain canvas (`#FFF8F9`) layered with powder-pink and rose-quartz accents (`#E8A1B5`, `#F8E1E8`).
- **Architectural Rigor:** Strictly no cartoonish elements, emojis, or decorative clutter. Information density and visual hierarchy are maintained through typography, subtle hairline borders (`#F0E3E7`), and balanced negative space.
- **Iconography:** Precision stroke iconography via Google Material Symbols Outlined (weight 300, 20–24px, terminal roundness).

---

### 1.2 Color Palette & Roles

| Token | Hex Value | Role & Usage |
|:---|:---|:---|
| `surface` / `background` | `#FFF8F9` | App canvas base background across all screens |
| `surface-container-lowest` | `#FFFFFF` | Primary card background, active input fields, bottom sheet canvas |
| `surface-container-low` | `#FFF0F6` | Inactive tabs, calendar inactive pills, secondary cards |
| `surface-container` | `#FEE8F2` | Segmented control track, subtle chip backgrounds, tag containers |
| `surface-container-high` | `#F8E2ED` | Avatar backgrounds, badge elevations |
| `surface-container-highest` | `#F2DDE7` | Hover states, higher contrast chip tags |
| `primary` | `#874D5F` | Deep rose-quartz tint, primary text accent, active toggle switch track |
| `primary-container` | `#E8A1B5` | Signature brand rose; primary CTAs, active segmented indicators, highlighted dates, task checkboxes |
| `on-primary` | `#FFFFFF` | Text/icons on top of primary and primary-container |
| `on-primary-fixed-variant`| `#6B3647` | Deep wine text for buttons and tags on light pink containers |
| `secondary` | `#6B5A60` | Slate mauve; secondary buttons, body secondary text, subheaders |
| `secondary-container` | `#F4DDE4` | High-priority tag backgrounds, today badge backgrounds |
| `on-secondary-container` | `#716066` | Label text inside secondary containers |
| `tertiary` | `#44664B` | Subtle sage green for positive completion states and streaks |
| `tertiary-container` | `#98BE9E` | Completed milestone pill backgrounds |
| `on-surface` | `#24181F` | Deep plum charcoal; primary headings, task titles, high-contrast readable text |
| `on-surface-variant` | `#514346` | Secondary body text, timestamps, subtitles |
| `outline` | `#837376` | Muted slate; inactive navigation tabs, time labels, subtle icons |
| `outline-variant` | `#D5C2C5` | Subtle dividers, inactive dot indicators, unselected checkboxes |
| `border-subtle` | `#F0E3E7` | Hairline border stroke on cards and top/bottom nav rails |

---

### 1.3 Typography

Primary system font: **Nunito Sans**  
Display brandmark font: **Caveat** (strictly reserved for the `"MyAgenda"` top logotype)

| Style Token | Font Family | Size | Weight | Line Height | Tracking | Usage |
|:---|:---|:---|:---|:---|:---|:---|
| `display-brand` | Caveat | 32px / 44px | 600 | 38px / 48px | Normal | Logotype "MyAgenda" in headers |
| `headline-lg` | Nunito Sans | 26px | 700 | 32px | -0.02em | Modal titles, large statistics (e.g. "42", "6") |
| `headline-md` | Nunito Sans | 20px | 600 | 26px | -0.01em | Screen headers, greeting ("Good morning, Sarah") |
| `headline-sm` | Nunito Sans | 16px | 600 | 22px | Normal | Card titles, event titles, section headers |
| `body-lg` | Nunito Sans | 16px | 400 | 24px | Normal | Extended editorial text, journal reading |
| `body-md` | Nunito Sans | 14px | 400 | 20px | Normal | Task titles, input text, descriptions |
| `body-sm` | Nunito Sans | 12px | 400 | 16px | Normal | Timestamps, secondary metadata, sub-labels |
| `label-lg` | Nunito Sans | 14px | 600 | 18px | 0.01em | Primary button labels, tab text |
| `label-md` | Nunito Sans | 12px | 600 | 16px | 0.02em | Filter chip text, form field labels |
| `label-caps` | Nunito Sans | 10px | 700 | 12px | 0.08em | Uppercase day names (MON, TUE), category badges, status tags |

---

### 1.4 Spacing & Radii

- **Base Rhythm:** 4px / 8px grid
- **Screen Margin (`px-margin`):** `1.25rem` (20px)
- **Gutters & Spacing Tokens:**
  - `space-xs`: `0.25rem` (4px)
  - `space-sm`: `0.5rem` (8px)
  - `space-md`: `0.875rem` (14px)
  - `space-lg`: `1.25rem` (20px)
  - `space-xl`: `2.0rem` (32px)
- **Corner Radii:**
  - Card & Container: `0.75rem` (12px / `rounded-xl`)
  - Buttons & Inputs: `0.625rem` – `0.75rem` (10px–12px)
  - Date & Filter Pills: `9999px` (`rounded-full`)
  - Checkboxes: `0.375rem` (6px / `rounded-md`)

---

### 1.5 Shared Navigation Architecture

#### 1. Top Application Bar
- Height: 64px (`h-16`)
- Fixed at top with safe-area support (`pt-safe`)
- Background: `bg-surface/80 backdrop-blur-xl`
- Left: Screen title / Back button (`arrow_back_ios_new` on sub-screens like Profile)
- Center: Brandmark `"MyAgenda"` in `font-display-brand` (Caveat 32px)
- Right: Avatar bubble (32x32px or 40x40px with initials or user profile trigger)

#### 2. Bottom Tab Navigation Bar
- Height: 64px (`h-16`) with safe-area inset (`pb-safe`)
- Fixed at bottom with `bg-surface-container-lowest/95 backdrop-blur-xl` and border `border-t border-[#F0E3E7]`
- 4 Primary Tabs (accessible across all main app states):
  1. **Home:** `home` icon | Label: `HOME`
  2. **Calendar:** `calendar_today` icon | Label: `CALENDAR`
  3. **To-Do:** `check_circle` icon | Label: `TO-DO`
  4. **Journal:** `book_2` icon | Label: `JOURNAL`
- Active Tab state: Text & Icon in `text-primary` (`#874D5F` or `#E8A1B5`), bold label
- Inactive Tab state: Text & Icon in `text-outline` (`#837376`)

---

## 2. Screen-by-Screen Specifications

### Screen 1: Welcome (`08801c5c33fa49e699a38afeb8c4378a`)
- **Shell:** Mobile Blank (`mobile_blank`), 390 x 884 pt
- **Header:**
  - Tag pill: `Mindful Rhythm` with pulsing indicator dot
  - Display logo: `MyAgenda` (`font-display-brand` 44px)
- **Centerpiece:**
  - Soft animated aura SVG (pulsing pebble gradient `#F8E1E8` to `#E8A1B5` with orbit dashed ring)
  - Primary headline: `"A little space for your everyday."` (`font-headline-sm`)
  - Subtitle: `"Organize your days, your way."` (`font-body-md` in `text-secondary`)
  - 3-dot cadence indicator bar (active elongated pill + 2 muted dots)
- **Footer Actions:**
  - Primary CTA button: `"Get Started"` (`bg-primary-container text-on-primary rounded-xl h-12`) with trailing `arrow_forward` icon
  - Secondary CTA button: `"Log In"` (`bg-surface-container-lowest text-secondary rounded-xl h-12`)
  - Bottom caption: `"Tactile Simplicity • Private by Design"` (`label-caps`)

---

### Screen 2: Authentication (`15d85bce060549e39237bb0630ae674d`)
- **Shell:** Mobile Blank (`mobile_blank`), 390 x 884 pt
- **Header:**
  - Calendar glyph icon badge (48x48px circle in `bg-surface-container`)
  - Brandmark `"MyAgenda"` + subtitle `"Intentional planning for mindful days"`
- **Segmented Control Switcher:**
  - Sliding pill background (`#E8A1B5`) transitioning between `"Sign Up"` and `"Log In"`
- **Sign Up Form Panel:**
  - Inputs: Full Name, Email Address, Password, Confirm Password (all with rounded-xl, 46px height, trailing show/hide visibility toggle on passwords)
  - Helper note: `"Passwords must match and contain at least 8 characters"`
  - CTA Button: `"Create Account"` (`bg-primary-container`)
  - Alternate link: `"Already have an account? Log In"`
- **Log In Form Panel:**
  - Inputs: Email Address, Password
  - Sub-actions: `"Forgot Password?"` link
  - CTA Button: `"Log In"` (`bg-primary-container`)
  - Alternate link: `"Don't have an account? Sign Up"`
- **Trust Banner:**
  - End-to-End Encrypted Agendas callout card (`bg-surface-container-low`) with lock icon

---

### Screen 3: Home Dashboard (`9098958db28b4fa29f76fafdf27dbc0e`)
- **Shell:** Mobile Tab (`mobile_tab`), 390 x 940 pt
- **Top Greeting Section:**
  - Date stamp: `Wednesday, October 24` (`font-body-sm text-outline`)
  - Greeting: `"Good morning, Sarah"` (`font-headline-md`)
  - Avatar badge with initials `"SJ"` linking to Profile
- **Weekly Calendar Strip (7 Days):**
  - Month heading: `"October 2024"` with `chevron_left` / `chevron_right` controls and `"View Full Calendar"` shortcut
  - 7-day pill columns (Mon–Sun); active selected day highlighted in solid `#E8A1B5` (`text-on-primary`) with an indicator dot
- **Selected Day's Events List:**
  - Section title: `"Events for Oct 24"` with count badge (`2 scheduled`) and `"+ Add Event"` action
  - Event cards with left vertical accent stripe (`w-1.5` in `#E8A1B5` or secondary tint), title, time range, edit/delete actions
- **Today's Tasks Summary:**
  - Counter: `"2 of 4 completed"` with an animated progress bar track (`bg-secondary-container` filled by `#E8A1B5`)
  - Task items with custom rounded-md checkboxes, strikethrough animation on completion, priority badges (`High`, `Med`, deadline time)
- **Daily Thought Card:**
  - `"Daily Thought"` label + quote: *"Small steps still move you forward."* in `font-display-brand`
- **Navigation:** Persistent bottom 4-tab bar (Home active)

---

### Screen 4: Calendar (`931b6b47364e4d548c8a75fcc4a13563`)
- **Shell:** Mobile Tab (`mobile_tab`), 390 x 884 pt
- **View Switcher:**
  - Segmented control: `Month` (active), `Week`, `Day`
- **Month Header & Navigation:**
  - Month/Year title (e.g. `October 2024`), `"Today"` pill button, previous/next chevron buttons
- **7x5 Monthly Calendar Matrix:**
  - Column headers: `S M T W T F S`
  - Date cells with event presence dots (e.g. Oct 8, 22, 28)
  - Selected day circle highlight (solid `#E8A1B5` circle with white text)
- **Schedule Section:**
  - Header: `"Schedule · Wednesday, Oct 24"` + `"+ Add Event"` button
  - Event Cards: Time badge, category pill (`Work`, `Design`, `Personal`), event title, location / meeting provider (`Video Call · Google Meet`)
  - "Focus of the Day" micro-card
- **Quick-Add Event Bottom Sheet Modal:**
  - Title input, Start Time & End Time inputs, Category selection pills (`Work`, `Personal`, `Meeting`), Cancel & `"Save Event"` actions
- **Navigation:** Persistent bottom 4-tab bar (Calendar active)

---

### Screen 5: To-Do List (`99515d563e384ec88c28f97b43fe5033`)
- **Shell:** Mobile Tab (`mobile_tab`), 390 x 1122 pt
- **Header & Title:**
  - Action Center header: `"My Tasks"`, date stamp, `"4 Active"` counter
- **Horizontal Week Scroller:**
  - Horizontal swipeable date buttons with day name and date number
- **Daily Momentum Card:**
  - Progress percentage badge (e.g. `50%`), task summary (`2 of 4 tasks completed today`), progress bar track
- **Filter Pills:**
  - Segmented pills: `Today (4)` [active], `Upcoming (6)`, `Completed (12)`
- **Task Sections:**
  - **Section 1: Today** (e.g. wireframe sign-off, art supplies, journal reflection, dentist checkup) with priority tags (`High Priority`, `Med Priority`), due times, interactive checkboxes
  - **Section 2: Upcoming • Tomorrow** (future scheduled tasks)
- **Floating / Bottom Action:**
  - Centered primary CTA button: `"+ Add New Task"` (`bg-primary-container text-on-primary`)
- **Navigation:** Persistent bottom 4-tab bar (To-Do active)

---

### Screen 6: Journal (`06ad5baa61684472b5357929e56a05fe` / `b49b94214ccc4197b33f704c218830fe`)
- **Shell:** Mobile Tab (`mobile_tab`), 390 x 1027 pt
- **Header & Actions:**
  - Title: `"My Journal"` (`Reflections & Thoughts`)
  - Primary Action: `"+ New Entry"` button
- **Stats & Mood Streak Summary (3-Column Grid):**
  - Total entries counter (e.g. `42 entries`)
  - Current streak counter (e.g. `6 days` in `text-primary`)
  - Dominant mood badge (e.g. `Calm`)
- **Horizontal Mood Filter Bar:**
  - Filter pills (strictly clean text, no emojis): `All`, `Calm`, `Grateful`, `Happy`, `Excited`, `Tired`, `Sad`
- **Reverse Chronological Journal Entries List:**
  - Entry card: Timestamp (`Oct 24, 2024 · 08:15 AM`), mood tag pill, title (`A Quiet Wednesday Morning`), snippet text with line-clamp, read-time indicator, `"Read more"` chevron action
  - Daily Prompt Card: Mindful quote (e.g. *“Clarity comes from what you eliminate, not what you accumulate.”*)
- **New Entry Slide-Up Drawer / Modal:**
  - Drag handle bar
  - Mood selector pills: `Calm`, `Happy`, `Grateful`, `Excited`, `Tired`, `Sad`
  - Entry Title input (`placeholder="E.g. Morning quietude..."`)
  - Thought Flow textarea (`rows="4"`, clean minimal border)
  - Action Button: `"Save Journal Entry"` (`bg-primary-container`)
- **Navigation:** Persistent bottom 4-tab bar (Journal active)

---

### Screen 7: Profile (`a91062b3e91e43b98c8d7104d164761b`)
- **Shell:** Mobile Stack (`mobile_stack`), 390 x 1196 pt
- **Header:**
  - Top navigation bar with Back button (`arrow_back_ios_new`), screen title `"Profile"`, avatar glyph
  - Brand logotype `"MyAgenda"` centered below
- **User Profile Card:**
  - Circular avatar (80x80px in `bg-secondary-container`) with initials `"SJ"` and camera icon button
  - User name (`Sarah Jenkins`), email (`sarah.jenkins@example.com`)
  - Status pill: `"Pro Subscriber"`
  - Action: `"Edit Profile"` button
- **Quick Productivity Insights:**
  - `"Weekly Flow"` banner with check icon: `42 mindful tasks completed` (94% completion rate)
- **Settings Groups (Grouped Card Rows with chevron navigation):**
  - **Account & Security:**
    - Personal Information (Name, Email, Phone)
    - Password & Security (Last updated 3 months ago)
    - Data & Privacy (End-to-End Encryption active)
  - **Preferences & Workflow:**
    - Notifications (Daily morning summary & reminders) with interactive toggle switch
    - Calendar Sync (Google & Apple Calendar linked) with interactive toggle switch
    - Theme Preferences (Baby-Pink · Light Mode)
  - **Application Info & Danger Zone:**
    - About MyAgenda (Version 2.4.0 · Mindful Productivity)
    - `"Log Out"` button (`bg-surface-container-lowest text-primary rounded-xl h-12`)
    - Footer brand line: `"Designed for mindful agency"`
