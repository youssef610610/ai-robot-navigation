"""Formatting and integration helpers for Environment and Backend modules."""

from typing import Any


def build_vision_output(
    detections: list[dict[str, Any]],
    detected_obstacles: list[tuple[int, int]],
) -> dict[str, Any]:
    """Build a unified payload for Environment (obstacle coordinates) and Backend (UI metadata)."""
    return {
        "detected_obstacles": detected_obstacles,
        "detections": detections,
    }
