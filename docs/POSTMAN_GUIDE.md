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

---

## Step 4: Testing OAuth2 (Google)

Testing OAuth in Postman requires a manual "code exchange" since the login happens in the browser.

### 1. Configuration Check
Ensure these environment variables are set in your active environment (Local or Render):
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REDIRECT_URI` (Matches the one in Google Cloud Console)

### 2. Get the Authorization Code
1.  Construct your Google Auth URL manually (replace `YOUR_CLIENT_ID` and `YOUR_REDIRECT_URI`):
    ```text
    https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_REDIRECT_URI&scope=openid%20email%20profile&access_type=offline
    ```
2.  Paste this URL into your browser and log in with Google.
3.  Google will redirect you to your `REDIRECT_URI` with a `code` parameter in the URL.
    *   Example: `https://.../callback?code=4/0AfgeX...`
4.  **Copy the code string** (everything after `code=`).

### 3. Exchange Code in Postman
1.  Use the following JSON body for a `POST` to `{{baseUrl}}/auth/oauth2`:
    ```json
    {
      "provider": "google",
      "code": "PASTE_YOUR_CODE_HERE",
      "redirectUri": "YOUR_REDIRECT_URI"
    }
    ```
2.  Click **Send**.
3.  The server will exchange the code for user info and return your `accessToken`.

> [!IMPORTANT]
> The `redirectUri` sent in the JSON body **must exactly match** the one used in Step 2, otherwise Google will reject the request.

