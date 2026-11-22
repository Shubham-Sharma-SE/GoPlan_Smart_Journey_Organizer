# GOPLAN - SMART JOURNEY ORGANIZER
Tour Itinerary Planning, Ticket Price Calculator & Travel Budget Management System

# TABLE OF CONTENTS
1. Project Overview
2. How to Run the Website
3. System Architecture & Bug Fixes (Phases 1 to 6)
4. Key Features & Dashboard Modules
5. Button Contrast & Hover System
6. Add-to-Plan Workflow & Duplicate Prevention
7. Authentication, SHA-256 Hashing & User Data Isolation
8. Age-Based Discount Rules & Calculation Logic
9. Object-Oriented Principles Implemented
10. Default Demonstration Credentials

---

# 1. PROJECT OVERVIEW

GoPlan – Smart Journey Organizer is a modern web-based travel planning and management application developed for Indian tourism. The platform allows tourists and travel planners to explore 22 iconic destinations across Indian states, build multi-day itineraries, add travellers, calculate entry ticket discounts according to visitor age and gender, and plan comprehensive tour budgets with real-time visual expense analytics.

Runtime Requirements:
- Modern Web Browser: Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari.
- Java Backend (Optional): Java Development Kit (JDK) 8 or higher (tested up to JDK 25 LTS).
- Zero external UI libraries or heavy Node.js dependencies required; uses vanilla modern JavaScript, HTML5, and CSS3.

---

# 2. HOW TO RUN THE WEBSITE

Method 1: Instant Browser Launch (Zero Setup)
1. Open File Explorer and navigate to:
   c:\codes\Travel_Planner(Java)\Travel_Planner(Java)\frontend\
2. Double-click:
   index.html
3. The application will open immediately in your default web browser.
4. All features (Dashboard, Explore Places, Add to Plan, Ticket Calculator, Itinerary Planner, Authentication, My Trips) are fully functional.

Method 2: Running via Python Local Server
1. Open PowerShell or Command Prompt in the repository folder:
   cd "c:\codes\Travel_Planner(Java)\Travel_Planner(Java)\frontend"
2. Start the HTTP server:
   python -m http.server 8080
3. Open your browser at:
   http://localhost:8080/index.html

Method 3: Running with Java HttpServer Backend
1. Open PowerShell in the project directory:
   cd "c:\codes\Travel_Planner(Java)\Travel_Planner(Java)"
2. Compile Java classes:
   javac -d backend\bin backend\src\bharatyatra\model\*.java backend\src\bharatyatra\database\*.java backend\src\bharatyatra\util\*.java backend\src\bharatyatra\dao\*.java backend\src\bharatyatra\service\*.java backend\src\bharatyatra\web\*.java backend\src\bharatyatra\main\*.java
3. Run WebServer:
   java -cp "backend\bin" bharatyatra.web.WebServer
4. Open your browser at:
   http://localhost:8080/index.html

---

# 3. SYSTEM ARCHITECTURE & BUG FIXES (PHASES 1 TO 6)

Phase 1 - Architecture Inspection:
- Inspected project files, CSS rules, state management, and persistence layer.
- Identified that data is persisted in browser localStorage with scoped keys for strict user isolation.

Phase 2 - Button Hover & Text Visibility Fix:
- Root cause: Buttons had inline styling and undefined text colors on hover, causing text to turn white on light backgrounds.
- Solution: Built a global, accessible, high-contrast button styling system (.btn-primary, .btn-accent, .btn-secondary, .btn-outline, .btn-outline-white, .btn-ghost, .btn-danger). Hover, active, focus-visible, and disabled states now enforce clear, readable contrast exceeding WCAG AAA standards.

Phase 3 - Redesigned & Upgraded Dashboard:
- Welcome section featuring personalized greetings ("Welcome back, Shubham!").
- Dynamic Quick Statistics derived from actual stored trip data (Total Trips Planned, Saved Destinations, Upcoming Trips, Total Planned Budget).
- Interactive Quick Journey Planner for rapid tour creation.
- Curated top-rated destination cards with star ratings and reviews.
- Upcoming trip mini-widget with real-time status badges (Upcoming, Active Now, Completed).
- Chronological Recent Activity timeline.

Phase 4 - Robust Add-to-Plan Functionality:
- Root cause: Previously, clicking "+ Add to Plan" only pushed to an unsaved draft chip in the Planner tab.
- Solution: Clicking "+ Add to Plan" checks active trips. If 0 trips exist, prompts creation of a new trip with the destination pre-selected. If 1 trip exists, offers single-click addition or creating a new trip. If multiple trips exist, presents a trip selector. Duplicate checking prevents adding the same place twice. Ticket costs and budgets are automatically recalculated and saved to persistent storage.
- Itinerary view supports removing destinations with instant recalculation.

Phase 5 - Full Authentication & Client SHA-256 Hashing:
- Modal with Sign In and Create Account tabs.
- Validation for email format, password length, and password match.
- Show/hide password toggles on password inputs.
- Client-side SHA-256 hashing via Web Crypto API (crypto.subtle.digest).
- Session persistence in localStorage (goplan_session).
- Profile pill in navigation with dropdown showing user info, My Trips shortcut, and Sign Out action.
- Demo sign-in button for fast college project evaluation.

Phase 6 - User-Specific Data Isolation:
- Trips are scoped under `goplan_trips_${userId}`.
- Activities are scoped under `goplan_activities_${userId}`.
- Different user accounts maintain strictly isolated data; User A cannot access or modify User B's itineraries.

---

# 4. KEY FEATURES & DASHBOARD MODULES

1. Modern Travel Dashboard:
   - Dynamic real-time statistics counters.
   - Interactive Quick Journey Planner form.
   - Featured top attractions grid with verified Unsplash photography.
   - Upcoming trip countdown card with status indicator.
   - Recent activity audit feed.

2. Destination Explorer:
   - 22 iconic Indian tourist attractions across 15 states.
   - Live search matching names, cities, states, and categories.
   - Filters: State dropdown, Category pills, Minimum rating filter, Sorting options.
   - Star ratings and review counts for every attraction.
   - Quick View modal with cultural descriptions and ticket details.

3. Interactive Tour Itinerary Planner:
   - Configurable itinerary name, travel dates, and auto-computed tour duration in days.
   - Dynamic destination bucket with removable chips.
   - Multi-traveller configuration with instant age discount calculation.
   - Budget inputs for accommodation, transport, and food.
   - Interactive HTML5 Canvas doughnut chart displaying expense breakdown.

4. Age-Based Entry Ticket Calculator:
   - Destination selector with base ticket rates.
   - Visit date picker for exact age evaluation.
   - Real-time discount category assignment.
   - Summary bar showing base costs, discount savings, and payable amount.

5. My Saved Trips Management:
   - Status badges: Upcoming, Active Now, Completed.
   - Destination tags and traveller count.
   - Expense breakdown table with total budget.
   - Action buttons: View Voucher, Edit Dates, Delete Trip (with confirmation dialog).

6. Printable Travel Voucher:
   - Formatted travel itinerary voucher.
   - Breakdown of attractions, travellers, discounts, and itemized expenses.
   - Print to printer or Save as PDF.

---

# 5. BUTTON CONTRAST & HOVER SYSTEM

Button styles defined in `style.css`:
- `.btn-primary`: Solid emerald green `#0f766e`, text `#ffffff`. Hover: `#115e59`, text `#ffffff`.
- `.btn-accent`: Travel orange `#f97316`, text `#ffffff`. Hover: `#ea580c`, text `#ffffff`.
- `.btn-secondary`: Dark navy `#0f172a`, text `#ffffff`. Hover: `#1e293b`, text `#ffffff`.
- `.btn-outline`: Light background outline, dark text `#0f172a`. Hover: solid dark background `#0f172a`, text `#ffffff`.
- `.btn-outline-white`: Dark banner outline, white text `#ffffff`. Hover: solid white background `#ffffff`, text `#0f172a`.
- `.btn-ghost`: Transparent background, muted text. Hover: `#f1f5f9`, dark text `#0f172a`.
- `.btn-danger`: Crimson `#ef4444`, text `#ffffff`. Hover: `#dc2626`, text `#ffffff`.
- Focus-visible ring: 2px solid `#0f766e` with 2px offset.

---

# 6. ADD-TO-PLAN WORKFLOW & DUPLICATE PREVENTION

1. User clicks "+ Add to Plan" on any destination card or modal.
2. If not signed in, the authentication modal opens.
3. If signed in:
   - 0 Trips: Opens modal to create a trip pre-populated with this destination.
   - 1 Trip: Prompts confirmation to add to the existing trip or create a new trip.
   - 2+ Trips: Displays a selection list of existing trips with destination counts and dates.
4. If the destination is already in the selected trip, a warning is shown and duplicate addition is prevented.
5. On addition:
   - Destination is pushed to the trip's destination array.
   - Entry ticket passes for all travellers are recalculated.
   - Total trip budget is updated.
   - Changes are saved to scoped localStorage.
   - Activity log is appended.
   - Toast notification is displayed.
   - Dashboard stats and trip views are updated immediately.

---

# 7. AUTHENTICATION, SHA-256 HASHING & USER DATA ISOLATION

User Management:
- Users are stored in `goplan_users` in localStorage.
- Passwords are never stored as plain text; hashed client-side with SHA-256 via Web Crypto API.
- Active sessions are stored in `goplan_session`.
- Scoped trip data: `goplan_trips_${userId}`.
- Scoped activity data: `goplan_activities_${userId}`.
- Logging in as Shubham accesses Shubham's itineraries and statistics.
- Registering a new account initializes clean, isolated storage with zero trips and zero statistics.

---

# 8. AGE-BASED DISCOUNT RULES & CALCULATION LOGIC

Rules:
1. Children under 8 years:
   - 100% discount (Free Entry) regardless of gender.
2. Women (ages 8 to 60):
   - 50% discount on base ticket rate.
3. Senior Citizens (strictly above 60):
   - 50% discount on base ticket rate.
4. Other Visitors (General):
   - Standard full ticket price.
5. Single discount policy:
   - Discounts do not compound.

---

# 9. OBJECT-ORIENTED PRINCIPLES IMPLEMENTED

1. Encapsulation:
   - Trip, destination, traveller, and expense models maintain private fields with getters and setters in Java, mirrored by structured JavaScript objects in the frontend.
2. Inheritance:
   - Ticket base class extended by ChildTicket, WomanTicket, SeniorCitizenTicket, and GeneralTicket.
3. Polymorphism:
   - `calculateFinalPrice()` method overridden across ticket subclasses to calculate discounts based on category.
4. Abstraction:
   - DAO classes (UserDAO, TripDAO, DestinationDAO, TravellerDAO, ExpenseDAO) abstract database operations from business logic.

---

# 10. DEFAULT DEMONSTRATION CREDENTIALS

Demo Account:
- Name: Shubham Sharma
- Email: shubham@goplan.com
- Password: Password123
- Fast access: Click "Demo: Sign In as Shubham Sharma" in the Sign In modal.

New User Registration:
- Click "Create Account" in the Sign In modal to register an isolated user account.
