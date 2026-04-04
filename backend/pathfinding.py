import heapq
import numpy as np

def heuristic(a, b):
    # Euclidean distance
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** 0.5

def get_neighbors(node, grid_shape):
    y, x = node
    directions = [
        (-1, 0), (1, 0), (0, -1), (0, 1), # Orthogonal
        (-1, -1), (-1, 1), (1, -1), (1, 1) # Diagonal
    ]
    neighbors = []
    for dy, dx in directions:
        ny, nx = y + dy, x + dx
        if 0 <= ny < grid_shape[0] and 0 <= nx < grid_shape[1]:
            # Optional: Add diagonal distance as slightly higher
            distance = 1.414 if (dy != 0 and dx != 0) else 1.0
            neighbors.append(((ny, nx), distance))
    return neighbors

def astar(grid, start, goal):
    """
    grid: 2D numpy array where higher values are higher cost.
          inf or very high values mean non-traversable.
    start: (y, x)
    goal: (y, x)
    """
    start = (int(start[0]), int(start[1]))
    goal = (int(goal[0]), int(goal[1]))
    
    if grid[start] == np.inf or grid[goal] == np.inf:
        return []

    frontier = []
    heapq.heappush(frontier, (0, start))
    came_from = {}
    cost_so_far = {}
    
    came_from[start] = None
    cost_so_far[start] = 0
    
    while frontier:
        _, current = heapq.heappop(frontier)
        
        if current == goal:
            break
            
        for next_node, dist in get_neighbors(current, grid.shape):
            # Cost multiplier: dist * node_cost
            if grid[next_node] >= 1e6: # treat high values as obstacles
                continue
            
            new_cost = cost_so_far[current] + (grid[next_node] * dist)
            if next_node not in cost_so_far or new_cost < cost_so_far[next_node]:
                cost_so_far[next_node] = new_cost
                priority = new_cost + heuristic(goal, next_node)
                heapq.heappush(frontier, (priority, next_node))
                came_from[next_node] = current
                
    # Reconstruct path
    current = goal
    path = []
    if current not in came_from:
        return [] # Path not found
        
    while current != start:
        path.append(current)
        current = came_from.get(current)
        if current is None:
            return []
            
    path.append(start)
    path.reverse()
    return path

def dijkstra(grid, start, goal):
    start = (int(start[0]), int(start[1]))
    goal = (int(goal[0]), int(goal[1]))
    
    if grid[start] == np.inf or grid[goal] == np.inf:
        return []

    frontier = []
    heapq.heappush(frontier, (0, start))
    came_from = {}
    cost_so_far = {}
    
    came_from[start] = None
    cost_so_far[start] = 0
    
    while frontier:
        current_cost, current = heapq.heappop(frontier)
        
        if current == goal:
            break
            
        for next_node, dist in get_neighbors(current, grid.shape):
            if grid[next_node] >= 1e6:
                continue
                
            new_cost = cost_so_far[current] + (grid[next_node] * dist)
            if next_node not in cost_so_far or new_cost < cost_so_far[next_node]:
                cost_so_far[next_node] = new_cost
                heapq.heappush(frontier, (new_cost, next_node))
                came_from[next_node] = current
                
    current = goal
    path = []
    if current not in came_from:
        return []
        
    while current != start:
        path.append(current)
        current = came_from.get(current)
        if current is None:
            return []
            
    path.append(start)
    path.reverse()
    return path
