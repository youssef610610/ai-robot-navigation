
from core.search.bfs import bfs
from core.search.dfs import dfs
from core.search.ucs import ucs
from core.search.greedy import greedy
from core.search.astar import astar


ALGORITHMS = {
    "bfs": bfs,
    "dfs": dfs,
    "ucs": ucs,
    "greedy": greedy,
    "astar": astar,
}


def get_algorithm(name):
    algorithm = ALGORITHMS.get(name.lower())

    if algorithm is None:
        raise ValueError(f"Unknown search algorithm: {name}")

    return algorithm
