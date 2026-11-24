# UniNest LPU - Real Estate Listing Website (CSE326 CA3)
Pure HTML, CSS and JavaScript. No backend. Data is stored in the browser (localStorage).

## Run
Open `index.html` (or `login.html`) in Chrome. No installation needed.
To reset all data: DevTools > Application > Local Storage > Clear.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@lpu.in | Admin@123 |
| Landlord | ramesh@gmail.com | Owner@123 |
| Student | simran@gmail.com | Student@123 |

## Who built what
| Student | Features | Files |
|---|---|---|
| A | 1 Registration/Login, 2 Profile, 7 Validation, 10 Responsive + Light/Dark | auth.js, profile.js, validation.js, theme.js, base.css, components.css, login/register/profile.html |
| B | 3 CRUD, 4 Search/Filter, 6 Status tracking | listings.js, search.js, status.js, pages.css, listings/listing-details/add-listing.html |
| C | 5 Workflow, 8 Admin controls, 9 Dashboard/Reporting | workflow.js, admin.js, dashboard.js, index/dashboard/my-inquiries/admin.html |
| Shared | Data helpers, seed data, navbar, toast | storage.js |

## localStorage keys
users, listings, inquiries, favourites, session, theme, seeded

## Workflow
Landlord adds listing (Pending) -> Admin approves -> Student sends inquiry (Sent) -> Landlord Accepts / Rejects -> Student sees the status.
