# Campus Lost & Found

A campus-focused web application that helps students report lost belongings and find items reported by others.

## Features
- Submit lost and found reports.
- Browse available reports.
- Search reports.
- Filter reports by status and type.
- Edit existing reports through the API.
- Update report status.
- Delete reports.
- Validate report information.
- Store reports in a JSON file through an Express backend.

## Technologies
- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- REST API
- JSON file storage

## Requirements
- Node.js and npm

## Installation

Clone the repository and enter its directory:

```bash
npm install
```

Start the application:

```bash
node server.js
```

Open:

http://localhost:3000

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Backend health |
| GET | /api/reports | Retrieve reports |
| POST | /api/reports | Create report |
| PUT | /api/reports/:id | Update report |
| PATCH | /api/reports/:id/status | Change status |
| DELETE | /api/reports/:id | Delete report |
| GET | /api/search?q= | Search reports |
| GET | /api/reports/filter | Filter reports |

## Testing

```bash
node --test tests/validation.test.js tests/validation-limits.test.js
```

The HTTP integration test can be run separately:

```bash
node --test tests/api.integration.test.js
```

## Data Storage

Reports are stored in `data/reports.json`.

## Future Improvements
- Student authentication
- Image uploads
- Admin dashboard
- Database integration
- Email notifications

## Developer
B.Tech Computer Science and Engineering Student
