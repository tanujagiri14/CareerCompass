# CareerCompass: Comprehensive Cloud Deployment & PDF Storage Guide

This guide covers everything you need to deploy **CareerCompass** to production (Render, Vercel, or Railway) and addresses how to handle **PDF/Resume storage** in cloud environments.

---

## 📌 Part 1: Where to Store PDFs/Resumes (Render vs. Vercel)

### The Cloud Problem: Ephemeral vs. Serverless Filesystems
- **On Render (Free Tier):** Render web services use an **ephemeral filesystem**. Every time your app restarts, sleeps after 15 minutes of inactivity, or redeploys a new commit, any files saved to local disk (e.g. `/uploads/resumes/`) are **permanently wiped out**.
- **On Vercel:** Vercel is a **Serverless Platform**. The serverless lambda container has a **read-only** filesystem (except for a temporary `/tmp` folder that lives only for seconds during that specific HTTP request). You cannot save uploaded files locally on Vercel at all.

---

### 🏆 Recommended Solutions for PDF/Resume Storage

#### Option A: Cloud Link / Drive URL (Built-in & $0 Cost — Already Supported!)
In **CareerCompass**, the student profile already includes a **Direct Resume Link input**:
- Students upload their resume to **Google Drive**, **Dropbox**, **OneDrive**, or **GitHub**.
- They set sharing to *"Anyone with the link can view"* and paste the link into CareerCompass.
- **Benefits:**
  - 100% Free forever.
  - Zero cloud storage setup or API keys needed.
  - Works identically on Render, Vercel, AWS, or Railway without losing files.

---

#### Option B: Cloudinary (Best Dedicated Cloud Solution for PDFs)
Cloudinary provides a generous **free tier (25 Monthly Credits / ~25GB bandwidth & storage)** and supports PDFs as `raw` or `image` resources.

**How to integrate Cloudinary into CareerCompass:**
1. Sign up for free at [cloudinary.com](https://cloudinary.com/).
2. Grab your `Cloud Name`, `API Key`, and `API Secret` from the Dashboard.
3. Install the SDK:
   ```bash
   npm install cloudinary multer-storage-cloudinary
   ```
4. In `server/middleware/upload.js`, replace disk storage with Cloudinary storage:
   ```javascript
   const cloudinary = require('cloudinary').v2;
   const { CloudinaryStorage } = require('multer-storage-cloudinary');
   const multer = require('multer');

   cloudinary.config({
     cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
     api_key: process.env.CLOUDINARY_API_KEY,
     api_secret: process.env.CLOUDINARY_API_SECRET
   });

   const storage = new CloudinaryStorage({
     cloudinary: cloudinary,
     params: {
       folder: 'careercompass_resumes',
       resource_type: 'raw', // Required for PDF/DOCX
       format: async (req, file) => 'pdf',
       public_id: (req, file) => `resume-${req.user._id}-${Date.now()}`
     }
   });

   const upload = multer({ storage: storage });
   module.exports = upload;
   ```
5. Add to `.env`:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_key
   CLOUDINARY_API_SECRET=your_secret
   ```

---

#### Option C: Supabase Storage / Cloudflare R2 / AWS S3 / Firebase Storage
- **Supabase Storage:** 1GB free storage with built-in CDN links and simple REST SDK.
- **Cloudflare R2:** 10GB free storage with **$0 egress (bandwidth) fees**. Fully S3-compatible.
- **AWS S3:** 5GB free tier for 12 months.
- **Firebase Storage:** 5GB free tier backed by Google Cloud Storage.

---

#### Option D: Render Persistent Disks (Paid)
If you upgrade to Render's Starter plan ($7/mo), you can attach a **Persistent Disk** (from $0.25/GB/mo) and mount it to `/uploads/resumes`. This preserves files across deploys, but is not available on Render's free tier.

---

## 🚀 Part 2: Step-by-Step Deployment to Render (Recommended)

Render is the ideal platform for CareerCompass because it hosts the **Node.js Express backend and static frontend files in a single unified service**.

### Step 1: Set Up Free Cloud MongoDB (MongoDB Atlas)
1. Go to [mongodb.com/atlas](https://www.mongodb.com/cloud/atlas) and create a free account.
2. Create a free **M0 Sandbox cluster** (choose AWS or GCP in your nearest region).
3. Under **Database Access**, create a database user (e.g., `admin_user` with a secure password).
4. Under **Network Access**, click **Add IP Address** and select **Allow Access from Anywhere** (`0.0.0.0/0`).
5. Click **Connect** -> **Connect your application (Drivers)** -> copy your connection URI string:
   ```
   mongodb+srv://admin_user:<password>@cluster0.abcde.mongodb.net/careercompass?retryWrites=true&w=majority
   ```

---

### Step 2: Deploy to Render

You have two easy ways to deploy: **Method A (Easiest via Blueprint `render.yaml`)** or **Method B (Manual Web Service)**.

---

#### 🌟 Method A: 1-Click Blueprint Deploy (Recommended & Fastest)

CareerCompass includes a pre-configured [`render.yaml`](file:///c:/Users/HARSH/Desktop/CareerCompass/render.yaml) blueprint in the repository!

1. Log in to your [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** (top right) → **Blueprint**.
3. Select your repository: `https://github.com/HarshBhavsar25/CareerCompass.git`.
4. Render will automatically detect `render.yaml` and configure:
   - Web Service name: `careercompass`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `node server/server.js`
   - Health Check Path: `/api/health`
   - Auto Deploy on Git push: `Enabled`
   - Auto-generated JWT Secret: `Enabled`
5. Render will show prompt boxes for the two protected secrets (`sync: false`):
   - **`MONGODB_URI`**: Paste:
     ```
     mongodb+srv://harshbhavsar369_db_user:Harsh%402507@cluster0.qp0fve9.mongodb.net/careercompass?retryWrites=true&w=majority
     ```
   - **`CLOUDINARY_API_SECRET`**: Paste:
     ```
     O_bw4QDrRVyWb5YfVLfVTmcXgc8
     ```
6. Click **Apply**. Render will instantly build and deploy your live app!

---

#### 🛠️ Method B: Manual Web Service Setup

If you prefer to configure manually without blueprints:
1. Click **New +** → **Web Service**.
2. Connect `https://github.com/HarshBhavsar25/CareerCompass.git`.
3. Configure settings:
   - **Name:** `careercompass`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server/server.js`
   - **Plan:** `Free`
4. In the **Environment Variables** section, add:
   | Key | Value | Description |
   | :--- | :--- | :--- |
   | `NODE_ENV` | `production` | Production mode |
   | `PORT` | `10000` | Port assigned by Render |
   | `MONGODB_URI` | `mongodb+srv://harshbhavsar369_db_user:Harsh%402507@cluster0.qp0fve9.mongodb.net/careercompass?retryWrites=true&w=majority` | Your MongoDB Atlas connection |
   | `JWT_SECRET` | `careercompass_jwt_super_secret_key_2026_xyz!#` | Or any secure string (32+ chars) |
   | `JWT_EXPIRES_IN` | `7d` | Token expiry duration |
   | `CLOUDINARY_CLOUD_NAME` | `dfhvmrhde` | Your Cloudinary Cloud Name |
   | `CLOUDINARY_API_KEY` | `562323847148584` | Your Cloudinary API Key |
   | `CLOUDINARY_API_SECRET` | `O_bw4QDrRVyWb5YfVLfVTmcXgc8` | Your Cloudinary API Secret |
5. Click **Create Web Service**.

Your live app will be accessible at: `https://careercompass.onrender.com`

---

## ⏱️ Part 3: Keeping MongoDB Atlas & Render Active 24/7 with UptimeRobot ($0 Free)

### Why is this needed?
1. **Render Free Tier Sleep:** Free Render web services go to "sleep" after **15 minutes** of no incoming web requests. The next visitor must wait 50+ seconds for a cold start.
2. **MongoDB Atlas Idle Pause / Connection Drops:** Free M0 clusters will eventually pause after periods of inactivity, and idle TCP sockets can drop or time out when the Render container sleeps and wakes up.
3. **The Solution:** The `/api/health` endpoint in CareerCompass actively runs `mongoose.connection.db.admin().ping()` on every request. By having **UptimeRobot** ping this endpoint every **5 minutes**, both Render and MongoDB Atlas stay permanently warm, awake, and responsive 24/7 with zero downtime or cold starts!

---

### Step-by-Step UptimeRobot Setup:

1. **Sign Up / Log In:**
   - Go to [uptimerobot.com](https://uptimerobot.com/) and register for a free account.
2. **Add a New Monitor:**
   - On the UptimeRobot Dashboard, click the green **`+ Add New Monitor`** button.
3. **Configure Monitor Settings:**
   - **Monitor Type:** Select `HTTP(s)`
   - **Friendly Name:** `CareerCompass - MongoDB & App Keep-Alive`
   - **URL (or IP):** 
     ```text
     https://careercompass.onrender.com/api/health
     ```
     *(Replace `careercompass.onrender.com` with your exact Render web service URL)*
   - **Monitoring Interval:** Select `Every 5 minutes` (100% free on UptimeRobot)
   - **Monitor Timeout:** `30 seconds`
   - **HTTP Method:** `HEAD` or `GET` (Both are supported; `HEAD` saves bandwidth)
4. **Configure Alerts:**
   - Check the box next to your email under **"Alert Contacts to Notify"**.
   - Optional: Add Slack, Discord, or SMS webhooks for instant push notifications.
5. **Save Monitor:**
   - Click **`Create Monitor`**.

---

### How the Health & Keep-Alive Check Works:
- **Every 5 minutes**, UptimeRobot sends an HTTP request to `https://your-app.onrender.com/api/health`.
- Render processes the request, keeping the Node.js server from entering sleep mode.
- CareerCompass performs `mongoose.connection.db.admin().ping()`, measuring database latency and keeping MongoDB Atlas active.
- **Response when Healthy (HTTP 200):**
  ```json
  {
    "status": "healthy",
    "uptimeSeconds": 8452,
    "timestamp": "2026-10-16T14:35:00.000Z",
    "system": "CareerCompass API",
    "database": {
      "status": "connected",
      "readyState": 1,
      "pingLatency": "119ms",
      "error": null
    }
  }
  ```
- **Response when Database is Down (HTTP 503):**
  ```json
  {
    "status": "degraded",
    "uptimeSeconds": 8452,
    "timestamp": "2026-10-16T14:35:00.000Z",
    "system": "CareerCompass API",
    "database": {
      "status": "disconnected",
      "readyState": 0,
      "pingLatency": null,
      "error": "connection timed out"
    }
  }
  ```
  *When a 503 status code is returned, UptimeRobot immediately marks the monitor as `DOWN` and emails you an alert.*

---

## ⚡ Part 4: Deploying to Vercel (Alternative)

If you prefer Vercel, note that Vercel is serverless. To deploy an Express app to Vercel:

1. Create a `vercel.json` file in the project root:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server/server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "server/server.js"
       }
     ]
   }
   ```
2. In Vercel Project Settings, add the same Environment Variables (`MONGODB_URI`, `JWT_SECRET`, etc.).
3. *Note for Vercel:* File uploads to local disk will fail on Vercel; you **must** use **Cloudinary** or **Direct URL links** for resumes if deploying to Vercel.

---

## 🔑 Default Production Demo Credentials

Once deployed and auto-seeded:
- **Admin Portal:** `admin@careercompass.com` / `Admin@123`
- **Student Portal:** `student@careercompass.com` / `Student@123`
