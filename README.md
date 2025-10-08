#  CityCharity Events Project

A full-stack web application for browsing and managing charity events.  
Built with **Node.js (Express)**, **MySQL**, and **Vanilla JS** frontend.

---

##  Features

### Frontend

#### client side 
-  **Home Page**: Shows upcoming and past charity events with badges.
-  **Search Page**: Search events by date, location, or category with filters.
-  **Event Details Page**: View event info, ticket pricing, progress bar for donations, and and registrations for that event .
-  **Registration Page**:For registration for any event
-  **Responsive UI** with clean design.

#### client side

- **Event Page**: Show all events to admin 
- **Add Event Page**: To add new event 
- **Update Event Page**: To update any event

### Backend (API)
- **GET `/api/events`** → List all upcoming (non-suspended) events.
- **GET `/api/events/:id`** → Fetch details of a specific event.
- **GET `/api/events/search`** → Search events by date, location, and category.
- **GET `/api/categories`** → Fetch all categories.
- **GET '/api/admin/events'** → List all  events for admin 
- **POST '/api/registrations'** → Add registration data in database 
- **Delete'/api/events/:id'** → Delete event
- **Put'/api/events/:id'** → Update event

---

##  Tech Stack

- **Backend**: Node.js, Express, MySQL (using `mysql2/promise`)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: MySQL with tables:
  - `events`
  - `categories`
  - `charities`
  - `registrations`

---

##  Setup Instructions

1. **Clone the repository**
   ```bash
   git clone https://github.com/QHabib10/Prog2002-Charity-Events-A2.git
   cd Prog2002-Charity-Events-A2

2. **Install dependencies**
    npm install

3. **Configure the database**

- Create a MySQL database (e.g., charityevents_db).
- Import the provided schema (/sql/schema.sql) into MySQL.
- Copy `.env.example` to `.env` and update the values (host, user, password, database).

4. **Run the server**
  npm start

5. **Open the app**

Visit: http://localhost:3000

