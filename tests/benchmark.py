
import statistics
from core.search.bfs import bfs
from core.search.dfs import dfs
from core.search.ucs import ucs
from core.search.greedy import greedy
from core.search.astar import astar


ALGORITHMS = {
    "BFS": bfs,
    "DFS": dfs,
    "UCS": ucs,
    "Greedy": greedy,
    "A*": astar,
}


def run_benchmark(grid, start, goal, cost_map=None, repetitions=10):
    results = {}

    for name, algorithm in ALGORITHMS.items():
        runs = []

        for _ in range(repetitions):
            result = algorithm(grid, start, goal, cost_map)

            if result.found:
                path_length = len(result.path) - 1
            else:
                path_length = 0

            runs.append({
                "time_ms": result.time_ms,
                "path_length": path_length,
                "nodes_explored": result.nodes_explored,
                "path_cost": result.cost,
                "found": result.found,
            })

        results[name] = {
            "found": all(run["found"] for run in runs),
            "avg_time_ms": statistics.mean(
                run["time_ms"] for run in runs
            ),
            "avg_path_length": statistics.mean(
                run["path_length"] for run in runs
            ),
            "avg_nodes_explored": statistics.mean(
                run["nodes_explored"] for run in runs
            ),
            "avg_path_cost": statistics.mean(
                run["path_cost"] for run in runs
            ),
        }

    return results


def print_benchmark(results):
    print("\n" + "=" * 100)
    print("ALGORITHM PERFORMANCE COMPARISON")
    print("=" * 100)

    header = (
        f"{'Algorithm':<12}"
        f"{'Time (ms)':<16}"
        f"{'Path Length':<16}"
        f"{'Explored Nodes':<18}"
        f"{'Path Cost':<14}"
        f"{'Found':<10}"
    )

    print(header)
    print("-" * 100)

    for name, data in results.items():
        print(
            f"{name:<12}"
            f"{data['avg_time_ms']:<16.4f}"
            f"{data['avg_path_length']:<16.2f}"
            f"{data['avg_nodes_explored']:<18.2f}"
            f"{data['avg_path_cost']:<14.2f}"
            f"{str(data['found']):<10}"
        )

    print("=" * 100)


if __name__ == "__main__":

    grid = [
        [0, 0, 0, 0, 0],
        [0, 1, 1, 1, 0],
        [0, 0, 0, 0, 0],
        [0, 1, 1, 0, 0],
        [0, 0, 0, 0, 0],
    ]

    cost_map = [
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [1, 5, 5, 5, 1],
        [1, 1, 1, 5, 1],
        [1, 1, 1, 1, 1],
    ]

    start = (0, 0)
    goal = (4, 4)

    results = run_benchmark(
        grid=grid,
        start=start,
        goal=goal,
        cost_map=cost_map,
        repetitions=10,
    )

    print_benchmark(results)
