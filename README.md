# MicroLIMS — Microbiology Laboratory Information Management System

Production-grade LIMS for medical colleges supporting teaching, diagnostics, research, quality control, and accreditation (NMC, NABL, NABH).

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite 5, Tailwind CSS 3, React Router v6 |
| Backend | Supabase (PostgreSQL, Auth, REST), Vercel Serverless Functions |
| Charts | Recharts |
| Export | SheetJS (xlsx) |
| PWA | vite-plugin-pwa |

## Modules

1. **Patient Registration** — OPD/IPD, UHID auto-generation, external UHID support
2. **Sample Collection & Tracking** — Barcode lifecycle, rejection management, chain of custody
3. **Microbiology Processing** — Bacteriology, AST (Kirby-Bauer/MIC), Mycology, Parasitology, Virology
4. **Laboratory Reporting** — Provisional/final reports, critical alerts, digital signatures, PDF export
5. **Quality Control** — Internal QC, EQAS, Levey-Jennings charts, Westgard rules, CAPA, NABL docs
6. **Inventory Management** — Batch/expiry tracking, low-stock alerts, Excel export
7. **Equipment Management** — Calibration, AMC, maintenance due-date alerts
8. **Academic Module** — Student logbook, attendance, teaching specimens, batch management
9. **Research Module** — Study management, ethics approvals, data export, publications
10. **Dashboard** — Role-aware widgets, resistance trends, alerts

## Quick Start

```bash
npm install
cp .env.example .env.local   # Add Supabase credentials
npm run dev
```

Open http://localhost:5173 and sign in with a demo account (password: `demo123`):

| Role | Email |
|------|-------|
| Administrator | admin@medcollege.edu |
| Microbiologist | micro@medcollege.edu |
| Lab Technician | tech@medcollege.edu |
| Student | student@medcollege.edu |

## Database Setup

1. Create a Supabase project at https://supabase.com
2. Run the migration: `supabase/migrations/001_initial_schema.sql`
3. Run seed data: `supabase/seed.sql`
4. Set environment variables in `.env.local`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
JWT_SECRET=your-jwt-secret-min-32-chars
```

## Testing

```bash
npm test
```

Tests cover critical logic:
- **AST interpretation** — CLSI breakpoint S/I/R for Kirby-Bauer and MIC
- **MDR detection** — MDR/XDR/PDR classification per CDC/ECDC definitions
- **QC rules** — Westgard multi-rules (1-2s, 1-3s, 2-2s, R-4s, 4-1s, 10x)

## Deployment (Vercel)

```bash
npm run build
vercel deploy
```

Set environment variables in Vercel dashboard. The `/api/erp-login` serverless function handles ERP-integrated authentication with PBKDF2 password hashing and JWT signing.

## RBAC Roles

| Role | Access |
|------|--------|
| Admin | Full access to all modules |
| Receptionist | Patient registration, sample requests |
| Lab Technician | Sample tracking, processing, inventory read |
| Microbiologist | Processing, reports, academic |
| Pathologist | Report sign-off |
| Student | Read-only logbook, specimens |
| Researcher | Research module, sample read |
| Inventory Manager | Full inventory management |
| Quality Officer | QC, equipment, CAPA, NABL docs |

## Project Structure

```
├── api/                    # Vercel serverless functions
├── supabase/
│   ├── migrations/         # PostgreSQL schema
│   └── seed.sql            # Demo data
├── src/
│   ├── components/         # UI components & layout
│   ├── contexts/           # Auth context
│   ├── lib/                # AST, MDR, QC, RBAC logic
│   ├── pages/              # Module pages
│   ├── test/               # Unit tests
│   └── types/              # TypeScript types
└── vercel.json             # Deployment config
```

## License

Proprietary — Medical College Internal Use
