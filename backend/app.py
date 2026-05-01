from fastapi import FastAPI, UploadFile, File, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timezone
import uvicorn
from model import process_image
from pydantic import BaseModel
import numpy as np
import concurrent.futures
from pathfinding import astar, dijkstra

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.mongodb_client = AsyncIOMotorClient("mongodb://localhost:27017/")
    app.mongodb = app.mongodb_client.lunar_db
    yield
    app.mongodb_client.close()

app = FastAPI(lifespan=lifespan)

# Allow frontend to access API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PathfindRequest(BaseModel):
    grid: list[list[float]]
    start: list[int]
    end: list[int]
    algorithm: str = "both"

def evaluate_path(grid_np, path):
    if not path:
        return float('inf'), 0
    length = len(path)
    # Count how many medium/high cost cells (e.g. non-green, non-red cells) the path traverses
    high_cost_cells = sum(1 for (y, x) in path if 1 < grid_np[y, x] < 1e6)
    score = length + (high_cost_cells * 4)  # Penalty for avoiding medium cost
    return score, high_cost_cells

@app.post("/api/pathfind")
def compute_path(req: PathfindRequest, background_tasks: BackgroundTasks):
    grid_np = np.array(req.grid)
    
    if req.algorithm == "astar":
        path = astar(grid_np, req.start, req.end)
        score, hc = evaluate_path(grid_np, path)
        return {
            "path": path,
            "cost": score,
            "algorithm": "A*",
            "explanation": f"A* computed. Path traverses {len(path)} waypoints with {hc} high-friction cells."
        }
    elif req.algorithm == "dijkstra":
        path = dijkstra(grid_np, req.start, req.end)
        score, hc = evaluate_path(grid_np, path)
        return {
            "path": path,
            "cost": score,
            "algorithm": "Dijkstra",
            "explanation": f"Dijkstra computed. Path traverses {len(path)} waypoints with {hc} high-friction cells."
        }
    else:
        # Run both in parallel
        with concurrent.futures.ThreadPoolExecutor() as executor:
            future_astar = executor.submit(astar, grid_np, req.start, req.end)
            future_dijkstra = executor.submit(dijkstra, grid_np, req.start, req.end)
            path_a = future_astar.result()
            path_d = future_dijkstra.result()
            
        score_a, hc_a = evaluate_path(grid_np, path_a)
        score_d, hc_d = evaluate_path(grid_np, path_d)
        
        return {
            "path_astar": path_a,
            "path_dijkstra": path_d,
            "cost_astar": score_a,
            "cost_dijkstra": score_d,
            "algorithm": "Parallel",
            "explanation": f"Comparison: A* (cost {score_a:.1f}) vs Dijkstra (cost {score_d:.1f})."
        }

@app.get("/api/missions")
async def get_missions():
    cursor = app.mongodb.missions.find().sort("timestamp", -1).limit(10)
    missions = await cursor.to_list(length=10)
    for m in missions:
        m["_id"] = str(m["_id"])
    return missions

@app.post("/api/upload")
async def upload_image(file: UploadFile = File(...)):
    contents = await file.read()
    
    # Process image to generate the segmented RGB image directly from UNet
    b64_image = process_image(contents)
    
    if b64_image:
        return {
            "message": "Image segmented successfully",
            "segmented_image": b64_image
        }
    else:
        return {
            "error": "Failed to run U-Net model. Please check the terminal logs."
        }

if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
