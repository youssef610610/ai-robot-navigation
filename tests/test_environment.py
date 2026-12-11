import unittest

from core.environment import (
    validate_grid,
    validate_cost_map,
    is_valid_position,
    is_free_position,
    validate_start_goal,
    get_neighbors,
    add_obstacle,
    remove_obstacle,
    move_robot
)


class TestEnvironment(unittest.TestCase):

    def setUp(self):
        self.grid = [
            [0, 0, 0],
            [0, 1, 0],
            [0, 0, 0]
        ]

    # Grid validation

    def test_valid_grid(self):
        validate_grid(self.grid)

    def test_empty_grid(self):
        with self.assertRaises(ValueError):
            validate_grid([])

    def test_non_rectangular_grid(self):
        with self.assertRaises(ValueError):
            validate_grid([[0, 0], [0]])

    def test_invalid_grid_values(self):
        with self.assertRaises(ValueError):
            validate_grid([[0, 2], [0, 1]])

    def test_boolean_grid_values(self):
        with self.assertRaises(ValueError):
            validate_grid([[0, True], [0, 1]])

    # Cost map validation

    def test_valid_cost_map(self):
        cost_map = [
            [1.0, 2.0, 1.0],
            [1.0, 0.0, 3.0],
            [2.0, 1.0, 1.0]
        ]
        validate_cost_map(self.grid, cost_map)

    def test_empty_cost_map(self):
        with self.assertRaises(ValueError):
            validate_cost_map(self.grid, [])

    def test_cost_map_wrong_dimensions(self):
        cost_map = [[1, 2], [3, 4]]
        with self.assertRaises(ValueError):
            validate_cost_map(self.grid, cost_map)

    def test_negative_cost(self):
        cost_map = [
            [1, 2, 1],
            [1, -1, 3],
            [2, 1, 1]
        ]
        with self.assertRaises(ValueError):
            validate_cost_map(self.grid, cost_map)

    def test_invalid_cost(self):
        cost_map = [
            [1, 2, 1],
            [1, float("nan"), 3],
            [2, 1, 1]
        ]
        with self.assertRaises(ValueError):
            validate_cost_map(self.grid, cost_map)

    def test_infinite_cost(self):
        cost_map = [
            [1, 2, 1],
            [1, float("inf"), 3],
            [2, 1, 1]
        ]
        with self.assertRaises(ValueError):
            validate_cost_map(self.grid, cost_map)

    # Position validation

    def test_valid_position(self):
        self.assertTrue(is_valid_position((0, 0), self.grid))

    def test_invalid_position(self):
        self.assertFalse(is_valid_position((5, 5), self.grid))

    def test_free_position(self):
        self.assertTrue(is_free_position((0, 0), self.grid))

    def test_blocked_position(self):
        self.assertFalse(is_free_position((1, 1), self.grid))

    # Start and goal validation

    def test_valid_start_goal(self):
        validate_start_goal(self.grid, (0, 0), (2, 2))

    def test_blocked_start(self):
        with self.assertRaises(ValueError):
            validate_start_goal(self.grid, (1, 1), (2, 2))

    def test_blocked_goal(self):
        with self.assertRaises(ValueError):
            validate_start_goal(self.grid, (0, 0), (1, 1))

    # Neighbors

    def test_get_neighbors(self):
        neighbors = get_neighbors((0, 0), self.grid)
        self.assertEqual(
            set(neighbors),
            {(1, 0), (0, 1)}
        )

    def test_neighbors_avoid_obstacles(self):
        neighbors = get_neighbors((1, 0), self.grid)
        self.assertNotIn((1, 1), neighbors)

    # Obstacles management

    def test_add_obstacle(self):
        add_obstacle(self.grid, (0, 1))
        self.assertEqual(self.grid[0][1], 1)

    def test_remove_obstacle(self):
        remove_obstacle(self.grid, (1, 1))
        self.assertEqual(self.grid[1][1], 0)

    def test_obstacle_outside_grid(self):
        with self.assertRaises(ValueError):
            add_obstacle(self.grid, (5, 5))

    def test_remove_obstacle_outside_grid(self):
        with self.assertRaises(ValueError):
            remove_obstacle(self.grid, (5, 5))

    # Robot movement

    def test_move_robot(self):
        result = move_robot((0, 0), (0, 1), self.grid)
        self.assertEqual(result, (0, 1))

    def test_move_to_blocked_adjacent_cell(self):
        with self.assertRaises(ValueError):
            move_robot((1, 0), (1, 1), self.grid)

    def test_diagonal_move(self):
        with self.assertRaises(ValueError):
            move_robot(
                (0, 0),
                (1, 1),
                [[0, 0], [0, 0]]
            )

    def test_move_outside_grid(self):
        with self.assertRaises(ValueError):
            move_robot((0, 0), (5, 5), self.grid)

    def test_move_from_invalid_position(self):
        with self.assertRaises(ValueError):
            move_robot((5, 5), (2, 2), self.grid)

    # Dynamic obstacles

    def test_dynamic_obstacle_update(self):
        grid = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0]
        ]

        add_obstacle(grid, (1, 1))
        self.assertEqual(grid[1][1], 1)

        remove_obstacle(grid, (1, 1))
        self.assertEqual(grid[1][1], 0)

    def test_neighbors_after_dynamic_obstacle(self):
        grid = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0]
        ]

        add_obstacle(grid, (0, 1))

        neighbors = get_neighbors((0, 0), grid)

        self.assertNotIn((0, 1), neighbors)


if __name__ == "__main__":
    unittest.main()