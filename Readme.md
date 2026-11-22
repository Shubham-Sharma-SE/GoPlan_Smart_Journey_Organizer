# GoPlan – Smart Journey Organizer
Tour Itinerary Planning, Ticket Price Calculator & Travel Budget Management System

A complete object-oriented travel planning desktop and web application built with Core Java, Java Swing, JDBC, MySQL, HTML5, CSS3, and JavaScript.

## Documentation and Instructions
Full project documentation, setup guide, feature explanations, discount calculation rules, and demonstration instructions are available in:
[Travel_Planner(Java)/README.md](Travel_Planner(Java)/README.md)

## How to Run the Website Instantly
1. Open File Explorer in:
   `Travel_Planner(Java)\frontend\`
2. Double-click `index.html` to launch in your default browser.
3. Or run a local HTTP server:
   `python -m http.server 8080 --directory Travel_Planner(Java)\frontend`
   and visit `http://localhost:8080/index.html`.

## Key Features
- High-contrast, accessible button hover styles throughout the entire application.
- Redesigned, modern GoPlan dashboard with personalized greeting ("Welcome back, Shubham!").
- Dynamic Quick Statistics derived from actual stored trip data.
- Full Add-to-Plan workflow with multi-trip selection and duplicate prevention.
- Complete User Authentication (Login, Signup, show/hide password, SHA-256 client hashing).
- Strict User Data Isolation so User A never sees User B's trips or activities.
- Age-Based Entry Ticket Price Calculator and interactive Canvas budget chart.
