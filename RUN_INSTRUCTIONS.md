# Step-by-Step Run Instructions

## Option 1: Using Docker (Recommended)

### Step 1: Navigate to Project Root
```bash
cd C:\Users\LENOVO\Desktop\MAF-App
```

### Step 2: Build Docker Images
```bash
docker-compose build
```
This will:
- Build the backend Python/FastAPI service
- Build the frontend Next.js application
- Install all dependencies

**Expected output**: Both services should build successfully without errors.

### Step 3: Start the Services
```bash
docker-compose up
```

Or to run in detached mode (background):
```bash
docker-compose up -d
```

**Expected output**: 
- Backend will start on `http://localhost:8000`
- Frontend will start on `http://localhost:3000`

### Step 4: Access the Application
- Open your browser and go to: **http://localhost:3000**
- The backend API will be available at: **http://localhost:8000**
- API documentation: **http://localhost:8000/docs**

### Step 5: Stop the Services
Press `Ctrl+C` if running in foreground, or:
```bash
docker-compose down
```

---

## Option 2: Manual Setup (Without Docker)

### Backend Setup

#### Step 1: Navigate to Backend Directory
```bash
cd C:\Users\LENOVO\Desktop\MAF-App\backend
```

#### Step 2: Create Virtual Environment
```bash
python -m venv venv
```

#### Step 3: Activate Virtual Environment
**Windows PowerShell:**
```bash
.\venv\Scripts\Activate.ps1
```

**Windows CMD:**
```bash
venv\Scripts\activate.bat
```

#### Step 4: Install Dependencies
```bash
pip install -r requirements.txt
```

#### Step 5: Create Uploads Directory
```bash
mkdir uploads
```

#### Step 6: Start Backend Server
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Expected output**: 
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
```

### Frontend Setup

#### Step 1: Open New Terminal and Navigate to Frontend
```bash
cd C:\Users\LENOVO\Desktop\MAF-App\frontend
```

#### Step 2: Install Dependencies
```bash
npm install
```

#### Step 3: Set Environment Variable (Optional)
Create a `.env.local` file:
```bash
echo NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api > .env.local
```

#### Step 4: Start Frontend Development Server
```bash
npm run dev
```

**Expected output**:
```
  ▲ Next.js 14.2.5
  - Local:        http://localhost:3000
  - ready started server on 0.0.0.0:3000
```

#### Step 5: Access the Application
- Open browser: **http://localhost:3000**

---

## Quick Start Commands Summary

### Docker (Easiest)
```bash
cd C:\Users\LENOVO\Desktop\MAF-App
docker-compose build
docker-compose up
```

### Manual
**Terminal 1 (Backend):**
```bash
cd C:\Users\LENOVO\Desktop\MAF-App\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 (Frontend):**
```bash
cd C:\Users\LENOVO\Desktop\MAF-App\frontend
npm install
npm run dev
```

---

## Troubleshooting

### Docker Issues

**If build fails:**
```bash
# Clean and rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up
```

**If ports are already in use:**
- Change ports in `docker-compose.yml`:
  - Backend: `"8001:8000"` instead of `"8000:8000"`
  - Frontend: `"3001:3000"` instead of `"3000:3000"`

### Backend Issues

**If uvicorn not found:**
```bash
pip install uvicorn[standard]
```

**If database errors:**
- The SQLite database will be created automatically on first run
- Check that `backend/uploads` directory exists

### Frontend Issues

**If npm install fails:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**If build fails:**
```bash
# Check Node.js version (should be 18+)
node --version
npm --version
```

---

## Testing the Application

1. **Upload a Memory Dump:**
   - Go to http://localhost:3000
   - Enter a Case ID (e.g., "CASE-2025-001")
   - Select a `.raw` or `.vmem` file (or use a test file)
   - Click "Upload Evidence"

2. **Run Analysis:**
   - Select the uploaded file from the list
   - Click "Run Analysis"
   - Wait for analysis to complete

3. **View Results:**
   - Check the AI Anomaly Summary
   - View Process Tree visualization
   - Check Network Activity
   - Review Suspicious Processes table

4. **Generate PDF Report:**
   - Use the API endpoint: `GET /api/report/{file_id}`
   - Or add a button in the UI to download the report

---

## API Endpoints

Once running, test these endpoints:

- `GET http://localhost:8000/api/files` - List all uploaded files
- `POST http://localhost:8000/api/upload` - Upload a memory dump
- `POST http://localhost:8000/api/analyze/{file_id}` - Run analysis
- `GET http://localhost:8000/api/results/{file_id}` - Get analysis results
- `GET http://localhost:8000/api/alerts/by_file/{file_id}` - Get alerts
- `GET http://localhost:8000/api/report/{file_id}` - Download PDF report
- `GET http://localhost:8000/docs` - Interactive API documentation

---

## Next Steps

After the application is running:
1. Upload a test memory dump file
2. Run analysis to see the ML/DL pipeline in action
3. View the dashboard visualizations
4. Check the chain-of-custody logs
5. Generate a PDF forensic report

