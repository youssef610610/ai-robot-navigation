import unittest

from core.environment import (
    validate_grid,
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

    def test_valid_position(self):
        self.assertTrue(is_valid_position((0, 0), self.grid))

    def test_invalid_position(self):
        self.assertFalse(is_valid_position((5, 5), self.grid))

    def test_free_position(self):
        self.assertTrue(is_free_position((0, 0), self.grid))

    def test_blocked_position(self):
        self.assertFalse(is_free_position((1, 1), self.grid))

    def test_valid_start_goal(self):
        validate_start_goal(self.grid, (0, 0), (2, 2))

    def test_blocked_start(self):
        with self.assertRaises(ValueError):
            validate_start_goal(self.grid, (1, 1), (2, 2))

    def test_blocked_goal(self):
        with self.assertRaises(ValueError):
            validate_start_goal(self.grid, (0, 0), (1, 1))

    def test_get_neighbors(self):
        neighbors = get_neighbors((0, 0), self.grid)

        self.assertEqual(
            set(neighbors),
            {(1, 0), (0, 1)}
        )

    def test_add_obstacle(self):
        add_obstacle(self.grid, (0, 1))
        self.assertEqual(self.grid[0][1], 1)

    def test_remove_obstacle(self):
        remove_obstacle(self.grid, (1, 1))
        self.assertEqual(self.grid[1][1], 0)

    def test_move_robot(self):
        result = move_robot((0, 0), (0, 1), self.grid)
        self.assertEqual(result, (0, 1))

    def test_move_to_obstacle(self):
        with self.assertRaises(ValueError):
            move_robot((0, 0), (1, 1), self.grid)

    def test_diagonal_move(self):
        with self.assertRaises(ValueError):
            move_robot(
                (0, 0),
                (1, 1),
                [[0, 0], [0, 0]]
            )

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

    def test_obstacle_outside_grid(self):
        with self.assertRaises(ValueError):
            add_obstacle(self.grid, (5, 5))


if __name__ == "__main__":
    unittest.main()