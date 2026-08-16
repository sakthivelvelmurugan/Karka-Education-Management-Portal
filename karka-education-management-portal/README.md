# EduPortal — Academic Management & Student Performance Intelligence Platform

EduPortal is a production-grade academic management system and AI-powered student diagnostic platform built with React 19, Express, TypeScript, and **PostgreSQL**.

---

## 🗄️ Database Architecture & Migration

EduPortal's persistence layer is powered by **PostgreSQL** with a fully normalized relational schema, primary keys, foreign key cascading constraints, unique indexes, and version-controlled migration files.

### Schema Entities:
- **`User`**: Account identity, roles (`STUDENT`, `TEACHER`, `ADMIN`), bcrypt-hashed passwords, profile avatars, departments, and verification states.
- **`Course`**: Course catalog, syllabi, class schedules, instructor references, capacity limits, and review ratings.
- **`Enrollment`**: Student-to-course relations with composite unique constraints and lifecycle statuses (`ACTIVE`, `COMPLETED`, `DROPPED`).
- **`AttendanceRecord`**: Timestamped daily attendance records per student per course.
- **`Assignment`**: Course assignments, point maximums, instructions, and due dates.
- **`Submission`**: Student deliverables, attachments, automated AI evaluations, and instructor grades.
- **`Exam` & `Grade`**: Midterms, finals, percentage calculations, weighted grades, and instructor commentary.
- **`AIInsight`**: Multi-factor academic performance diagnostics, risk scores (0–100), and personalized recommendations.
- **`Announcement`**: System-wide bulletins with priority pinning.
- **`AuditLog`**: Comprehensive audit trail with IP address tracking and categorization (`AUTH`, `ACADEMIC`, `ADMIN`, `SYSTEM`, `SECURITY`).
- **`SystemSettings`**: Institutional thresholds for at-risk triggers and administrative configurations.

---

## 🚀 Setup & Local Execution

### 1. Prerequisites
- Node.js 20+
- (Optional) PostgreSQL server (e.g. local PostgreSQL, Supabase, Neon, AWS RDS, Cloud SQL)

### 2. Environment Configuration
Copy the `.env.example` file to `.env` and provide your database credentials:

```bash
cp .env.example .env
```

Set your `DATABASE_URL` connection string:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/eduportal"
JWT_SECRET="your-secure-jwt-secret"
GEMINI_API_KEY="your-gemini-api-key"
```

*Note: If `DATABASE_URL` is omitted in development, EduPortal automatically utilizes a local embedded PostgreSQL engine, allowing zero-config instant startup while remaining 100% compliant with PostgreSQL SQL syntax and relational constraints.*

### 3. Database Migration & Schema
The Prisma schema and SQL migrations are located in:
- `prisma/schema.prisma`
- `prisma/migrations/0_init/migration.sql`

To deploy schema migrations with Prisma:
```bash
npx prisma migrate dev --name init
```

### 4. Running the Application
```bash
# Start development server
npm run dev

# Run TypeScript linter
npm run lint

# Build for production
npm run build

# Start production server
npm start
```

---

## 🔒 Authentication & Role-Based Access Control

- **Demo Student**: `alex.rivera@eduportal.edu` (Password: `Password123!`)
- **Demo Teacher**: `elena.rostova@eduportal.edu` (Password: `Password123!`)
- **Demo Admin**: `admin@eduportal.edu` (Password: `Password123!`)

Tokens are signed with secure JWTs and verified on every protected route. All audit logs capture user identity, IP address, and operation category.
