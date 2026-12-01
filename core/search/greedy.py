
import heapq
from itertools import count
from time import perf_counter
from core.search.utils import calculate_path_cost
from core.types import SearchResult


def greedy(grid, start, goal, cost_map=None) -> SearchResult:
    start_time = perf_counter()

    rows = len(grid)
    cols = len(grid[0]) if rows else 0
    explored = []

    def finish(found, path):
        return SearchResult(
            found=found,
            path=path,
            cost=calculate_path_cost(path, cost_map) if found else 0.0,
            explored=explored,
            nodes_explored=len(explored),
            time_ms=(perf_counter() - start_time) * 1000
        )

    if not rows or any(len(row) != cols for row in grid):
        return finish(False, [])

    def valid(pos):
        r, c = pos
        return (
            0 <= r < rows
            and 0 <= c < cols
            and grid[r][c] == 0
        )

    if not valid(start) or not valid(goal):
        return finish(False, [])

    if start == goal:
        return finish(True, [start])

    def heuristic(pos):
        return abs(pos[0] - goal[0]) + abs(pos[1] - goal[1])

    tie_breaker = count()
    priority_queue = [(heuristic(start), next(tie_breaker), start)]

    visited = {start}
    parent = {}

    directions = [
        (-1, 0),
        (1, 0),
        (0, -1),
        (0, 1)
    ]

    while priority_queue:
        _, _, current = heapq.heappop(priority_queue)
        explored.append(current)

        if current == goal:
            path = [goal]

            while path[-1] != start:
                path.append(parent[path[-1]])

            path.reverse()
            return finish(True, path)

        row, col = current

        for dr, dc in directions:
            nr, nc = row + dr, col + dc
            neighbor = (nr, nc)

            if valid(neighbor) and neighbor not in visited:
                visited.add(neighbor)
                parent[neighbor] = current

                heapq.heappush(
                    priority_queue,
                    (heuristic(neighbor), next(tie_breaker), neighbor)
                )

    return finish(False, [])
