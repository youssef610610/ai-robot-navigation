"""YOLO object detection and visualization helpers."""

from pathlib import Path
from typing import Any

import cv2
import numpy as np

from core.vision.preprocessing import get_image_dimensions, load_image


DEFAULT_MODEL_NAME = "yolo11n.pt"


def load_model(model_path: str = DEFAULT_MODEL_NAME, device: str | None = None) -> Any:
    """Load a pretrained Ultralytics YOLO model.

    Args:
        model_path: Model weights name or local .pt path (defaults to lightweight nano model).
        device: Optional device override such as 'cpu' or '0' (CUDA GPU).
    """
    from ultralytics import YOLO

    model = YOLO(model_path)
    if device is not None:
        model.to(device)
    return model


def _extract_detections(result: Any) -> list[dict[str, Any]]:
    """Convert a single Ultralytics Results object into plain detection dicts."""
    detections: list[dict[str, Any]] = []
    boxes = getattr(result, "boxes", None)
    if boxes is None or len(boxes) == 0:
        return detections

    names = result.names
    for box in boxes:
        x_min, y_min, x_max, y_max = box.xyxy[0].tolist()
        cls_id = int(box.cls[0].item())
        confidence = float(box.conf[0].item())
        class_name = names.get(cls_id, str(cls_id)) if isinstance(names, dict) else names[cls_id]
        detections.append(
            {
                "class_name": str(class_name),
                "confidence": round(confidence, 4),
                "x_min": float(x_min),
                "y_min": float(y_min),
                "x_max": float(x_max),
                "y_max": float(y_max),
            }
        )
    return detections


def detect_objects(
    image_path: str | Path,
    model: Any | None = None,
    model_path: str = DEFAULT_MODEL_NAME,
    conf_threshold: float = 0.25,
    device: str | None = None,
) -> dict[str, Any]:
    """Run YOLO object detection on an image and return dimensions + detections."""
    image = load_image(image_path)
    width, height = get_image_dimensions(image)

    active_model = model if model is not None else load_model(model_path=model_path, device=device)
    predict_kwargs: dict[str, Any] = {"conf": conf_threshold, "verbose": False}
    if device is not None:
        predict_kwargs["device"] = device

    results = active_model.predict(source=image, **predict_kwargs)
    detections = _extract_detections(results[0]) if results else []

    return {
        "image_width": width,
        "image_height": height,
        "detections": detections,
    }


def draw_detections(
    image_path: str | Path,
    detections: list[dict[str, Any]],
    output_path: str | Path | None = None,
    show: bool = False,
) -> np.ndarray:
    """Draw bounding boxes and labels onto an image and optionally save or display it."""
    annotated = load_image(image_path).copy()

    for det in detections:
        x1 = int(round(det["x_min"]))
        y1 = int(round(det["y_min"]))
        x2 = int(round(det["x_max"]))
        y2 = int(round(det["y_max"]))
        label = f"{det['class_name']} {det['confidence']:.2f}"

        cv2.rectangle(annotated, (x1, y1), (x2, y2), (0, 200, 0), 2)
        text_y = max(y1 - 8, 16)
        cv2.putText(
            annotated,
            label,
            (x1, text_y),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            (0, 200, 0),
            2,
            cv2.LINE_AA,
        )

    if output_path is not None:
        out_file = Path(output_path)
        out_file.parent.mkdir(parents=True, exist_ok=True)
        cv2.imwrite(str(out_file), annotated)

    if show:
        cv2.imshow("YOLO Detections", annotated)
        cv2.waitKey(0)
        cv2.destroyAllWindows()

    return annotated
