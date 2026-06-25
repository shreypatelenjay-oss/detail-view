# Detail View

Config-driven CRM detail-view prototype built with Vue 3, Pinia, PrimeVue, and Vite.

## What This Project Does

- Renders record detail pages for multiple modules (`leads`, `contacts`, `opportunities`)
- Uses per-module configuration files to drive tabs, field layouts, stages, and side panels
- Stores records in a lightweight mock service/store flow so UI behavior can be iterated quickly

## Project Structure

- `src/modules/` contains module configs and mock records
- `src/components/detail/` contains the shared detail-view UI
- `src/stores/recordStore.js` manages record loading, navigation, updates, and deletion
- `src/services/recordService.js` simulates persistence against the in-memory registry
- `src/views/` contains the routed detail and edit views

## Requirements

- Node.js `20.19.0+` or `22.12.0+`
- npm

This project currently uses Vite 8, which does not run on Node 18.

## Getting Started

```bash
npm install
npm run dev
```

## Available Scripts

- `npm run dev` starts the Vite dev server
- `npm run build` creates a production build
- `npm run preview` previews the production build locally
