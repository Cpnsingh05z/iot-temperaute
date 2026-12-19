# Deployment

This repository has a Vite frontend, an Express backend, and MongoDB. A simple GitHub-based setup is to deploy the frontend as a Render Static Site, the backend as a Render Web Service, and use MongoDB Atlas for the hosted database.

## 1. Prepare MongoDB Atlas

1. Create a MongoDB Atlas cluster and a database user.
2. Add the backend host's outbound IP addresses to the Atlas IP access list.
3. Copy the Atlas connection string and replace its password placeholder. Use the `hahw` database name.

Keep the connection string private. Do not commit it to GitHub.

## 2. Deploy the backend

In Render, create a Web Service from this GitHub repository:

- Root Directory: `backend`
- Build Command: `npm ci`
- Start Command: `npm start`
- Health Check Path: `/api/test`

Set these environment variables in the service settings:

- `MONGO_URI`: Atlas connection string, including the `hahw` database name
- `JWT_SECRET`: long, random secret
- `ADMIN_NAME`: initial administrator's name
- `ADMIN_EMAIL`: initial administrator's email
- `ADMIN_PASSWORD`: strong initial password (at least 8 characters)
- `CORS_ORIGINS`: frontend's full deployed URL, such as `https://your-site.onrender.com`

Render supplies `PORT` automatically. Leave `ALLOW_LOCAL_HAHW_IMPORT_WITHOUT_AUTH` unset or set it to `false` in production.

## 3. Deploy the frontend

Create a Render Static Site from the same GitHub repository:

- Root Directory: `frontend`
- Build Command: `npm ci && npm run build`
- Publish Directory: `dist`
- Environment Variable: `VITE_API_BASE_URL` set to the backend service URL, with no trailing slash

Add a rewrite rule so client-side routes load the React app:

- Source: `/*`
- Destination: `/index.html`
- Action: `Rewrite`

After the static site is deployed, copy its URL into the backend's `CORS_ORIGINS` variable and redeploy the backend if needed.

## Local development

Copy `backend/.env.example` to `backend/.env` and set the database and administrator values. Copy `frontend/.env.example` to `frontend/.env` if the local API is not at `https://iot-temperaute.onrender.com`.

Run `npm install` in each app folder. Start the backend with `npm run dev` from `backend`, then start the frontend with `npm run dev` from `frontend`.
