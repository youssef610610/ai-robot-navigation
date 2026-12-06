
import joblib
import numpy as np
import pandas as pd

from pathlib import Path


# Model file path
MODEL_PATH = Path(__file__).with_name("random_forest_model.pkl")


def validate_grid(grid):
    """Validate grid structure and cell values."""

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


def load_model():
    """Load the trained Random Forest model safely."""

    if not MODEL_PATH.is_file():
        raise FileNotFoundError(
            f"Trained model file was not found: {MODEL_PATH}"
        )

    try:
        loaded_model = joblib.load(MODEL_PATH)

    except Exception as exc:
        raise RuntimeError(
            f"Failed to load the Random Forest model: {exc}"
        ) from exc

    if not callable(getattr(loaded_model, "predict", None)):
        raise RuntimeError(
            "Loaded model does not have a valid predict method."
        )

    return loaded_model


# Load trained model
model = load_model()


def calculate_distance_to_obstacle(grid, row, col):
    """Calculate Manhattan distance to the nearest obstacle."""

    rows = len(grid)
    cols = len(grid[0])

    min_distance = 10

    for r in range(rows):
        for c in range(cols):

            if grid[r][c] == 1:

                distance = abs(row - r) + abs(col - c)

                min_distance = min(
                    min_distance,
                    distance
                )

    return min(min_distance, 10)


def calculate_obstacle_density(grid, row, col):
    """Calculate obstacle density using four directions."""

    rows = len(grid)
    cols = len(grid[0])

    directions = [
        (-1, 0),  # Up
        (1, 0),   # Down
        (0, -1),  # Left
        (0, 1)    # Right
    ]

    obstacle_count = 0
    neighbor_count = 0

    for dr, dc in directions:

        neighbor_row = row + dr
        neighbor_col = col + dc

        if (
            0 <= neighbor_row < rows
            and 0 <= neighbor_col < cols
        ):

            neighbor_count += 1

            if grid[neighbor_row][neighbor_col] == 1:
                obstacle_count += 1

    if neighbor_count == 0:
        return 0.0

    return obstacle_count / neighbor_count


def generate_cost_map(grid):
    """Generate a traversal Cost Map using Random Forest."""

    # Validate input grid
    validate_grid(grid)

    rows = len(grid)
    cols = len(grid[0])

    cost_map = []

    # Synthetic congestion values (temporary)
    rng = np.random.default_rng(42)

    congestion_map = rng.uniform(
        0,
        1,
        size=(rows, cols)
    )

    for r in range(rows):

        cost_row = []

        for c in range(cols):

            # Obstacles cannot be traversed
            if grid[r][c] == 1:
                cost_row.append(0.0)
                continue

            # Calculate input features
            distance = calculate_distance_to_obstacle(
                grid,
                r,
                c
            )

            density = calculate_obstacle_density(
                grid,
                r,
                c
            )

            congestion = congestion_map[r][c]

            # Prepare features in the same order as training
            features = pd.DataFrame(
                [[distance, density, congestion]],
                columns=[
                    "distance_to_obstacle",
                    "obstacle_density",
                    "congestion_level"
                ]
            )

            # Predict traversal cost
            predictions = np.asarray(
                model.predict(features),
                dtype=float
            ).reshape(-1)

            if predictions.size != 1:
                raise RuntimeError(
                    "Model must return exactly one prediction per cell."
                )

            predicted_cost = float(predictions[0])

            if not np.isfinite(predicted_cost):
                raise ValueError(
                    f"Model returned an invalid cost at cell ({r}, {c})."
                )

            # Ensure non-negative traversal cost
            predicted_cost = max(0.0, predicted_cost)

            cost_row.append(predicted_cost)

        cost_map.append(cost_row)

    # Validate generated Cost Map
    if len(cost_map) != rows:
        raise RuntimeError("Cost Map has an invalid number of rows.")

    if any(len(row) != cols for row in cost_map):
        raise RuntimeError("Cost Map has invalid dimensions.")

    for r in range(rows):
        for c in range(cols):

            cost = cost_map[r][c]

            if not np.isfinite(cost) or cost < 0:
                raise ValueError(
                    f"Invalid cost at cell ({r}, {c})."
                )

            if grid[r][c] == 1 and cost != 0.0:
                raise ValueError(
                    f"Obstacle cell ({r}, {c}) must have zero cost."
                )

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
