
import numpy as np
import pandas as pd
import joblib

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score


# File paths
BASE_DIR = Path(__file__).resolve().parent
DATASET_PATH = BASE_DIR / "synthetic_traversal_dataset.csv"
MODEL_PATH = BASE_DIR / "random_forest_model.pkl"


# Generate synthetic dataset
rng = np.random.default_rng(42)

n = 1000

# Distance to nearest obstacle
distance = rng.integers(1, 11, size=n)

# Four-direction movement:
# 2 neighbors for corners
# 3 neighbors for edges
# 4 neighbors for middle cells
neighbor_counts = rng.choice([2, 3, 4], size=n)

# Generate obstacle counts based on available neighbors
obstacle_counts = np.array([
    rng.integers(0, count + 1)
    for count in neighbor_counts
])

# Obstacle density
density = obstacle_counts / neighbor_counts

# Synthetic congestion level
congestion = rng.uniform(0, 1, size=n)

# Add small random noise
noise = rng.normal(0, 0.08, size=n)

# Calculate traversal cost
traversal_cost = (
    1
    + (5 / distance)
    + (2 * density)
    + (3 * congestion)
    + noise
)

traversal_cost = np.maximum(traversal_cost, 0.1)


# Create dataset
data = pd.DataFrame({
    "distance_to_obstacle": distance,
    "obstacle_density": density,
    "congestion_level": congestion,
    "traversal_cost": traversal_cost
})

data.to_csv(DATASET_PATH, index=False)

print("New synthetic dataset generated!")
print(data.head())
print("Dataset shape:", data.shape)


# Separate features and target
X = data[
    [
        "distance_to_obstacle",
        "obstacle_density",
        "congestion_level"
    ]
]

y = data["traversal_cost"]


# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

print("Training samples:", len(X_train))
print("Testing samples:", len(X_test))


# Create and train Random Forest
model = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)

model.fit(X_train, y_train)

print("Random Forest model trained successfully!")


# Evaluate model
y_pred = model.predict(X_test)

mae = mean_absolute_error(y_test, y_pred)
r2 = r2_score(y_test, y_pred)

print("Model Evaluation:")
print("MAE:", round(mae, 3))
print("R2 Score:", round(r2, 3))


# Save trained model
joblib.dump(model, MODEL_PATH)

print("New model saved successfully!")
