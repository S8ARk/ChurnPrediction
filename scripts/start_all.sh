#!/bin/bash
# ChurnSight Execution Root

echo "Starting ChurnSight Full Stack System..."

echo "1. Standing up FastAPI Backend (Port 8000)..."
cd python
python -m uvicorn main:app --reload --port 8000 &
PROXY_PID=$!
cd ..

echo "2. Standing up React Frontend Layout (Port 5173)..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "Everything is running!"
echo "Navigate to http://localhost:5173"
echo "Press [CTRL+C] to gracefully exit..."

wait $PROXY_PID $FRONTEND_PID
