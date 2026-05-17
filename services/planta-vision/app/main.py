from __future__ import annotations

from io import BytesIO
from typing import Any

import numpy as np
from fastapi import FastAPI, File, Form, UploadFile
from PIL import Image, ImageStat

app = FastAPI(title="Planta Vision", version="0.1.0")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/analyze")
async def analyze_image(
    file: UploadFile = File(...),
    species_hint: str | None = Form(default=None),
    plant_name_hint: str | None = Form(default=None),
    user_description: str | None = Form(default=None),
) -> dict[str, Any]:
    raw_bytes = await file.read()
    image = Image.open(BytesIO(raw_bytes)).convert("RGB")
    image.thumbnail((640, 640))

    rgb = np.asarray(image).astype(np.float32)
    hsv = np.asarray(image.convert("HSV")).astype(np.float32)
    grayscale = np.asarray(image.convert("L")).astype(np.float32)

    hue = hsv[:, :, 0] * (360.0 / 255.0)
    sat = hsv[:, :, 1]
    val = hsv[:, :, 2]

    green_mask = ((hue >= 40) & (hue <= 140) & (sat >= 35) & (val >= 35))
    yellow_mask = ((hue >= 22) & (hue < 40) & (sat >= 35) & (val >= 45))
    brown_mask = (
        (((hue >= 10) & (hue <= 35)) & (sat >= 45) & (val >= 25) & (val <= 175))
        | ((val < 70) & (sat >= 25) & (hue >= 8) & (hue <= 55))
    )
    dark_mask = val < 40
    bright_mask = val > 210

    plant_mask = green_mask | yellow_mask | brown_mask

    coverage = float(plant_mask.mean())
    green_ratio = _masked_ratio(green_mask, plant_mask)
    yellow_ratio = _masked_ratio(yellow_mask, plant_mask)
    brown_ratio = _masked_ratio(brown_mask, plant_mask)
    dark_ratio = _masked_ratio(dark_mask, plant_mask)
    mean_saturation = float(hsv[:, :, 1][plant_mask].mean()) if plant_mask.any() else float(hsv[:, :, 1].mean())
    mean_brightness = float(val.mean())
    contrast = float(grayscale.std())
    focus_score = _focus_score(grayscale)
    edge_density = _edge_density(grayscale)
    aspect_features = _aspect_features(plant_mask)

    limitations: list[str] = []
    evidence: list[str] = []

    if coverage < 0.08:
      limitations.append("La planta ocupa poca parte de la imagen; conviene acercar más el follaje.")
    if focus_score < 80:
      limitations.append("La imagen parece algo borrosa para leer detalles finos.")
    if mean_brightness < 55:
      limitations.append("La iluminación de la foto es baja.")
    if contrast < 18:
      limitations.append("El contraste visual es bajo y dificulta separar señales finas.")

    if green_ratio > 0.45:
      evidence.append("Se observa una proporción relevante de tejido verde.")
    if yellow_ratio > 0.08:
      evidence.append("Hay presencia visible de tonos amarillos en el área vegetal.")
    if brown_ratio > 0.05:
      evidence.append("Se observan zonas marrones o secas en el área vegetal.")
    if aspect_features["verticality"] > 1.8:
      evidence.append("La silueta vegetal es predominantemente vertical.")
    if edge_density > 0.16:
      evidence.append("La textura visual tiene bordeado fino o follaje fragmentado.")

    species_candidates, probable_group = _classify_group(
        green_ratio=green_ratio,
        yellow_ratio=yellow_ratio,
        brown_ratio=brown_ratio,
        mean_saturation=mean_saturation,
        edge_density=edge_density,
        aspect_features=aspect_features,
        species_hint=species_hint,
        plant_name_hint=plant_name_hint,
        user_description=user_description,
    )

    visible_symptoms = _detect_symptoms(
        yellow_ratio=yellow_ratio,
        brown_ratio=brown_ratio,
        green_ratio=green_ratio,
        dark_ratio=dark_ratio,
        mean_saturation=mean_saturation,
        coverage=coverage,
    )

    overall_state = _evaluate_state(visible_symptoms, limitations, green_ratio, brown_ratio, yellow_ratio)
    confidence_score = _compute_confidence(
        coverage=coverage,
        focus_score=focus_score,
        contrast=contrast,
        limitations=limitations,
        top_species_confidence=species_candidates[0]["confidence"],
        top_symptom_confidence=max([sym["confidence"] for sym in visible_symptoms], default=0.0),
    )

    if confidence_score < 0.45:
      limitations.append("La lectura visual es útil solo como pista inicial y debe confirmarse con más contexto.")

    return {
        "provider": "planta-vision-v0.1",
        "status": "completed",
        "probable_group": probable_group,
        "species_candidates": species_candidates,
        "visible_symptoms": visible_symptoms,
        "overall_state": overall_state,
        "confidence_score": round(confidence_score, 3),
        "quality_score": round(min(1.0, (focus_score / 180.0) + min(coverage, 0.35)), 3),
        "evidence": evidence[:6],
        "limitations": list(dict.fromkeys(limitations)),
        "needs_confirmation": confidence_score < 0.62 or species_candidates[0]["confidence"] < 0.58,
        "request_more_photos": coverage < 0.08 or focus_score < 80 or confidence_score < 0.5,
        "photo_requests": _photo_requests(coverage, focus_score, visible_symptoms),
        "metrics": {
            "coverage": round(coverage, 4),
            "green_ratio": round(green_ratio, 4),
            "yellow_ratio": round(yellow_ratio, 4),
            "brown_ratio": round(brown_ratio, 4),
            "dark_ratio": round(dark_ratio, 4),
            "mean_saturation": round(mean_saturation, 2),
            "mean_brightness": round(mean_brightness, 2),
            "contrast": round(contrast, 2),
            "focus_score": round(focus_score, 2),
            "edge_density": round(edge_density, 4),
            "verticality": round(aspect_features["verticality"], 4),
            "fill_ratio": round(aspect_features["fill_ratio"], 4),
        },
    }


def _masked_ratio(mask: np.ndarray, plant_mask: np.ndarray) -> float:
    if not plant_mask.any():
        return 0.0
    return float(mask[plant_mask].mean())


def _focus_score(grayscale: np.ndarray) -> float:
    grad_x = np.diff(grayscale, axis=1)
    grad_y = np.diff(grayscale, axis=0)
    return float(np.var(grad_x) + np.var(grad_y))


def _edge_density(grayscale: np.ndarray) -> float:
    gx = np.abs(np.diff(grayscale, axis=1))
    gy = np.abs(np.diff(grayscale, axis=0))
    edges = (gx[:, :-1] + gy[:-1, :]) / 2.0
    return float((edges > 18).mean())


def _aspect_features(plant_mask: np.ndarray) -> dict[str, float]:
    if not plant_mask.any():
        return {"verticality": 1.0, "fill_ratio": 0.0}

    coords = np.argwhere(plant_mask)
    min_y, min_x = coords.min(axis=0)
    max_y, max_x = coords.max(axis=0)
    height = max(1, int(max_y - min_y + 1))
    width = max(1, int(max_x - min_x + 1))
    bbox_area = height * width
    fill_ratio = float(coords.shape[0] / bbox_area)
    verticality = float(height / width)
    return {"verticality": verticality, "fill_ratio": fill_ratio}


def _classify_group(
    *,
    green_ratio: float,
    yellow_ratio: float,
    brown_ratio: float,
    mean_saturation: float,
    edge_density: float,
    aspect_features: dict[str, float],
    species_hint: str | None,
    plant_name_hint: str | None,
    user_description: str | None,
) -> tuple[list[dict[str, Any]], str]:
    hint = " ".join(filter(None, [species_hint, plant_name_hint, user_description])).lower()
    verticality = aspect_features["verticality"]
    fill_ratio = aspect_features["fill_ratio"]

    if "monstera" in hint:
        return _species_bundle("follaje tropical de hoja grande", [
            ("Monstera", "Monstera deliciosa", 0.72),
            ("Philodendron", "Philodendron hederaceum / spp.", 0.44),
            ("Pothos", "Epipremnum aureum", 0.38),
        ])
    if "pothos" in hint or "potus" in hint:
        return _species_bundle("enredadera tropical de interior", [
            ("Pothos", "Epipremnum aureum", 0.7),
            ("Philodendron", "Philodendron hederaceum / spp.", 0.48),
            ("Monstera", "Monstera deliciosa", 0.26),
        ])
    if "sansevieria" in hint or "zz" in hint:
        return _species_bundle("follaje estructural de bajo riego", [
            ("Sansevieria", "Dracaena trifasciata", 0.68),
            ("ZZ Plant", "Zamioculcas zamiifolia", 0.42),
            ("Dracaena", "Dracaena spp.", 0.32),
        ])

    if verticality > 2.0 and fill_ratio < 0.42:
        return _species_bundle("follaje estructural vertical", [
            ("Sansevieria", "Dracaena trifasciata", 0.56),
            ("Dracaena", "Dracaena marginata / spp.", 0.47),
            ("ZZ Plant", "Zamioculcas zamiifolia", 0.33),
        ])

    if edge_density > 0.18 and green_ratio > 0.35:
        return _species_bundle("follaje fino o fragmentado", [
            ("Areca Palm", "Dypsis lutescens", 0.52),
            ("Helecho", "Nephrolepis exaltata / spp.", 0.48),
            ("Calathea", "Calathea / Goeppertia spp.", 0.24),
        ])

    if fill_ratio > 0.55 and edge_density < 0.12 and mean_saturation > 70:
        return _species_bundle("suculenta o cactus", [
            ("Aloe Vera", "Aloe vera", 0.42),
            ("Suculenta común", "Succulent group", 0.6),
            ("Cactus común", "Cactaceae group", 0.38),
        ])

    if green_ratio > 0.3 and fill_ratio > 0.45:
        return _species_bundle("follaje tropical de interior", [
            ("Philodendron", "Philodendron spp.", 0.37),
            ("Monstera", "Monstera deliciosa", 0.34),
            ("Peace Lily", "Spathiphyllum wallisii", 0.28),
        ])

    if yellow_ratio > 0.12 and brown_ratio > 0.08:
        return _species_bundle("planta ornamental con signos visibles de estrés", [
            ("Planta de interior no confirmada", "Unknown houseplant", 0.32),
            ("Peace Lily", "Spathiphyllum wallisii", 0.22),
            ("Calathea", "Calathea / Goeppertia spp.", 0.2),
        ])

    return _species_bundle("planta de interior no concluyente", [
        ("Planta de interior no confirmada", "Unknown houseplant", 0.22),
        ("Follaje tropical", "Tropical foliage group", 0.18),
        ("Suculenta/cactus", "Succulent group", 0.16),
    ])


def _species_bundle(group_label: str, candidates: list[tuple[str, str, float]]) -> tuple[list[dict[str, Any]], str]:
    return (
        [
            {
                "common_name": common_name,
                "scientific_name": scientific_name,
                "confidence": round(confidence, 3),
            }
            for common_name, scientific_name, confidence in candidates
        ],
        group_label,
    )


def _detect_symptoms(
    *,
    yellow_ratio: float,
    brown_ratio: float,
    green_ratio: float,
    dark_ratio: float,
    mean_saturation: float,
    coverage: float,
) -> list[dict[str, Any]]:
    symptoms: list[dict[str, Any]] = []

    if coverage < 0.08:
        return symptoms

    if yellow_ratio > 0.08:
        symptoms.append({
            "slug": "yellowing-leaves",
            "label": "hojas amarillas probables",
            "confidence": round(min(0.88, 0.35 + yellow_ratio * 2.3), 3),
            "evidence": ["predominio parcial de tonos amarillos sobre el tejido vegetal"],
        })
    if brown_ratio > 0.05:
        symptoms.append({
            "slug": "brown-tips-or-necrosis",
            "label": "puntas marrones o necrosis visible",
            "confidence": round(min(0.84, 0.32 + brown_ratio * 2.6), 3),
            "evidence": ["zonas marrones o secas visibles en el follaje"],
        })
    if mean_saturation < 55 and green_ratio > 0.18:
        symptoms.append({
            "slug": "general-discoloration",
            "label": "decoloración o palidez general",
            "confidence": round(0.42, 3),
            "evidence": ["saturación moderadamente baja en el área vegetal"],
        })
    if yellow_ratio > 0.1 and dark_ratio > 0.22:
        symptoms.append({
            "slug": "possible-overwatering-visual-pattern",
            "label": "patrón visual compatible con exceso de agua",
            "confidence": round(0.36, 3),
            "evidence": ["amarillamiento combinado con zonas visualmente oscuras o pesadas"],
        })
    if brown_ratio > 0.08 and green_ratio < 0.35:
        symptoms.append({
            "slug": "possible-dryness-pattern",
            "label": "patrón visual compatible con sequedad o estrés hídrico",
            "confidence": round(0.34, 3),
            "evidence": ["tejido seco visible y menor proporción de verde sano"],
        })

    return symptoms


def _evaluate_state(
    visible_symptoms: list[dict[str, Any]],
    limitations: list[str],
    green_ratio: float,
    brown_ratio: float,
    yellow_ratio: float,
) -> dict[str, Any]:
    if green_ratio < 0.08 or len(limitations) >= 3:
        return {
            "label": "no concluyente",
            "confidence": 0.24,
            "summary": "La imagen no permite una lectura visual firme.",
        }
    if brown_ratio > 0.1 or yellow_ratio > 0.16:
        return {
            "label": "signos visibles de problema",
            "confidence": 0.66,
            "summary": "Se observan señales visuales compatibles con estrés o daño.",
        }
    if visible_symptoms:
        return {
            "label": "bajo estrés",
            "confidence": 0.54,
            "summary": "Hay señales visuales suaves o parciales de estrés.",
        }
    return {
        "label": "saludable",
        "confidence": 0.58,
        "summary": "No se observan signos visuales claros de daño en esta foto.",
    }


def _compute_confidence(
    *,
    coverage: float,
    focus_score: float,
    contrast: float,
    limitations: list[str],
    top_species_confidence: float,
    top_symptom_confidence: float,
) -> float:
    base = 0.18 + min(0.22, coverage) + min(0.18, focus_score / 600.0) + min(0.1, contrast / 120.0)
    base += min(0.18, top_species_confidence * 0.3)
    base += min(0.14, top_symptom_confidence * 0.25)
    penalty = min(0.35, len(limitations) * 0.08)
    return max(0.16, min(0.9, base - penalty))


def _photo_requests(coverage: float, focus_score: float, visible_symptoms: list[dict[str, Any]]) -> list[str]:
    requests: list[str] = []
    if coverage < 0.08:
        requests.append("foto más cercana del follaje principal")
    if focus_score < 80:
        requests.append("foto con mejor enfoque y buena luz")
    if visible_symptoms:
        requests.append("foto cercana de la zona más afectada")
    else:
        requests.append("foto completa de la planta y otra del sustrato")
    return list(dict.fromkeys(requests))[:2]
