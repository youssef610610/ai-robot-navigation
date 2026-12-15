"""Computer Vision module using YOLO for obstacle detection and grid mapping."""

from core.vision.detector import DEFAULT_MODEL_NAME, detect_objects, draw_detections, load_model
from core.vision.grid_mapping import (
    DEFAULT_OBSTACLE_CLASSES,
    convert_detections_to_grid,
    filter_obstacles,
)
from core.vision.preprocessing import get_image_dimensions, load_image, validate_image_path
from core.vision.utils import build_vision_output

__all__ = [
    "DEFAULT_MODEL_NAME",
    "DEFAULT_OBSTACLE_CLASSES",
    "build_vision_output",
    "convert_detections_to_grid",
    "detect_objects",
    "draw_detections",
    "filter_obstacles",
    "get_image_dimensions",
    "load_image",
    "load_model",
    "validate_image_path",
]
