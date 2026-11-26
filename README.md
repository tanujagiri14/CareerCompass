# CareerCompass: An Integrated Placement and Higher Education Management System

**CareerCompass** is a comprehensive, modern, responsive web application designed for collegiate placement cells and students. It integrates campus placement drives, application status tracking, higher education program discovery, and administrator controls into a unified portal.

---

## 🌟 Key Features

### 🎓 Student Features
- **Personalized Dashboard:** Welcome message, dynamic profile completion indicator, summary KPI cards, recently posted drives, upcoming deadlines, and recommended postgraduate courses.
- **Placement & Job Drives:** Search and multi-criteria filtering (employment type, location, required skills, min CGPA). Detailed job pages with prerequisite checks and application submission.
- **Application Tracking System:** Track application stages in real-time (`Pending`, `Under Review`, `Shortlisted`, `Selected`, `Rejected`) with full timeline logs and interviewer comments.
- **Higher Education Directory:** Discover domestic and international Master's/Ph.D. programs across top universities (IIT Bombay, IISc Bangalore, Stanford, CMU, BITS Pilani) with entrance exam guidance (GATE, GRE).
- **Student Profile Management:** Maintain verified academic records (CGPA, Roll No, Branch), interactive technical skills tags, academic projects, certifications, and resume uploads.
- **Notification Hub:** Live portal notifications for interview shortlists, deadline alerts, and campus announcements.

### 🛡️ Administrator Features
- **Placement Cell Dashboard:** Live KPI statistics, application status pipeline funnel, student department distribution, and recent activity desk.
- **Job Posting Management:** Create, edit, and archive campus recruitment listings with customized eligibility criteria (min CGPA, allowed departments).
- **Partner Company Directory:** Manage corporate recruitment profiles, industry verticals, and recruiter contacts.
- **Higher Education Administration:** Manage universities, degrees, admission deadlines, and official portal links.
- **Application Review Desk:** Review applicant dossiers, inspect verified CGPA and resumes, and update recruitment stages with custom notes and automated student alerts.
- **Placement & Analytics Reports:** Department-wise performance metrics, recruiter conversion funnels, print-ready reports, and CSV export.

---

## 💻 Technology Stack

- **Frontend:** HTML5, CSS3 (Custom Design System with Navy Blue & Light Blue theme), JavaScript (Vanilla ES6+), Bootstrap 5.3.3, Bootstrap Icons
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens) with role-based access control (`student` vs. `admin`)
- **File Uploads:** Multer for secure PDF/DOCX resume management

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** running locally on port 27017 (or configure `MONGODB_URI` in `.env`)

### 2. Installation
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root folder:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/careercompass
JWT_SECRET=careercompass_jwt_super_secret_key_2026_xyz!#
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 4. Database Seeding
Pre-populate the database with demo users, partner companies (Google, Microsoft, Amazon, Deloitte, etc.), job listings, universities, and sample applications:
```bash
npm run seed
```

### 5. Running the Application
```bash
npm start
```
Open your browser and navigate to:
```
http://localhost:5000/
```

---

## 🔑 Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Placement Director (Admin)** | `admin@careercompass.com` | `Admin@123` |
| **Student (Aarav Patel)** | `student@careercompass.com` | `Student@123` |
| **Student (Ananya Verma)** | `ananya.verma@example.com` | `Student@123` |

*Note: The Login page (`/login.html`) features convenient 1-click demo filler buttons.*

---

## 📁 Project Structure

```text
CareerCompass/
├── client/
│   ├── css/
│   │   └── main.css             # Unified design system & custom styles
│   ├── js/
│   │   ├── api.js              # Centralized fetch API client & toast alerts
│   │   ├── auth.js             # Session & role-based route protection
│   │   └── navbar.js           # Dynamic navigation header & notifications badge
│   ├── index.html              # Home / Landing page
│   ├── login.html              # Dual role login (Student & Admin)
│   ├── register.html           # Student registration with validation
│   ├── dashboard.html          # Student dashboard & widgets
│   ├── profile.html            # Profile management & resume upload
│   ├── jobs.html               # Placement listings & multi-filters
│   ├── job-details.html        # Job information & application modal
│   ├── applications.html       # My Applications tracking & history timeline
│   ├── higher-ed.html          # Higher education program exploration
│   ├── course-details.html     # Postgraduate program details & guidelines
│   ├── notifications.html      # Notifications & campus announcements
│   ├── admin-dashboard.html    # Admin console & pipeline metrics
│   ├── admin-students.html     # Student accounts & dossier review
│   ├── admin-jobs.html         # Job listing CRUD & criteria setup
│   ├── admin-companies.html    # Corporate partner directory
│   ├── admin-courses.html      # Higher ed institution & course manager
│   ├── admin-applications.html # Review desk & stage status updater
│   └── admin-reports.html      # Placement statistics & CSV export
├── server/
│   ├── config/
│   │   └── db.js               # MongoDB connection handler
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── applicationController.js
│   │   ├── authController.js
│   │   ├── companyController.js
│   │   ├── higherEdController.js
│   │   ├── jobController.js
│   │   ├── notificationController.js
│   │   └── studentController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT verification & optional auth
│   │   ├── errorHandler.js     # Centralized error handler
│   │   ├── roles.js            # Role-based access control
│   │   └── upload.js           # Multer resume upload configuration
│   ├── models/
│   │   ├── Announcement.js
│   │   ├── Application.js
│   │   ├── Company.js
│   │   ├── Course.js
│   │   ├── Institution.js
│   │   ├── Job.js
│   │   ├── Notification.js
│   │   ├── StudentProfile.js
│   │   └── User.js
│   ├── routes/                 # Express API routers
│   ├── utils/
│   │   ├── seeder.js           # Database seeder
│   │   └── test-workflows.js   # Automated integration test suite
│   ├── app.js                  # Express application setup
│   └── server.js               # HTTP listener & auto-seed bootstrapper
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🧪 Testing

To run the end-to-end integration and workflow test suite:
```bash
node server/utils/test-workflows.js
```
Validates authentication, profile completion, job search, application duplicate prevention, deadline checking, admin stage updates, student notifications, and reporting analytics.
