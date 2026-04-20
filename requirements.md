# Hospital Management System — Requirements

## 1. Project Overview

A full-stack Hospital Management System (HMS) built on the MERN stack (MongoDB, Express.js, React, Node.js). The system supports both responsive web and mobile-friendly interfaces, with role-based access control for four user types: Admin, Doctor, Patient, and Receptionist.

---

## 2. Functional Requirements

### 2.1 Authentication & Authorization

- **REQ-AUTH-01**: Users must register with: Username, Password, Confirm Password, Email, Phone, and Role.
- **REQ-AUTH-02**: Passwords must be hashed using bcrypt before storage.
- **REQ-AUTH-03**: Login must issue a JWT token stored in HTTP-only cookies or localStorage.
- **REQ-AUTH-04**: All protected routes must validate the JWT token on every request.
- **REQ-AUTH-05**: Role selection during registration determines dashboard routing post-login.
- **REQ-AUTH-06**: Token expiry must be enforced; expired tokens redirect to login.

### 2.2 Admin Dashboard

- **REQ-ADMIN-01**: Admin can search for doctors by name, specialty, or location via `GET /api/doctors?name=...`.
- **REQ-ADMIN-02**: Admin can add a new doctor profile (CRUD — Create).
- **REQ-ADMIN-03**: Admin can edit an existing doctor profile (CRUD — Update).
- **REQ-ADMIN-04**: Admin can delete a doctor profile (CRUD — Delete).
- **REQ-ADMIN-05**: Doctor list must be displayed in a searchable, paginated table.

### 2.3 Patient Dashboard

- **REQ-PAT-01**: Patient can view their medical reports.
- **REQ-PAT-02**: Patient can update their profile: Blood Group, Address, Phone Number.
- **REQ-PAT-03**: Patient can search for doctors by specialty or location.
- **REQ-PAT-04**: Patient can book an appointment by selecting Hospital, Doctor, Date, and Time Slot.
- **REQ-PAT-05**: Patient can view their upcoming and past appointments.

### 2.4 Receptionist Dashboard

- **REQ-REC-01**: Receptionist can view all appointments in a grid/table (Patient Name, Time Slot, Status, Action).
- **REQ-REC-02**: Receptionist can add new patient records.
- **REQ-REC-03**: Receptionist can update appointment status: `Pending` → `Complete`.

### 2.5 Doctor Dashboard

- **REQ-DOC-01**: Doctor can view all appointments assigned for the current day.
- **REQ-DOC-02**: Doctor can view patient history for each appointment.
- **REQ-DOC-03**: Doctor profile displays specialty, availability, and contact info.

---

## 3. Non-Functional Requirements

- **REQ-NF-01**: The UI must be fully responsive — sidebar layout on desktop, hamburger/bottom-nav on mobile.
- **REQ-NF-02**: All API endpoints must be secured with JWT middleware.
- **REQ-NF-03**: Passwords must never be returned in API responses.
- **REQ-NF-04**: The system must handle concurrent users without data corruption.
- **REQ-NF-05**: API responses must follow a consistent JSON structure `{ success, data, message }`.
- **REQ-NF-06**: Environment variables (DB URI, JWT secret) must be stored in `.env` and never committed.

---

## 4. User Roles & Permissions

| Feature                  | Admin | Doctor | Patient | Receptionist |
|--------------------------|:-----:|:------:|:-------:|:------------:|
| Manage Doctor Profiles   |  ✅   |   ❌   |   ❌    |      ❌      |
| View/Book Appointments   |  ❌   |   ❌   |   ✅    |      ❌      |
| View Today's Appointments|  ❌   |   ✅   |   ❌    |      ✅      |
| Update Appointment Status|  ❌   |   ❌   |   ❌    |      ✅      |
| Add New Patients         |  ❌   |   ❌   |   ❌    |      ✅      |
| Update Own Profile       |  ❌   |   ❌   |   ✅    |      ❌      |
| View Patient History     |  ❌   |   ✅   |   ❌    |      ❌      |

---

## 5. Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React (Vite), Tailwind CSS          |
| Backend    | Node.js, Express.js                 |
| Database   | MongoDB (Atlas or local)            |
| ODM        | Mongoose                            |
| Auth       | JWT + bcrypt                        |
| State Mgmt | React Context API or Redux Toolkit  |
| HTTP Client| Axios                               |
| Mobile UI  | Responsive via Tailwind breakpoints |

---

## 6. API Route Conventions

- Auth routes: `/auth/login`, `/auth/register`
- Doctor routes: `/api/doctors`
- Patient routes: `/api/patients`
- Appointment routes: `/api/appointments`
- All protected routes require `Authorization: Bearer <token>` header or HTTP-only cookie.

---

## 7. Out of Scope (v1)

- Payment processing
- Real-time notifications (WebSockets)
- Video/telemedicine integration
- Multi-hospital/multi-tenant support
