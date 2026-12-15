"""Convert image-space YOLO detections into Environment-compatible grid coordinates."""

from typing import Any


# DRAFT obstacle classes from COCO labels — confirm final list with Tech Lead & team.
DEFAULT_OBSTACLE_CLASSES = {
    "person",
    "bicycle",
    "car",
    "motorcycle",
    "bus",
    "truck",
    "chair",
    "couch",
    "potted plant",
    "bed",
    "dining table",
    "suitcase",
    "backpack",
    "box",
}


def filter_obstacles(
    detections: list[dict[str, Any]],
    obstacle_classes: set[str] | None = None,
    min_confidence: float = 0.4,
) -> list[dict[str, Any]]:
    """Filter raw YOLO detections by obstacle class membership and confidence threshold."""
    if not 0.0 <= min_confidence <= 1.0:
        raise ValueError("min_confidence must be between 0.0 and 1.0.")

    allowed_classes = (
        {c.lower() for c in obstacle_classes}
        if obstacle_classes is not None
        else {c.lower() for c in DEFAULT_OBSTACLE_CLASSES}
    )

    filtered: list[dict[str, Any]] = []
    for det in detections:
        class_name = str(det.get("class_name", "")).lower()
        confidence = float(det.get("confidence", 0.0))
        if confidence >= min_confidence and class_name in allowed_classes:
            filtered.append(det)
    return filtered


def _pixel_to_cell(
    x: float,
    y: float,
    rows: int,
    cols: int,
    roi: tuple[float, float, float, float],
    clip_out_of_bounds: bool,
) -> tuple[int, int] | None:
    """Map an (x, y) pixel point within an ROI to a (row, column) grid cell."""
    roi_x_min, roi_y_min, roi_x_max, roi_y_max = roi
    roi_width = roi_x_max - roi_x_min
    roi_height = roi_y_max - roi_y_min

    norm_x = (x - roi_x_min) / roi_width
    norm_y = (y - roi_y_min) / roi_height

    if not clip_out_of_bounds and (norm_x < 0.0 or norm_x >= 1.0 or norm_y < 0.0 or norm_y >= 1.0):
        return None

    col = int(norm_x * cols)
    row = int(norm_y * rows)

    col = max(0, min(cols - 1, col))
    row = max(0, min(rows - 1, row))
    return (row, col)


def convert_detections_to_grid(
    detections: list[dict[str, Any]],
    grid_shape: tuple[int, int],
    image_size: tuple[int, int],
    mapping_config: dict[str, Any] | None = None,
) -> list[tuple[int, int]]:
    """Map bounding boxes from pixel coordinates to unique sorted (row, column) positions.

    Args:
        detections: List of detection dicts containing x_min, y_min, x_max, y_max.
        grid_shape: (rows, cols) of the target navigation grid.
        image_size: (image_width, image_height) in pixels.
        mapping_config: Optional dict with keys:
            - mode: 'center' (default) or 'coverage' (all cells touched by the bbox).
            - roi: (x_min, y_min, x_max, y_max) sub-region of the image representing the grid.
            - clip_out_of_bounds: Whether boxes outside ROI clamp to edge cells (default True).
    """
    rows, cols = grid_shape
    img_width, img_height = image_size
    if rows <= 0 or cols <= 0:
        raise ValueError(f"grid_shape must contain positive integers, got {grid_shape}")
    if img_width <= 0 or img_height <= 0:
        raise ValueError(f"image_size must contain positive dimensions, got {image_size}")

    config = mapping_config or {}
    mode = config.get("mode", "center")
    if mode not in {"center", "coverage"}:
        raise ValueError(f"Unsupported mapping mode '{mode}'. Expected 'center' or 'coverage'.")

    roi = config.get("roi", (0.0, 0.0, float(img_width), float(img_height)))
    roi_x_min, roi_y_min, roi_x_max, roi_y_max = roi
    if roi_x_max <= roi_x_min or roi_y_max <= roi_y_min:
        raise ValueError(f"Invalid ROI bounds: {roi}")

    clip_out_of_bounds = bool(config.get("clip_out_of_bounds", True))
    occupied_cells: set[tuple[int, int]] = set()

    for det in detections:
        x_min = float(det["x_min"])
        y_min = float(det["y_min"])
        x_max = float(det["x_max"])
        y_max = float(det["y_max"])

        if x_max < x_min or y_max < y_min:
            raise ValueError(f"Invalid bounding box coordinates in detection: {det}")

        if mode == "center":
            cx = (x_min + x_max) / 2.0
            cy = (y_min + y_max) / 2.0
            cell = _pixel_to_cell(cx, cy, rows, cols, roi, clip_out_of_bounds)
            if cell is not None:
                occupied_cells.add(cell)
        else:
            # Skip boxes completely outside the ROI when clipping is disabled.
            if not clip_out_of_bounds and (
                x_max < roi_x_min or x_min >= roi_x_max or y_max < roi_y_min or y_min >= roi_y_max
            ):
                continue

            # Nudge max edges slightly inward so exact boundary pixels stay inside their cell.
            eps = 1e-6
            top_left = _pixel_to_cell(x_min, y_min, rows, cols, roi, clip_out_of_bounds=True)
            bottom_right = _pixel_to_cell(
                max(x_min, x_max - eps),
                max(y_min, y_max - eps),
                rows,
                cols,
                roi,
                clip_out_of_bounds=True,
            )
            if top_left is not None and bottom_right is not None:
                r_start, c_start = top_left
                r_end, c_end = bottom_right
                for r in range(r_start, r_end + 1):
                    for c in range(c_start, c_end + 1):
                        occupied_cells.add((r, c))

    return sorted(occupied_cells)
