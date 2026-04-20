# Hospital Management System — Design Document

## 1. System Architecture

```
┌─────────────────────────────────────────────────────┐
│                    React Client                      │
│  (Vite + Tailwind CSS — Web & Mobile Responsive)    │
└────────────────────────┬────────────────────────────┘
                         │ HTTP / REST (Axios)
┌────────────────────────▼────────────────────────────┐
│              Express.js REST API                     │
│         JWT Middleware | Role Guard                  │
└────────────────────────┬────────────────────────────┘
                         │ Mongoose ODM
┌────────────────────────▼────────────────────────────┐
│                  MongoDB Database                    │
│     Users | Doctors | Patients | Appointments        │
└─────────────────────────────────────────────────────┘
```

---

## 2. Folder Structure

```
hms/
├── client/                        # React frontend
│   ├── src/
│   │   ├── api/                   # Axios instance & API calls
│   │   ├── components/            # Shared UI components
│   │   ├── context/               # AuthContext (JWT + role)
│   │   ├── pages/
│   │   │   ├── Auth/              # Login, Register
│   │   │   ├── Admin/             # AdminDashboard
│   │   │   ├── Doctor/            # DoctorDashboard
│   │   │   ├── Patient/           # PatientDashboard
│   │   │   └── Receptionist/      # ReceptionistDashboard
│   │   ├── routes/                # ProtectedRoute, RoleRoute
│   │   └── App.jsx
│   └── package.json
│
├── server/                        # Express backend
│   ├── config/                    # db.js, env config
│   ├── controllers/               # auth, doctor, patient, appointment
│   ├── middleware/                # authMiddleware, roleMiddleware
│   ├── models/                    # Mongoose schemas
│   ├── routes/                    # Express routers
│   └── server.js
│
└── .env
```

---

## 3. Database Schema (Mongoose)

### 3.1 User Schema
```js
{
  username:  { type: String, required: true, unique: true },
  email:     { type: String, required: true, unique: true },
  password:  { type: String, required: true },          // bcrypt hashed
  phone:     { type: String, required: true },
  role:      { type: String, enum: ['admin','doctor','patient','receptionist'], required: true },
  createdAt: { type: Date, default: Date.now }
}
```

### 3.2 Doctor Schema
```js
{
  userId:     { type: ObjectId, ref: 'User', required: true },
  name:       { type: String, required: true },
  specialty:  { type: String, required: true },
  location:   { type: String, required: true },
  phone:      { type: String, required: true },
  email:      { type: String, required: true },
  available:  { type: Boolean, default: true },
  createdAt:  { type: Date, default: Date.now }
}
```

### 3.3 Patient Schema
```js
{
  userId:     { type: ObjectId, ref: 'User', required: true },
  name:       { type: String, required: true },
  bloodGroup: { type: String, required: true },
  address:    { type: String, required: true },
  phone:      { type: String, required: true },
  email:      { type: String, required: true },
  reports:    [{ title: String, date: Date, fileUrl: String }],
  createdAt:  { type: Date, default: Date.now }
}
```

### 3.4 Appointment Schema
```js
{
  patientId:  { type: ObjectId, ref: 'Patient', required: true },
  doctorId:   { type: ObjectId, ref: 'Doctor',  required: true },
  hospital:   { type: String, required: true },
  date:       { type: Date,   required: true },
  timeSlot:   { type: String, required: true },
  status:     { type: String, enum: ['Pending','Complete'], default: 'Pending' },
  notes:      { type: String },
  createdAt:  { type: Date, default: Date.now }
}
```

---

## 4. Entity Relationship Diagram

```mermaid
erDiagram
    USER {
        ObjectId _id
        string username
        string email
        string password
        string phone
        string role
    }
    DOCTOR {
        ObjectId _id
        ObjectId userId
        string name
        string specialty
        string location
        boolean available
    }
    PATIENT {
        ObjectId _id
        ObjectId userId
        string name
        string bloodGroup
        string address
        array reports
    }
    APPOINTMENT {
        ObjectId _id
        ObjectId patientId
        ObjectId doctorId
        string hospital
        date date
        string timeSlot
        string status
    }

    USER ||--o| DOCTOR : "has profile"
    USER ||--o| PATIENT : "has profile"
    PATIENT ||--o{ APPOINTMENT : "books"
    DOCTOR  ||--o{ APPOINTMENT : "assigned to"
```

---

## 5. Authentication Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Express Server
    participant DB as MongoDB

    C->>S: POST /auth/register { username, email, password, role, phone }
    S->>S: Hash password (bcrypt)
    S->>DB: Save User document
    DB-->>S: User saved
    S-->>C: 201 { success: true, message: "Registered" }

    C->>S: POST /auth/login { email, password }
    S->>DB: Find user by email
    DB-->>S: User document
    S->>S: bcrypt.compare(password, hash)
    S->>S: jwt.sign({ id, role }, JWT_SECRET)
    S-->>C: 200 { token, role } — set HTTP-only cookie
    C->>C: Store token, redirect to role dashboard
```

---

## 6. API Endpoints

### Auth
| Method | Route             | Access  | Description          |
|--------|-------------------|---------|----------------------|
| POST   | /auth/register    | Public  | Register new user    |
| POST   | /auth/login       | Public  | Login, returns JWT   |
| POST   | /auth/logout      | Private | Clear token/cookie   |

### Doctors
| Method | Route             | Access       | Description              |
|--------|-------------------|--------------|--------------------------|
| GET    | /api/doctors      | Auth         | List/search doctors      |
| POST   | /api/doctors      | Admin        | Add doctor profile       |
| PUT    | /api/doctors/:id  | Admin        | Update doctor profile    |
| DELETE | /api/doctors/:id  | Admin        | Delete doctor profile    |

### Patients
| Method | Route              | Access       | Description              |
|--------|--------------------|--------------|--------------------------|
| GET    | /api/patients      | Receptionist | List all patients        |
| POST   | /api/patients      | Receptionist | Add new patient          |
| GET    | /api/patients/:id  | Patient/Doc  | Get patient profile      |
| PUT    | /api/patients/:id  | Patient      | Update patient profile   |

### Appointments
| Method | Route                    | Access       | Description                  |
|--------|--------------------------|--------------|------------------------------|
| GET    | /api/appointments        | Rec/Admin    | All appointments             |
| GET    | /api/appointments/today  | Doctor       | Today's appointments         |
| GET    | /api/appointments/mine   | Patient      | Patient's own appointments   |
| POST   | /api/appointments        | Patient      | Book appointment             |
| PUT    | /api/appointments/:id    | Receptionist | Update status                |

---

## 7. Frontend Routing

```
/                    → redirect to /login
/login               → Login page
/register            → Register page

/admin               → AdminDashboard    (role: admin)
/admin/doctors       → Doctor CRUD table

/doctor              → DoctorDashboard   (role: doctor)
/doctor/appointments → Today's schedule

/patient             → PatientDashboard  (role: patient)
/patient/book        → Book appointment
/patient/profile     → Update profile

/receptionist        → ReceptionistDashboard (role: receptionist)
/receptionist/appointments → Appointment grid
```

All role-specific routes are wrapped in a `<RoleRoute allowedRoles={['admin']} />` component that redirects unauthorized users.

---

## 8. Responsive UI Strategy

- Desktop (≥1024px): Persistent sidebar navigation + main content area.
- Tablet (768–1023px): Collapsible sidebar triggered by hamburger icon.
- Mobile (<768px): Bottom navigation bar with icon + label tabs.

Tailwind breakpoint classes (`sm:`, `md:`, `lg:`) drive all layout shifts. No separate mobile codebase needed.

---

## 9. Security Considerations

- Passwords hashed with `bcrypt` (salt rounds: 10).
- JWT signed with `HS256`, expiry `24h`.
- Role checked server-side on every protected route — never trust client-side role alone.
- `.env` holds `MONGO_URI`, `JWT_SECRET`, `PORT` — never committed to version control.
- CORS configured to allow only the frontend origin.
- HTTP-only cookie option prevents XSS token theft.
