
import heapq
from itertools import count
from time import perf_counter

from core.types import SearchResult


def astar(grid, start, goal, cost_map=None) -> SearchResult:
    start_time = perf_counter()

    rows = len(grid)
    cols = len(grid[0]) if rows else 0
    explored = []

    def finish(found, path, total_cost):
        return SearchResult(
            found=found,
            path=path,
            cost=float(total_cost),
            explored=explored,
            nodes_explored=len(explored),
            time_ms=(perf_counter() - start_time) * 1000
        )

    if not rows or any(len(row) != cols for row in grid):
        return finish(False, [], 0)

    def valid(pos):
        r, c = pos
        return (
            0 <= r < rows
            and 0 <= c < cols
            and grid[r][c] == 0
        )

    if not valid(start) or not valid(goal):
        return finish(False, [], 0)

    if cost_map is not None:
        if (
            len(cost_map) != rows
            or any(len(row) != cols for row in cost_map)
            or any(
                cost_map[r][c] < 0
                for r in range(rows)
                for c in range(cols)
                if grid[r][c] == 0
            )
        ):
            return finish(False, [], 0)

    if start == goal:
        return finish(True, [start], 0)

    def cell_cost(pos):
        if cost_map is None:
            return 1.0
        r, c = pos
        return float(cost_map[r][c])

    def heuristic(pos):
        distance = abs(pos[0] - goal[0]) + abs(pos[1] - goal[1])

        # Minimum traversal cost keeps the heuristic admissible.
        min_cost = 1.0 if cost_map is None else min(
            cost_map[r][c]
            for r in range(rows)
            for c in range(cols)
            if grid[r][c] == 0
        )

        return distance * min_cost

    tie_breaker = count()

    g_score = {start: 0.0}
    parent = {}
    closed = set()

    priority_queue = [
        (heuristic(start), 0.0, next(tie_breaker), start)
    ]

    directions = [
        (-1, 0),
        (1, 0),
        (0, -1),
        (0, 1)
    ]

    while priority_queue:
        _, current_g, _, current = heapq.heappop(priority_queue)

        if current in closed:
            continue

        if current_g > g_score.get(current, float("inf")):
            continue

        closed.add(current)
        explored.append(current)

        if current == goal:
            path = [goal]

            while path[-1] != start:
                path.append(parent[path[-1]])

            path.reverse()
            return finish(True, path, current_g)

        row, col = current

        for dr, dc in directions:
            nr, nc = row + dr, col + dc
            neighbor = (nr, nc)

            if not valid(neighbor) or neighbor in closed:
                continue

            tentative_g = current_g + cell_cost(neighbor)

            if tentative_g < g_score.get(neighbor, float("inf")):
                g_score[neighbor] = tentative_g
                parent[neighbor] = current

                f_score = tentative_g + heuristic(neighbor)

                heapq.heappush(
                    priority_queue,
                    (
                        f_score,
                        tentative_g,
                        next(tie_breaker),
                        neighbor
                    )
                )

    return finish(False, [], 0)
