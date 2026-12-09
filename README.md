# VehicleHub – Vehicle Marketplace

VehicleHub is a web-based vehicle marketplace where users can buy vehicles, sell their own vehicles, and discover vehicles available for rent.

The platform follows an **admin-managed marketplace model**. Vehicle owners independently decide their vehicle prices, rental availability, rental duration, and rental conditions. The admin manages listing approvals, customer enquiries, communication, users, and platform activities.

## Project Development Progress

**Completed Development Phases: 1–9**

### Phase 1 – Project Initialization and Foundation
- React.js with Vite frontend setup.
- Node.js and Express.js backend setup.
- MongoDB and Mongoose configuration.
- Organized frontend and backend folder structures.
- Environment variable configuration.
- Backend health-check API.
- Frontend-backend API connection.
- Basic routing, common layout, header, and footer.

### Phase 2 – Professional Homepage
- Professional automotive marketplace homepage.
- Responsive navigation header.
- Hero section with vehicle search.
- Buy, Sell, and Rent sections.
- Featured vehicle listings.
- Vehicle categories.
- How It Works section.
- Trust and benefits section.
- Professional footer.

### Phase 3 – Vehicle Listing and Details
- Buy Vehicles page.
- Rent Vehicles page.
- Vehicle listing cards.
- Vehicle search and filtering interface.
- Sorting options.
- Vehicle details page.
- Vehicle image gallery.
- Customer enquiry form interface.

### Phase 4 – User Registration and Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- User and Admin roles.
- Protected routes.
- Authentication middleware.
- User profile page.
- Secure admin account access.

### Phase 5 – User Dashboard and Vehicle Management
- User dashboard.
- Add new vehicle listings.
- Upload vehicle photographs.
- Add vehicle information and specifications.
- Set independent selling prices.
- Set rental prices and conditions.
- Manage rental availability.
- Edit and delete owned listings.
- View listing approval status.
- New listings submitted for admin approval.

### Phase 6 – Admin Dashboard and Listing Approval
- Admin dashboard.
- Dashboard statistics.
- View pending vehicle listings.
- Approve or reject vehicle listings.
- Provide rejection reasons.
- Manage all vehicle listings.
- Manage users.
- Suspend and reactivate user accounts.
- Admin activity logs.

### Phase 7 – Enquiry Management and Communication
- Customers can submit vehicle enquiries.
- Admin enquiry management dashboard.
- Admin-mediated customer-owner communication.
- Customer and owner message management.
- Private internal admin notes.
- Enquiry status management.
- Enquiry history.
- Customer and owner enquiry dashboards.

### Phase 8 – Rental Availability and Booking Requests
- Owner-managed rental availability.
- Rental request submission by customers.
- Owner can accept or reject rental requests.
- Owner can request changes to rental terms.
- Admin coordination of rental requests.
- Rental request status tracking.
- Prevention of overlapping confirmed rental periods.
- Notifications for important rental updates.

**Business Rule:** A rental request is not confirmed until the vehicle owner accepts it. The owner has the final decision regarding rental approval and conditions.

### Phase 9 – Advanced Search and Location-Based Discovery
- Global vehicle search.
- Buy and Rent-specific filters.
- Vehicle filtering by price and other specifications.
- Search by city, town, village, and PIN code.
- Address-based vehicle discovery using the listing's display location, city, state, and PIN code.
- Rental date availability filtering.
- Sorting and pagination.

---

## Main User Workflows

### 1. Vehicle Owner Workflow
1. Register or log in.
2. Open the user dashboard.
3. Add a vehicle listing.
4. Upload vehicle photographs and details.
5. Set selling price or rental price.
6. Set rental duration, availability, and conditions.
7. Submit the listing for admin approval.
8. Admin reviews and approves the listing.
9. Approved vehicle becomes visible to customers.
10. Receive enquiries or rental requests.
11. Decide whether to accept or reject rental requests.

### 2. Customer Workflow
1. Register or log in.
2. Browse Buy or Rent sections.
3. Search and filter vehicles.
4. View vehicle details and photographs.
5. Submit a vehicle enquiry or rental request.
6. Receive updates about the request.
7. Track enquiry and rental request status.

### 3. Admin Workflow
1. Log in to the Admin Dashboard.
2. Review submitted vehicle listings.
3. Approve or reject listings.
4. Manage users and vehicle listings.
5. Receive customer enquiries.
6. Coordinate communication between customers and owners.
7. Manage enquiry and rental request statuses.
8. Monitor platform activities.

---

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

### Planned / Optional Integrations
- Cloudinary for vehicle image storage.
- Socket.IO for real-time communication.
- Google Maps or Mapbox for location-based discovery.

---

## Business Model and Important Rules

- VehicleHub is a marketplace, not a vehicle rental company.
- Vehicle owners independently decide selling and rental prices.
- Vehicle owners control rental duration, availability, and conditions.
- Vehicle listings require admin approval before public display.
- Admin coordinates communication between customers and owners.
- Owners have the final decision on rental requests.
- VehicleHub does not own the listed vehicles.
- Online payments are not included in the current project scope.

---

## Upcoming Development Phases

| Phase | Description | Status |
|---|---|---|
| Phase 10 | Notifications and Communication Integration | Pending |
| Phase 11 | Complete User and Admin Workflows | Pending |
| Phase 12 | Business Features and Monetization | Pending |
| Phase 13 | Final Project Completion | Pending |
| After Phase 13 | Full Testing, Bug Fixing and Deployment | Planned |

---

## Project Status

**Current Development Progress: Phase 9 Completed (based on the development prompts).**

Vehicle listings store address fields only (display location, city, state, and PIN code); geographic coordinates and coordinate-based nearby search are not used. To remove coordinates and the geospatial index from existing MongoDB listing documents, back up the database and run `npm run migrate:remove-coordinates` from the `backend` directory.

The project is being developed phase by phase. Each phase builds on the existing implementation, with the goal of completing the main VehicleHub marketplace before conducting comprehensive testing, bug fixing, and deployment.

**Project Name:** VehicleHub  
**Project Type:** Vehicle Marketplace Web Application  
**Development Approach:** Step-by-Step Full-Stack Development  
**Current Stage:** Phase 9 – Advanced Search and Location-Based Discovery
