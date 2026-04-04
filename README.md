# Lunar Surface Rover Path Optimization System

This application allows users to upload a lunar surface image, select a start and end point, and computes an optimal rover path avoiding obstacles (craters, rocks).

## Architecture
- **Backend**: FastAPI (Python), OpenCV, PyTorch. Computes the obstacle grid using image processing and runs A* or Dijkstra's algorithm.
- **Frontend**: React + TypeScript + Vite + Tailwind CSS. Provides an interactive canvas for visualizing the image and the computed path.

## Algorithms
- **Image Processing**: The backend first attempts to load `unet_model.pth`. If the model successfully loads, it can be used for segmentation. Currently, a robust OpenCV fallback converts image intensity (dark areas) into a high-cost obstacle map.
- **A* Algorithm**: (Primary) Explores paths using a Chebyshev heuristic allowing orthogonal and diagonal movements, favoring lower-cost terrain.
- **Dijkstra**: (Alternative) Explores paths uniformly without a heuristic. Useful for comparison.

## Running the Application Locally

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Activate the virtual environment (created automatically):
   ```powershell
   # Windows
   .\venv\Scripts\activate
   ```
3. Start the FastAPI development server:
   ```bash
   uvicorn app:app --reload
   ```
   The backend will start at `http://127.0.0.0:8000`.

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to the URL provided by Vite (usually `http://localhost:5173`).

## Usage
1. Drag and drop a lunar surface image (PNG/JPG) onto the upload area.
2. Click on the image to set the **Start Point** (Green dot).
3. Click again to set the **End Point** (Red dot).
4. Select an algorithm (A* or Dijkstra) from the dropdown.
5. Click **Find Path**. A blue line representing the optimal path will be drawn once computed.
6. Click **Reset** to clear the points and try again.
