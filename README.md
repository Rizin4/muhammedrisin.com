# Muhammed Risin P — Portfolio

Responsive React portfolio with routing, animation, dark mode, Supabase integration, blog, contact form, and protected admin area.

## Local setup

1. Run `npm install` and `npm run dev`.
2. Copy `.env.example` to `.env` and add the Supabase URL and anonymous key.
3. Run `supabase/schema.sql` in the Supabase SQL editor and create the admin user in Authentication.

Without credentials, the public site automatically uses the included seed content in `src/data.js`.

## Project drawings

The diagrams on the home and projects pages live in `src/diagrams.jsx`, keyed by project name. A project without a drawing shows its cover image, or its stack as a list.
