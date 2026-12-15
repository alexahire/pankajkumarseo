# WorkforceHub — Employee Management, Attendance & Leave Automation SaaS

WorkforceHub is a production-ready Employee Management, Attendance Tracking, Leave & Shift Management, and WhatsApp Attendance Automation SaaS platform built with React, Vite, TypeScript, Tailwind CSS, Recharts, and Supabase.

## Features
- **Role-Based Access Control (RBAC)**: `super_admin`, `hr_manager`, and `employee` roles enforced via Supabase Row Level Security (RLS).
- **Admin & Employee Dashboards**: Real-time KPIs, department-wise attendance charts, today's attendance table, and employee self-service check-in/check-out.
- **Shift-Aware Attendance Engine**: Calculates working hours (`Check-out - Check-in - Approved Break`), late minutes, and early departures per employee's assigned shift (`A`, `B`, `G` shifts) in `Asia/Kolkata`.
- **WhatsApp Attendance Automation**: Official Meta WhatsApp Business Platform / Cloud API webhook (`supabase/functions/whatsapp-webhook/index.ts`), message intent parser, unmatched number queue, and audit logs.
- **Reports & Exports**: Export attendance reports in **CSV**, **Excel (.xlsx)**, and **PDF**.

## Quick Start
```bash
npm install
cp .env.example .env
npm run dev
```

## Testing
```bash
npx vitest run
npm run build
```

## Documentation
- [Deployment & Subdomain Guide](docs/DEPLOYMENT.md)
- [WhatsApp Cloud API Integration Guide](docs/WHATSAPP_SETUP.md)
