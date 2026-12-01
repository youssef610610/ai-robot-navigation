
# Search Algorithms Module

## Overview

This module implements five search algorithms
for autonomous robot navigation.

## Implemented Algorithms

| Algorithm | Strategy |
|---|---|
| BFS | Breadth-First Search |
| DFS | Depth-First Search |
| UCS | Uniform-Cost Search |
| Greedy | Greedy Best-First Search |
| A* | A-Star Search |

## Input Interface

Each algorithm receives:

- grid: 2D matrix (0 = free, 1 = obstacle)
- start: (row, col)
- goal: (row, col)
- cost_map: optional traversal cost matrix

## Output Interface

Each algorithm returns SearchResult:

- found
- path
- cost
- explored
- nodes_explored
- time_ms

## Evaluation Metrics

1. Execution Time
2. Path Length
3. Explored Nodes
4. Path Cost

## Cost Convention

The starting cell is excluded.
The cost of each entered cell is added to the total path cost.

When cost_map is not provided, each movement costs 1.

## Algorithm Behavior

- BFS finds a minimum-step path.
- DFS explores paths using depth-first traversal.
- UCS finds a minimum-cost path for nonnegative costs.
- Greedy prioritizes the Manhattan heuristic.
- A* combines path cost and heuristic estimation.

## Testing

Run:

python -m unittest discover -s tests -v

## Benchmarking

Run:

python -m tests.benchmark
