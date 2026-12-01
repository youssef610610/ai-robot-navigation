
def calculate_path_cost(path, cost_map=None):
    """
    Calculate the actual cost of a path.

    The starting cell is excluded.
    Each next cell contributes its traversal cost.
    """

    if not path:
        return 0.0

    if cost_map is None:
        return float(len(path) - 1)

    total_cost = 0.0

    for row, col in path[1:]:
        total_cost += float(cost_map[row][col])

    return total_cost
