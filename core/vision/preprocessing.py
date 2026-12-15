"""Image validation and preprocessing helpers for the Computer Vision module."""

from pathlib import Path

import cv2
import numpy as np


SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def validate_image_path(image_path: str | Path) -> Path:
    """Validate that an image path exists, is a file, and has a supported extension."""
    path = Path(image_path)
    if not path.exists():
        raise FileNotFoundError(f"Image file not found: {path}")
    if not path.is_file():
        raise ValueError(f"Path is not a file: {path}")
    if path.suffix.lower() not in SUPPORTED_EXTENSIONS:
        raise ValueError(
            f"Unsupported image extension '{path.suffix}'. "
            f"Supported: {sorted(SUPPORTED_EXTENSIONS)}"
        )
    return path


def load_image(image_path: str | Path) -> np.ndarray:
    """Load an image from disk in OpenCV BGR format."""
    path = validate_image_path(image_path)
    image = cv2.imread(str(path))
    if image is None:
        raise ValueError(f"Failed to decode image file: {path}")
    return image


def get_image_dimensions(image: np.ndarray) -> tuple[int, int]:
    """Return (width, height) in pixels for an image array."""
    if image is None or image.ndim < 2:
        raise ValueError("Invalid image array; expected at least 2 dimensions.")
    height, width = image.shape[:2]
    return int(width), int(height)
