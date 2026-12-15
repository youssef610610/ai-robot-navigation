from core.environment import (
    Grid,
    add_obstacle,
    get_neighbors,
    is_free_position,
    is_valid_position,
    move_robot,
    remove_obstacle,
    validate_cost_map,
    validate_grid,
    validate_start_goal,
)
from core.search import (
    ALGORITHMS,
    astar,
    bfs,
    calculate_path_cost,
    dfs,
    get_algorithm,
    greedy,
    ucs,
)
from core.types import Position, SearchResult

__all__ = [
    "ALGORITHMS",
    "Grid",
    "Position",
    "SearchResult",
    "add_obstacle",
    "astar",
    "bfs",
    "calculate_path_cost",
    "dfs",
    "generate_cost_map",
    "get_algorithm",
    "get_neighbors",
    "greedy",
    "is_free_position",
    "is_valid_position",
    "move_robot",
    "remove_obstacle",
    "ucs",
    "validate_cost_map",
    "validate_grid",
    "validate_start_goal",
]


def __getattr__(name: str):
    if name == "generate_cost_map":
        from core.ml.cost_map import generate_cost_map

        return generate_cost_map
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
