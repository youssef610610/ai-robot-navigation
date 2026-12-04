Environment Module

Overview

The Environment module manages the robot’s grid-based environment and provides utilities for validating the grid, managing obstacles, checking positions, and controlling robot movement.

Grid Representation

* 0: Free cell.
* 1: Obstacle.
* Positions are represented as (row, column).

Functions

validate_grid(grid)

Validates that the grid is non-empty, rectangular, and contains only valid cell values (0 or 1).

validate_cost_map(grid, cost_map)

Validates that the cost map has the same dimensions as the grid and contains finite, non-negative numeric costs.

is_valid_position(position, grid)

Checks whether a position is inside the grid boundaries.

is_free_position(position, grid)

Checks whether a position is inside the grid and not blocked by an obstacle.

validate_start_goal(grid, start, goal)

Validates the grid and ensures that both the start and goal positions are valid and free.

get_neighbors(position, grid)

Returns all valid neighboring free cells using four-directional movement: up, down, left, and right.

add_obstacle(grid, position)

Adds an obstacle to a valid grid position.

remove_obstacle(grid, position)

Removes an obstacle from a valid grid position.

move_robot(current_position, new_position, grid)

Validates and performs a one-cell movement in one of the four allowed directions.

Dynamic Obstacles

The module supports updating the environment by adding or removing obstacles. The updated grid can then be used by the navigation system.

Testing

Run Environment tests:

py -m unittest tests.test_environment -v

Run all project tests:

py -m unittest discover -s tests -v