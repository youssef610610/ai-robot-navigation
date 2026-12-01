
from dataclasses import dataclass

Position = tuple[int, int]


@dataclass
class SearchResult:
    found: bool
    path: list[Position]
    cost: float
    explored: list[Position]
    nodes_explored: int
    time_ms: float
