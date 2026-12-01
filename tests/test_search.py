
import unittest

from core.search.bfs import bfs
from core.search.dfs import dfs
from core.search.ucs import ucs
from core.search.greedy import greedy
from core.search.astar import astar
from core.search.registry import get_algorithm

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
        self.assertEqual(
            result.cost,
            sum(self.cost_map[r][c] for r, c in result.path[1:])
        )

    def test_greedy_reports_actual_cost(self):
        result = greedy(
            self.grid, self.start, self.goal, self.cost_map
        )

        self.assertTrue(result.found)
        self.assertEqual(
            result.cost,
            sum(self.cost_map[r][c] for r, c in result.path[1:])
        )      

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
