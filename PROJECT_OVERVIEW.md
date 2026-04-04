# Lunar Surface Rover Path Optimization System - Project Overview

This document provides a comprehensive overview of the architecture, codebase, and primary functionalities of the `SGP-6` project.

## 🧠 Backend Architecture
The backend is a **FastAPI** Python application that acts as the core engine for machine learning inference and pathfinding logic.

1. **Machine Learning Pipeline (`model.py`)**:
   - Uses PyTorch (`torch`) combined with the `segmentation_models_pytorch` library.
   - Loads a ResNet34-based U-Net architecture (`unet_model.pth`) representing a segmentation model.
   - Robust device-handling favors CUDA using `autocast` mixed-precision (`torch.float16`) for accelerated inference, and falls back smoothly to CPU `float32`.
   - The model splits the image into three classes—processing traversable grounds into the green channel, and obstacles into the red channel, returning a segmented RGB heatmap dynamically resized via OpenCV back exactly to the frontend over a Base64 string line.

2. **REST API (`app.py`)**:
   - **`/api/upload`**: Takes raw image uploads, feeds them through your ML `process_image` wrapper, safely handles exceptions, and streams the segmented Base64 payload back.
   - **`/api/pathfind`**: The core navigation API taking an array grid and start/end coordinates. It allows running `A*` (heuristic execution with diagonal support) or `Dijkstra` algorithms. For comparison mode `"both"`, it processes dual algorithms simultaneously spinning up parallel background threads through `concurrent.futures`. Path evaluation logic penalizes difficult terrain traversing by calculating higher friction scores.
   - **`/api/missions`**: Interacts asynchronously via Motor with a local **MongoDB** (`mongodb://localhost:27017/` -> `lunar_db`), saving telemetry logs and serving the top 10 most recent navigation missions.

## 💻 Frontend Architecture
The frontend is a modern and robust single-page application (SPA) setup designed for high performance and clean structure.

1. **Tech Stack**: Built with **React, TypeScript, Vite, and Tailwind CSS**.
2. **Routing Structure (`App.tsx`)**:
   Implements client-side hierarchical navigation via `react-router-dom`, wrapping everything in a central `<MainLayout />`. Routes are divided logically across distinct feature spaces:
   - `/` - **Dashboard Page**: serves high-level telemetry and summary stats.
   - `/segmentation` - **Segmentation Page**: focused solely on interacting with the `/api/upload` endpoint and displaying terrain map layers.
   - `/pathfinding` - **Pathfinding Page**: for dragging out points and invoking the path algorithm API to draw paths dynamically on an interactive canvas.
   - `/settings` - **Settings Page**: to configure user/rover preferences.

## 🚀 Overall Strengths
- **Concurrent Processing**: Leveraging `concurrent.futures.ThreadPoolExecutor()` to run Dijkstra and A* simultaneously to compare best scores is a highly optimized and professional pattern.
- **Dynamic Image Scaling**: The inference function automatically downscales inputs (preserving aspect ratios) to keep multiples of 32 for U-Net architecture compatibilities before doing a reverse map operation—preventing out-of-memory bugs effectively.
