import math
from numbers import Real

from core.types import Position

Grid = list[list[int]]


def validate_grid(grid: Grid) -> None:
    if not grid:
        raise ValueError("Grid cannot be empty")

    if not all(isinstance(row, list) and row for row in grid):
        raise ValueError("Grid rows cannot be empty")

    cols = len(grid[0])

    if any(len(row) != cols for row in grid):
        raise ValueError("Grid must be rectangular")

    if any(
        type(cell) is not int or cell not in (0, 1)
        for row in grid
        for cell in row
    ):
        raise ValueError("Grid cells must be 0 or 1")


def validate_cost_map(grid: Grid, cost_map: list[list[Real]]) -> None:
    validate_grid(grid)

    if not isinstance(cost_map, list) or not cost_map:
        raise ValueError("Cost map cannot be empty")

    if len(cost_map) != len(grid):
        raise ValueError("Cost map must have the same dimensions as grid")

    if any(not isinstance(row, list) for row in cost_map):
        raise ValueError("Cost map rows must be lists")

    if any(
        len(row) != len(grid[index])
        for index, row in enumerate(cost_map)
    ):
        raise ValueError("Cost map must have the same dimensions as grid")

    for row in cost_map:
        for cost in row:
            if (
                isinstance(cost, bool)
                or not isinstance(cost, Real)
                or not math.isfinite(cost)
                or cost < 0
            ):
                raise ValueError("Costs must be finite non-negative numbers")


def is_valid_position(position: Position, grid: Grid) -> bool:
    if not isinstance(position, tuple) or len(position) != 2:
        return False

    row, col = position

    if type(row) is not int or type(col) is not int:
        return False

    return (
        0 <= row < len(grid)
        and 0 <= col < len(grid[0])
    )


def is_free_position(position: Position, grid: Grid) -> bool:
    if not is_valid_position(position, grid):
        return False

    row, col = position
    return grid[row][col] == 0


def validate_start_goal(
    grid: Grid,
    start: Position,
    goal: Position
) -> None:
    validate_grid(grid)

    if not is_free_position(start, grid):
        raise ValueError("Start position is invalid or blocked")

    if not is_free_position(goal, grid):
        raise ValueError("Goal position is invalid or blocked")


def get_neighbors(position: Position, grid: Grid) -> list[Position]:
    if not is_free_position(position, grid):
        raise ValueError("Current position is invalid or blocked")

    row, col = position

    directions = [
        (-1, 0),
        (1, 0),
        (0, -1),
        (0, 1)
    ]

    neighbors = []

    for row_change, col_change in directions:
        new_position = (
            row + row_change,
            col + col_change
        )

        if is_free_position(new_position, grid):
            neighbors.append(new_position)

    return neighbors


def add_obstacle(grid: Grid, position: Position) -> None:
    if not is_valid_position(position, grid):
        raise ValueError("Obstacle position is outside the grid")

    row, col = position
    grid[row][col] = 1


def remove_obstacle(grid: Grid, position: Position) -> None:
    if not is_valid_position(position, grid):
        raise ValueError("Position is outside the grid")

    row, col = position
    grid[row][col] = 0


def move_robot(
    current_position: Position,
    new_position: Position,
    grid: Grid
) -> Position:

    validate_grid(grid)

    if not is_free_position(current_position, grid):
        raise ValueError("Current position is invalid or blocked")

    if not is_free_position(new_position, grid):
        raise ValueError("Cannot move to an invalid or blocked position")

    row_difference = abs(current_position[0] - new_position[0])
    col_difference = abs(current_position[1] - new_position[1])

    if row_difference + col_difference != 1:
        raise ValueError("Robot can only move one cell in four directions")

    return new_position