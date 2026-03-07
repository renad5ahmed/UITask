# Customized Charts Dashboard (Task)

Dashboard application for monitoring rooms and sensor data with configurable custom charts, list views, and real-time simulation updates.

## Tech Stack

- Angular 17 (standalone components)
- TypeScript
- PrimeNG + PrimeFlex + PrimeIcons
- Chart.js (via PrimeNG chart module)
- RxJS

## Features

- Dashboard KPIs (total, online, offline, alerts)
- Custom chart management:
	- Add custom chart
	- Edit custom chart
	- Delete custom chart (with confirmation)
	- Reorder charts (drag and drop)
- Live updates every 2 seconds using a mock socket simulation
- List View per chart with filtering, room details, and export functionality
- Empty, loading, and error states for key flows
- Live relative timestamps (for example: `Just now`, `12s ago`, `3m ago`)

## Project Structure

```text
src/
	app/
		core/
			constants/
			layout/
			models/
			services/
			utils/
		features/
			dashboard/
				dashboard.component.ts
				dashboard.component.html
				dashboard.component.scss
				components/
					add-custom-chart/
					custom-chart-card/
					dashboard-charts-grid/
					dashboard-kpi/
					dashboard-overview/
					list-view-dialog/
					temp-chart/
		shared/
			donut-chart/
			kpi-card/
```

## Data Sources

- Initial data: `src/assets/mock-data.json`
- Socket contract reference: `mock-socket.json`

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start development server:

```bash
npm start
```

3. Open:

```text
http://localhost:4200
```

## Available Scripts

- `npm start`: Run Angular dev server
- `npm run build`: Build production bundle
- `npm run watch`: Build in watch mode (development config)

## Notes

- Custom chart definitions and chart order are persisted in local storage.
- Real-time simulation starts when dashboard loads and stops when dashboard is destroyed.
