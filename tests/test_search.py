
import unittest
import math

from core.search.bfs import bfs
from core.search.dfs import dfs
from core.search.ucs import ucs
from core.search.greedy import greedy
from core.search.astar import astar
from core.search.registry import get_algorithm
from core.ml.cost_map import generate_cost_map


class TestBFS(unittest.TestCase):

    def test_shortest_path(self):
        grid = [
            [0, 0, 0],
            [1, 1, 0],
            [0, 0, 0]
        ]

        result = bfs(grid, (0, 0), (2, 2))

        self.assertTrue(result.found)
        self.assertEqual(result.cost, 4.0)
        self.assertEqual(result.path[0], (0, 0))
        self.assertEqual(result.path[-1], (2, 2))

    def test_no_path(self):
        grid = [
            [0, 1, 0],
            [1, 1, 0],
            [0, 0, 0]
        ]

        result = bfs(grid, (0, 0), (2, 2))

        self.assertFalse(result.found)
        self.assertEqual(result.path, [])

    def test_start_equals_goal(self):
        grid = [
            [0, 0],
            [0, 0]
        ]

        result = bfs(grid, (0, 0), (0, 0))

        self.assertTrue(result.found)
        self.assertEqual(result.path, [(0, 0)])
        self.assertEqual(result.cost, 0.0)

    def test_blocked_goal(self):
        grid = [
            [0, 0],
            [0, 1]
        ]

        result = bfs(grid, (0, 0), (1, 1))

        self.assertFalse(result.found)

    def test_blocked_start(self):
        grid = [
            [1, 0],
            [0, 0]
        ]

        result = bfs(grid, (0, 0), (1, 1))

        self.assertFalse(result.found)

    def test_explored_nodes(self):
        grid = [
            [0, 0],
            [0, 0]
        ]

        result = bfs(grid, (0, 0), (1, 1))

        self.assertGreater(result.nodes_explored, 0)
        self.assertEqual(result.nodes_explored, len(result.explored))


class TestDFS(unittest.TestCase):

    def test_path_found(self):
        grid = [
            [0, 0, 0],
            [1, 1, 0],
            [0, 0, 0]
        ]

        result = dfs(grid, (0, 0), (2, 2))

        self.assertTrue(result.found)
        self.assertEqual(result.path[0], (0, 0))
        self.assertEqual(result.path[-1], (2, 2))

    def test_no_path(self):
        grid = [
            [0, 1, 0],
            [1, 1, 0],
            [0, 0, 0]
        ]

        result = dfs(grid, (0, 0), (2, 2))

        self.assertFalse(result.found)


class TestUCS(unittest.TestCase):

    def test_path_found(self):
        grid = [
            [0, 0, 0],
            [1, 1, 0],
            [0, 0, 0]
        ]

        result = ucs(grid, (0, 0), (2, 2))

        self.assertTrue(result.found)
        self.assertEqual(result.cost, 4.0)

    def test_weighted_path(self):
        grid = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0]
        ]

        cost_map = [
            [1, 10, 1],
            [1, 1, 1],
            [1, 1, 1]
        ]

        result = ucs(grid, (0, 0), (0, 2), cost_map)

        self.assertTrue(result.found)
        self.assertEqual(result.cost, 4.0)


class TestGreedy(unittest.TestCase):

    def test_path_found(self):
        grid = [
            [0, 0, 0],
            [1, 1, 0],
            [0, 0, 0]
        ]

        result = greedy(grid, (0, 0), (2, 2))

        self.assertTrue(result.found)
        self.assertEqual(result.path[0], (0, 0))
        self.assertEqual(result.path[-1], (2, 2))

    def test_no_path(self):
        grid = [
            [0, 1, 0],
            [1, 1, 0],
            [0, 0, 0]
        ]

        result = greedy(grid, (0, 0), (2, 2))

        self.assertFalse(result.found)


class TestAStar(unittest.TestCase):

    def test_path_found(self):
        grid = [
            [0, 0, 0],
            [1, 1, 0],
            [0, 0, 0]
        ]

        result = astar(grid, (0, 0), (2, 2))

        self.assertTrue(result.found)
        self.assertEqual(result.cost, 4.0)
        self.assertEqual(result.path[0], (0, 0))
        self.assertEqual(result.path[-1], (2, 2))

    def test_weighted_path(self):
        grid = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0]
        ]

        cost_map = [
            [1, 10, 1],
            [1, 1, 1],
            [1, 1, 1]
        ]

        result = astar(grid, (0, 0), (0, 2), cost_map)

        self.assertTrue(result.found)
        self.assertEqual(result.cost, 4.0)


class TestWeightedPathCost(unittest.TestCase):

    def setUp(self):
        self.grid = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0]
        ]

        self.cost_map = [
            [1, 10, 1],
            [1, 1, 1],
            [1, 1, 1]
        ]

        self.start = (0, 0)
        self.goal = (0, 2)

    def test_bfs_reports_actual_cost(self):
        result = bfs(
            self.grid, self.start, self.goal, self.cost_map
        )

        self.assertTrue(result.found)
        self.assertEqual(result.cost, 11.0)

    def test_dfs_reports_actual_cost(self):
        result = dfs(
            self.grid, self.start, self.goal, self.cost_map
        )

        self.assertTrue(result.found)
        expected_cost = sum(
            self.cost_map[r][c] for r, c in result.path[1:]
        )
        self.assertEqual(result.cost, expected_cost)

    def test_greedy_reports_actual_cost(self):
        result = greedy(
            self.grid, self.start, self.goal, self.cost_map
        )

        self.assertTrue(result.found)
        expected_cost = sum(
            self.cost_map[r][c] for r, c in result.path[1:]
        )
        self.assertEqual(result.cost, expected_cost)


class TestMLIntegration(unittest.TestCase):

    def setUp(self):
        self.grid = [
            [0, 0, 0],
            [0, 1, 0],
            [0, 0, 0]
        ]

    def test_generate_cost_map_dimensions(self):
        cost_map = generate_cost_map(self.grid)

        self.assertEqual(len(cost_map), len(self.grid))

        for row in cost_map:
            self.assertEqual(len(row), len(self.grid[0]))

    def test_obstacle_cost_is_zero(self):
        cost_map = generate_cost_map(self.grid)

        self.assertEqual(cost_map[1][1], 0.0)

    def test_free_cells_have_valid_costs(self):
        cost_map = generate_cost_map(self.grid)

        for r in range(len(self.grid)):
            for c in range(len(self.grid[0])):
                if self.grid[r][c] == 0:
                    self.assertTrue(math.isfinite(cost_map[r][c]))
                    self.assertGreaterEqual(cost_map[r][c], 0.0)

    def test_generate_cost_map_without_obstacles(self):
        grid = [
            [0, 0],
            [0, 0]
        ]

        cost_map = generate_cost_map(grid)

        self.assertEqual(len(cost_map), 2)
        self.assertEqual(len(cost_map[0]), 2)

        for row in cost_map:
            for cost in row:
                self.assertTrue(math.isfinite(cost))
                self.assertGreaterEqual(cost, 0.0)

    def test_ml_cost_map_with_ucs(self):
        cost_map = generate_cost_map(self.grid)

        result = ucs(
            self.grid,
            (0, 0),
            (2, 2),
            cost_map
        )

        self.assertTrue(result.found)
        self.assertEqual(result.path[0], (0, 0))
        self.assertEqual(result.path[-1], (2, 2))

    def test_ml_cost_map_with_astar(self):
        cost_map = generate_cost_map(self.grid)

        result = astar(
            self.grid,
            (0, 0),
            (2, 2),
            cost_map
        )

        self.assertTrue(result.found)
        self.assertEqual(result.path[0], (0, 0))
        self.assertEqual(result.path[-1], (2, 2))
    def test_ucs_and_astar_find_same_optimal_cost(self):
        cost_map = generate_cost_map(self.grid)

        ucs_result = ucs(
            self.grid, (0, 0), (2, 2), cost_map
        )

        astar_result = astar(
            self.grid, (0, 0), (2, 2), cost_map
        )

        self.assertTrue(ucs_result.found)
        self.assertTrue(astar_result.found)

        self.assertAlmostEqual(
            ucs_result.cost,
            astar_result.cost
        )

    def test_empty_grid_raises_error(self):
        with self.assertRaises(ValueError):
            generate_cost_map([])

    def test_ragged_grid_raises_error(self):
        grid = [
            [0, 0, 0],
            [0, 1],
            [0, 0, 0]
        ]

        with self.assertRaises(ValueError):
            generate_cost_map(grid)

    def test_invalid_grid_value_raises_error(self):
        grid = [
            [0, 0],
            [0, 2]
        ]

        with self.assertRaises(ValueError):
            generate_cost_map(grid)

    def test_boolean_grid_value_raises_error(self):
        grid = [
            [0, 0],
            [0, True]
        ]

        with self.assertRaises(ValueError):
            generate_cost_map(grid)

class TestAlgorithmRegistry(unittest.TestCase):

    def test_all_algorithms_registered(self):
        names = ["bfs", "dfs", "ucs", "greedy", "astar"]

        for name in names:
            self.assertTrue(callable(get_algorithm(name)))

    def test_unknown_algorithm(self):
        with self.assertRaises(ValueError):
            get_algorithm("unknown")


if __name__ == "__main__":
    unittest.main()
