
import joblib
import numpy as np
import pandas as pd
from pathlib import Path

MODEL_PATH = Path(__file__).with_name("random_forest_model.pkl")
model = joblib.load(MODEL_PATH)


def calculate_distance_to_obstacle(grid, row, col):
    rows = len(grid)
    cols = len(grid[0])
    min_distance = 10

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                distance = abs(row - r) + abs(col - c)
                min_distance = min(min_distance, distance)

    return min(min_distance, 10)


def calculate_obstacle_density(grid, row, col):
    rows = len(grid)
    cols = len(grid[0])
    obstacle_count = 0
    neighbor_count = 0

    for dr in [-1, 0, 1]:
        for dc in [-1, 0, 1]:
            if dr == 0 and dc == 0:
                continue

            neighbor_row = row + dr
            neighbor_col = col + dc

            if 0 <= neighbor_row < rows and 0 <= neighbor_col < cols:
                neighbor_count += 1

                if grid[neighbor_row][neighbor_col] == 1:
                    obstacle_count += 1

    if neighbor_count == 0:
        return 0.0

    return obstacle_count / neighbor_count


def generate_cost_map(grid):
    if not isinstance(grid, list) or not grid:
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

    rows = len(grid)
    cost_map = []

    rng = np.random.default_rng(42)
    congestion_map = rng.uniform(0, 1, size=(rows, cols))

    for r in range(rows):
        cost_row = []

        for c in range(cols):
            if grid[r][c] == 1:
                cost_row.append(0.0)
                continue

            distance = calculate_distance_to_obstacle(grid, r, c)
            density = calculate_obstacle_density(grid, r, c)
            congestion = congestion_map[r][c]

            features = pd.DataFrame(
                [[distance, density, congestion]],
                columns=[
                    "distance_to_obstacle",
                    "obstacle_density",
                    "congestion_level"
                ]
            )

            predicted_cost = float(model.predict(features)[0])
            cost_row.append(max(0.0, predicted_cost))

        cost_map.append(cost_row)

    return cost_map


if __name__ == "__main__":
    test_grid = [
        [0, 0, 0],
        [0, 1, 0],
        [0, 0, 0]
    ]

    result = generate_cost_map(test_grid)

    print("Random Forest model loaded successfully!")
    print("Generated Cost Map:")

    for row in result:
        print([round(cost, 3) for cost in row])
