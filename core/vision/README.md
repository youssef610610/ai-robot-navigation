# Computer Vision Module (`core/vision/`)

This module handles object detection using a pretrained YOLO model and converts detected obstacles into `(row, column)` grid coordinates compatible with the Environment module.

## Files

- `preprocessing.py`: Validates image paths, reads images via OpenCV, and extracts `(width, height)`.
- `detector.py`: Loads the pretrained YOLO model (`yolo11n.pt` by default), runs `detect_objects(...)`, and draws bounding boxes with `draw_detections(...)`.
- `grid_mapping.py`: Filters relevant obstacle classes (`filter_obstacles(...)`) and converts pixel bounding boxes into `(row, column)` coordinates (`convert_detections_to_grid(...)`).
- `utils.py`: Formats unified output (`build_vision_output(...)`) for Environment & Backend integration.

## Open Team Decisions (Confirm with Tech Lead & Reem)

1. **Final Obstacle Classes**: `DEFAULT_OBSTACLE_CLASSES` in `grid_mapping.py` is a starter draft. Confirm which COCO classes count as obstacles.
2. **Image-to-Grid Mapping Mode**: Confirm whether a bounding box maps by its center (`mode="center"`) or all covered cells (`mode="coverage"`), and whether the image covers the full grid or a sub-region (`roi`).
3. **Environment Integration**: Verify `grid_shape` and coordinate conventions against Reem's `Environment` module once the team repository is cloned.
