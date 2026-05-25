# Expense Tracker — Complete Setup Guide
# Python (FastAPI) + React + Supabase + Vercel + Render
# 100% Free Forever

=======================================================
FOLDER STRUCTURE
=======================================================

expense-app/
├── backend/          ← Python FastAPI (hosted on Render)
│   ├── main.py
│   ├── requirements.txt
│   ├── render.yaml
│   └── .env          ← your Supabase keys (never share this)
│
└── frontend/         ← React Dashboard (hosted on Vercel)
    ├── src/
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    ├── public/
    │   └── index.html
    ├── package.json
    └── .env          ← your backend API URL


=======================================================
STEP 1 — SET UP SUPABASE (your database)
=======================================================

1. Go to https://supabase.com → Sign up free
2. Click "New Project" → name it "expense-tracker"
3. Choose region: Southeast Asia (Singapore) — closest to India
4. Wait ~2 mins for project to be ready

5. Create the expenses table:
   → Click "SQL Editor" in the left sidebar
   → Paste this SQL and click "Run":

   CREATE TABLE expenses (
     id BIGSERIAL PRIMARY KEY,
     description TEXT NOT NULL,
     category TEXT NOT NULL,
     amount NUMERIC NOT NULL,
     date DATE NOT NULL,
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

6. Get your API keys:
   → Go to Settings → API
   → Copy "Project URL"  → paste into backend/.env as SUPABASE_URL
   → Copy "anon public" key → paste into backend/.env as SUPABASE_KEY


=======================================================
STEP 2 — RUN THE BACKEND LOCALLY
=======================================================

Open VS Code → open the "backend" folder in terminal

# Install Python dependencies
pip install -r requirements.txt

# Run the API
uvicorn main:app --reload

✅ API is now running at: http://localhost:8000
✅ Test it by opening: http://localhost:8000/expenses
✅ API docs auto-generated at: http://localhost:8000/docs


=======================================================
STEP 3 — RUN THE FRONTEND LOCALLY
=======================================================

Open a NEW terminal in VS Code → open the "frontend" folder

# Install Node dependencies (only needed once)
npm install

# Start React app
npm start

✅ Dashboard opens at: http://localhost:3000
✅ It connects to your local Python API at port 8000
✅ Data saves to Supabase in real time

You can now add expenses and see them in Supabase!


=======================================================
STEP 4 — PUSH CODE TO GITHUB
=======================================================

Go to https://github.com → New repository
Create two repos:
  - "expense-tracker-backend"
  - "expense-tracker-frontend"

In VS Code terminal (backend folder):
  git init
  git add .
  git commit -m "initial backend"
  git remote add origin https://github.com/YOUR_USERNAME/expense-tracker-backend.git
  git push -u origin main

In VS Code terminal (frontend folder):
  git init
  git add .
  git commit -m "initial frontend"
  git remote add origin https://github.com/YOUR_USERNAME/expense-tracker-frontend.git
  git push -u origin main

IMPORTANT: Add .env to .gitignore so your keys stay private!
  echo ".env" >> .gitignore


=======================================================
STEP 5 — DEPLOY BACKEND TO RENDER (free hosting)
=======================================================

1. Go to https://render.com → Sign up with GitHub
2. Click "New" → "Web Service"
3. Connect your "expense-tracker-backend" GitHub repo
4. Settings:
   - Name: expense-tracker-api
   - Runtime: Python 3
   - Build Command: pip install -r requirements.txt
   - Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
5. Scroll to "Environment Variables" → Add:
   - SUPABASE_URL = (paste your Supabase URL)
   - SUPABASE_KEY = (paste your Supabase anon key)
6. Click "Create Web Service"

✅ After 2-3 mins your API is live at:
   https://expense-tracker-api.onrender.com


=======================================================
STEP 6 — DEPLOY FRONTEND TO VERCEL (free hosting)
=======================================================

1. Go to https://vercel.com → Sign up with GitHub
2. Click "Add New Project" → Import "expense-tracker-frontend"
3. Before deploying, add Environment Variable:
   - Name:  REACT_APP_API_URL
   - Value: https://expense-tracker-api.onrender.com
4. Click "Deploy"

✅ After ~1 min your dashboard is live at:
   https://expense-tracker-frontend.vercel.app


=======================================================
STEP 7 — YOU'RE DONE! 🎉
=======================================================

Your dashboard: https://expense-tracker-frontend.vercel.app
Your API:       https://expense-tracker-api.onrender.com
Your data:      https://supabase.com (login to see your table)

Add expenses from any phone/laptop — data saves to Supabase forever.


=======================================================
HOW TO UPDATE THE UI LATER
=======================================================

1. Edit frontend/src/App.js or App.css in VS Code
2. Run: git add . && git commit -m "updated UI" && git push
3. Vercel auto-redeploys in ~30 seconds
4. Your data in Supabase is NEVER affected by UI changes


=======================================================
TROUBLESHOOTING
=======================================================

❌ "Cannot connect to API" error in dashboard
   → Backend might be sleeping (Render free tier)
   → Wait 30-50 seconds and refresh — it wakes up automatically

❌ "CORS error" in browser console
   → Make sure REACT_APP_API_URL in Vercel matches your Render URL exactly

❌ Data not showing up
   → Check Supabase SQL editor: SELECT * FROM expenses;
   → Check Render logs for Python errors

❌ npm install fails
   → Make sure Node.js is installed: https://nodejs.org (download LTS version)
