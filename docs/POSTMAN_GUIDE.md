# Postman Testing Guide

Use these steps to test the API locally after setting up the application.

## Prerequisites

-   **Postman**: Download and install [Postman](https://www.postman.com/downloads/).

## Step 1: Import Collection

1.  Open Postman.
2.  Click **Import** and select the `finance-api.postman_collection.json` file.
3.  You will see a new collection named **Finance Dashboard API** on the left panel.

## Step 2: Configure Environments

1.  Click **Import** and select the two files in the `postman/environments/` folder:
    -   `local.postman_environment.json`
    -   `render.postman_environment.json`
2.  In the top-right corner of Postman, use the **Environment dropdown** to switch:
    -   Select **Finance API - Local** for local development.
    -   Select **Finance API - Render** to test your live production deployment.
3.  The `baseUrl` will update automatically based on your selection.

## Step 3: Login to Get Authed

You don't need to manually copy and paste JWT tokens.

1.  Go to the **Auth** folder in the collection.
2.  Click on **Login (Admin)** and click **Send**.
3.  The response will include a `token`.
4.  A post-execution "Test" script will automatically save this token to the `token` variable.

**Check Variable**: Click the collection name > **Variables** tab to see the updated `token`.

## Step 4: Test Protected Routes

Now you can run any other request (e.g., **List Records**). The `Authorization` header is automatically set to `Bearer {{token}}`.

### Testing RBAC (Role-Based Access Control)

1.  **Admin Testing**: Login with `Admin` credentials and try creating a record (`POST /records`).
2.  **Viewer Testing**: Login with `Viewer` credentials and try creating a record.
    -   **Expected**: `403 Forbidden` (Viewers cannot create records).
3.  **Analyst Testing**: Login with `Analyst` credentials and try accessing **Get Trends**.
    -   **Expected**: `200 OK`.

---

### Sample Credentials

| Role | Email | Password |
|---|---|---|
| **ADMIN** | `admin@finance.com` | `Admin123!` |
| **ANALYST** | `analyst@finance.com` | `Analyst123!` |
| **VIEWER** | `viewer@finance.com` | `Viewer123!` |
