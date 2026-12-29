# Campus Lost & Found API

## GET /api/reports
Returns all reports.

## POST /api/reports
Creates a new report.

Required fields:
- name
- type
- category
- location
- description

## PUT /api/reports/:id
Updates an existing report.

## DELETE /api/reports/:id
Deletes an existing report.

## Storage
Reports are stored in data/reports.json.
