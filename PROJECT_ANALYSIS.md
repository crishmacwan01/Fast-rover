# SGP-6 — Lunar Surface Rover Path Optimization System
## Complete Project Analysis

---

## 1. Project Overview

A full-stack AI-powered application that allows users to upload lunar satellite imagery,
segments the terrain into traversable and obstacle zones using a U-Net deep learning model,
and computes optimal rover paths using A* or Dijkstra algorithms.

The system combines a Python-based machine learning backend with a modern React frontend
to provide an interactive dashboard for lunar mission planning.

---

## 2. Tech Stack

| Layer              | Technology                          | Version   |
|--------------------|-------------------------------------|-----------|
| Frontend Framework | React                               | 19.2.4    |
| Language           | TypeScript                          | ~5.9.3    |
| Build Tool         | Vite                                | 8.0.1     |
| CSS Framework      | Tailwind CSS (via @tailwindcss/vite)| 4.2.2     |
| Routing            | react-router-dom                    | 7.13.2    |
| HTTP Client        | axios                               | 1.13.6    |
| Icons              | lucide-react                        | 1.7.0     |
| Backend Framework  | FastAPI (Python)                    | —         |
| ML Framework       | PyTorch + segmentation_models_pytorch | —       |
| Database           | MongoDB (via Motor async driver)    | localhost:27017 |
| Image Processing   | OpenCV (cv2)                        | —         |

---

## 3. Project Structure

```
SGP-6/
├── unet_model.pth                  # Pre-trained U-Net weights (~98 MB)
├── package.json                    # Root-level dependencies
├── PROJECT_OVERVIEW.md             # High-level project summary
├── README.md                       # Setup and usage instructions
│
├── backend/
│   ├── app.py                      # FastAPI server with 3 REST endpoints
│   ├── model.py                    # U-Net inference pipeline
│   ├── pathfinding.py              # A* and Dijkstra implementations
│   ├── test_smp.py                 # Model architecture probe/test script
│   └── venv/                       # Python virtual environment
│
└── frontend/
    ├── vite.config.ts              # Vite + React + Tailwind v4 plugin
    ├── package.json                # Frontend dependencies
    ├── index.html                  # SPA entry point
    └── src/
        ├── main.tsx                # React DOM root
        ├── App.tsx                 # Router configuration
        ├── index.css               # Tailwind import + body styles
        ├── App.css                 # (Legacy Vite boilerplate — unused)
        │
        ├── components/
        │   ├── ControlPanel.tsx        # Algorithm selector + action buttons
        │   ├── ImageUploader.tsx       # Drag-and-drop file upload
        │   ├── InteractiveCanvas.tsx   # Clickable canvas with waypoint placement
        │   └── layout/
        │       ├── MainLayout.tsx      # Shell layout (Sidebar + Outlet)
        │       └── Sidebar.tsx         # Navigation sidebar with active states
        │
        └── pages/
            ├── Dashboard.tsx           # Landing page + mission history table
            ├── Segmentation.tsx        # Image upload → segmentation viewer
            ├── Pathfinding.tsx         # Full path planning workflow
            └── Settings.tsx            # Placeholder settings cards
```

---

## 4. Backend Architecture

### 4.1 Machine Learning Pipeline (model.py)

The ML pipeline processes raw lunar images through a U-Net segmentation model:

**Step-by-step flow:**

1. **Image Decoding** — Raw bytes are decoded via OpenCV into a numpy array.
2. **Dynamic Resizing** — The image is resized while preserving aspect ratio:
   - Maximum dimension capped at 1536 pixels.
   - Both dimensions are rounded to the nearest multiple of 32 (required by U-Net).
   - Uses `INTER_AREA` interpolation for downscaling, `INTER_CUBIC` for upscaling.
3. **Tensor Conversion** — Image is converted from HWC to CHW format, normalized to [0, 1].
4. **Inference** — The tensor is passed through the U-Net model:
   - On CUDA GPUs: uses `torch.autocast` with float16 for ~2× throughput.
   - On CPU: uses standard float32 (bfloat16 emulation is too slow).
5. **Post-processing** — Softmax probabilities are computed across 3 output classes:
   - **Class 0** — Background (ignored in visualization).
   - **Class 1** — Traversable terrain → mapped to the **Green** channel.
   - **Class 2** — Obstacles/craters → mapped to the **Red** channel (boosted ×2.5 for visibility).
6. **Output** — The colored heatmap is resized back to the original image dimensions
   and encoded as a Base64 PNG data URI for direct frontend consumption.

**Model Details:**
- Architecture: `smp.Unet` with ResNet34 encoder
- Input: 3-channel RGB image
- Output: 3-class segmentation mask
- Weights file: `unet_model.pth` (~98 MB, stored in project root)

---

### 4.2 REST API (app.py)

The FastAPI server exposes three endpoints:

| Endpoint          | Method | Description                                              |
|-------------------|--------|----------------------------------------------------------|
| `/api/upload`     | POST   | Accepts an image file, runs U-Net inference, returns a base64 segmented heatmap |
| `/api/pathfind`   | POST   | Accepts a cost grid + start/end coordinates + algorithm choice, returns computed path |
| `/api/missions`   | GET    | Returns the 10 most recent mission logs from MongoDB     |

**Pathfinding Request Schema:**
```json
{
  "grid": [[...], [...]],       // 2D array of traversal costs
  "start": [y, x],              // Start coordinates (row, column)
  "end": [y, x],                // End coordinates (row, column)
  "algorithm": "astar"           // Options: "astar", "dijkstra", "both"
}
```

**Parallel Comparison Mode ("both"):**
- Both A* and Dijkstra run simultaneously via `concurrent.futures.ThreadPoolExecutor`.
- Each path is scored using a composite formula:
  ```
  score = path_length + (high_cost_cells × 4)
  ```
  Where `high_cost_cells` = cells with cost between 1 and 1,000,000 (medium-difficulty terrain).
- The algorithm with the lower score is selected.

**Mission Logging:**
- Each pathfinding result is saved asynchronously to MongoDB (`lunar_db.missions`) as a background task.
- Logs include: timestamp, coordinates, algorithm used, nodes traversed, high-cost cells, cost score, and a human-readable explanation.

---

### 4.3 Pathfinding Algorithms (pathfinding.py)

Both A* and Dijkstra share the same movement model:

**Movement:** 8-directional (orthogonal + diagonal)
- Orthogonal moves cost `1.0 × cell_cost`
- Diagonal moves cost `1.414 × cell_cost` (√2 approximation)

**Obstacle Handling:** Cells with cost ≥ 1,000,000 are treated as impassable.

**A* Algorithm:**
- Uses a priority queue (min-heap) with `f(n) = g(n) + h(n)`.
- Heuristic: Euclidean distance between current node and goal.
- Explores fewer nodes than Dijkstra when the heuristic gives good guidance.

**Dijkstra Algorithm:**
- Uses a priority queue with `f(n) = g(n)` only (no heuristic).
- Guarantees the shortest path but explores more nodes.

**Path Reconstruction:**
- Both algorithms reconstruct the full path from goal to start using a `came_from` dictionary.
- Returns an ordered list of (y, x) coordinate tuples.

---

## 5. Frontend Architecture

### 5.1 Routing Structure

The app uses `react-router-dom` with nested routing under a shared `MainLayout`:

```
/                   → Dashboard      (landing page + mission history)
/segmentation       → Segmentation   (upload → segmented output viewer)
/pathfinding        → Pathfinding    (full path planning workflow)
/settings           → Settings       (placeholder configuration cards)
```

All routes share the `MainLayout` wrapper, which provides a persistent sidebar navigation
and a main content area via React Router's `<Outlet />`.

---

### 5.2 Page Descriptions

#### Dashboard (/)
- **Hero section** with gradient text and ambient background blur effects.
- **Two feature cards:**
  - "Semantic Heatmaps" — describes the U-Net capability.
  - "Start Pathfinding" — CTA button linking to `/pathfinding`.
- **Mission History Table** — fetches the last 10 pathfinding runs from `/api/missions`.
  Displays: timestamp, algorithm (with colored badge), start/end coordinates,
  node count, and cost penalty score.

#### Segmentation (/segmentation)
- Simple upload-and-view workflow.
- User uploads a lunar image via drag-and-drop or file picker.
- Image is sent to `/api/upload` for U-Net processing.
- Displays original and segmented images side-by-side.
- Includes a "Test Another Image" reset button.

#### Pathfinding (/pathfinding) — Core Feature
- **Upload Phase**: Image is uploaded and automatically sent to `/api/upload` for segmentation.
- **Point Selection**: User clicks on the canvas to set start (green) and end (red) points.
- **Grid Extraction**: The segmented image is downscaled to a 100×100 grid on an offscreen canvas.
  Each pixel is classified based on RGB dominance:
  - Red-dominant (R > G+40 and R > B+40) → cost 1,000,000 (impassable obstacle)
  - Green-dominant (G > R+30 and G > B+30) → cost 1 (safe terrain)
  - Ambiguous → cost 5 (medium-friction terrain)
- **Pathfinding**: User selects A*, Dijkstra, or "Run Parallel & Compare".
- **Visualization**: The computed path is drawn as a blue line on the canvas.
  A white rover marker is placed at the destination.
- **Results Panel**: Shows selected algorithm, explanation text, and cost score.

#### Settings (/settings)
- Static placeholder page with four non-functional cards:
  General Configuration, Security & Access, Notifications, Model Maintenance.

---

### 5.3 Reusable Components

| Component          | Location                                 | Description                                    |
|--------------------|------------------------------------------|------------------------------------------------|
| MainLayout         | `components/layout/MainLayout.tsx`       | Flex container with Sidebar + Outlet           |
| Sidebar            | `components/layout/Sidebar.tsx`          | Navigation links with active state highlighting, gradient branding |
| ImageUploader      | `components/ImageUploader.tsx`           | Drag-and-drop file upload with loading state   |
| ControlPanel       | `components/ControlPanel.tsx`            | Algorithm dropdown, start/end indicators, Find Path button |
| InteractiveCanvas  | `components/InteractiveCanvas.tsx`       | Responsive canvas with click-to-place waypoints and path rendering |

**Note:** `ControlPanel` and `InteractiveCanvas` are currently not imported by any page.
The Pathfinding page has its own inline canvas and control logic instead.

---

### 5.4 Design System

- **Theme:** Dark mode with `slate-900/950` backgrounds.
- **Glass effects:** Uses `backdrop-blur` for glassmorphism panels.
- **Gradients:** Blue-to-indigo and violet-to-fuchsia accent gradients.
- **Typography:** System font stack (Apple system, Inter, Roboto).
- **Animations:** Tailwind `animate-in`, `fade-in`, `slide-in-from-bottom`, hover scales, pulse effects.
- **Responsive:** Grid layouts adapt from single-column (mobile) to multi-column (desktop).

---

## 6. Data Flow — End-to-End Path Planning

```
1. User uploads a lunar surface image (PNG/JPG)
        ↓
2. Frontend sends image to POST /api/upload
        ↓
3. Backend runs U-Net inference → returns base64 RGB heatmap
   (Green = safe, Red = obstacle)
        ↓
4. Frontend displays the segmented map on an HTML canvas
        ↓
5. User clicks on the canvas to set Start and End points
        ↓
6. Frontend extracts a 100×100 cost grid from the segmented image:
   - Green pixels → cost 1 (traversable)
   - Red pixels → cost 1,000,000 (obstacle)
   - Other pixels → cost 5 (medium terrain)
        ↓
7. Frontend sends grid + coordinates to POST /api/pathfind
        ↓
8. Backend runs A* and/or Dijkstra on the grid
        ↓
9. Path is returned as a list of (y, x) waypoints
        ↓
10. Frontend draws the path as a blue line on the canvas
        ↓
11. Mission log is saved to MongoDB in the background
```

---

## 7. Observations and Improvement Areas

### Currently Unused Code
- **ControlPanel.tsx** — Built as a reusable algorithm selector but not imported anywhere.
- **InteractiveCanvas.tsx** — Built as a reusable canvas component but not imported anywhere.
- **App.css** — Contains legacy Vite scaffolding styles (`.hero`, `.counter`, `#next-steps`)
  that are not referenced by any current component.

### Algorithm Optimization
- The A* heuristic currently uses **Euclidean distance**. Since the movement model
  supports 8-directional travel, switching to **Chebyshev distance** (`max(|dy|, |dx|)`)
  would make the heuristic admissible and could improve search efficiency.

### Configuration
- The **API base URL** (`http://127.0.0.1:8000/api`) is hardcoded in both
  `Segmentation.tsx` and `Pathfinding.tsx`. This should be centralized
  via an environment variable or a shared config file.
- The **grid resolution** is fixed at 100×100. Making this configurable would allow
  users to trade off between path accuracy and computation speed.

### Settings Page
- The Settings page is entirely placeholder — all four cards are static with no
  click handlers, forms, or backend integration.

### MongoDB Dependency
- The app requires a running MongoDB instance at `localhost:27017`. If MongoDB
  is unavailable, the Dashboard will fail to load mission history and the
  pathfinding background task will silently fail.

---

## 8. How to Run

### Backend
```powershell
cd backend
.\venv\Scripts\activate
uvicorn app:app --reload
```
Backend starts at: `http://127.0.0.1:8000`

### Frontend
```powershell
cd frontend
npm run dev
```
Frontend starts at: `http://localhost:5173`

### Requirements
- Python 3.x with PyTorch, segmentation_models_pytorch, FastAPI, uvicorn, motor, opencv-python
- Node.js (for frontend)
- MongoDB running on localhost:27017 (for mission logging)
- `unet_model.pth` in the project root directory

---

*Document generated on April 4, 2026*
