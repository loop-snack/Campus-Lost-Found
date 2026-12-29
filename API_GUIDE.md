# Campus Lost & Found API

Base URL: http://localhost:3000

## Health
GET /api/health

Returns the API service status.

## Get reports
GET /api/reports

Returns all submitted reports.

## Create report
POST /api/reports

Required JSON fields:
- name
- type
- category
- location
- description

## Update report
PUT /api/reports/:id

Updates an existing report.

## Delete report
DELETE /api/reports/:id

Deletes a report using its ID.

## Response format
The API returns JSON data. Invalid requests return an appropriate HTTP error.
