"""Deterministic Excel workbook parser and asset importer for Sun Tech Demo.

Reads C:\\Projects\\SunTech\\Assets strictly read-only, copies required image assets
into public/assets/ with clean URL-safe filenames, and writes:
  - src/data/seedCatalog.json
  - src/data/mediaLibrary.json
"""

from __future__ import annotations

import json
import os
import re
import shutil
from collections import Counter
from pathlib import Path
from typing import Any

import openpyxl

ROOT = Path(r"C:\Projects\SunTech")
ASSETS_DIR = ROOT / "Assets"
PUBLIC_ASSETS = ROOT / "public" / "assets"
PUBLIC_PRODUCTS = PUBLIC_ASSETS / "products"
DATA_DIR = ROOT / "src" / "data"


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text.strip().lower()).strip("-")
    return re.sub(r"-+", "-", s)


def clean_str(val: Any) -> str:
    if val is None:
        return ""
    s = str(val).strip()
    # Normalize multiple internal spaces without altering raw typos/symbols
    s = re.sub(r"\s{2,}", " ", s)
    return s


def safe_image_filename(original_name: str) -> str:
    base = original_name
    if base.lower().endswith(".jpg.jpeg"):
        stem = base[:-9]
        ext = ".jpg"
    else:
        stem, ext = os.path.splitext(base)
        ext = ext.lower()
    return f"{slugify(stem)}{ext}"


def copy_assets() -> tuple[dict[str, str], list[dict[str, str]]]:
    PUBLIC_PRODUCTS.mkdir(parents=True, exist_ok=True)

    # Copy logo verbatim
    logo_src = ASSETS_DIR / "suntech-logo.png"
    shutil.copy2(logo_src, PUBLIC_ASSETS / "suntech-logo.png")

    # Copy unique product images (skip exact duplicate C CLAMPS.jpg.jpeg)
    mapping: dict[str, str] = {}
    media_library: list[dict[str, str]] = []

    image_files = sorted(
        p for p in ASSETS_DIR.iterdir()
        if p.is_file()
        and p.name != "suntech-logo.png"
        and p.suffix.lower() in {".jpeg", ".jpg", ".png"}
    )

    for src in image_files:
        if src.name == "C CLAMPS.jpg.jpeg":
            # Byte-identical duplicate (91,953 bytes) of American Styles G-Clamp.jpg.jpeg
            continue
        dest_name = safe_image_filename(src.name)
        dest_path = PUBLIC_PRODUCTS / dest_name
        shutil.copy2(src, dest_path)
        public_url = f"/assets/products/{dest_name}"
        mapping[src.name] = public_url

        label = src.name
        if label.lower().endswith(".jpg.jpeg"):
            label = label[:-9]
        else:
            label = os.path.splitext(label)[0]
        media_library.append({
            "id": slugify(label),
            "label": label,
            "url": public_url,
            "sourceFile": src.name,
        })

    return mapping, media_library


def load_rows(workbook_name: str) -> list[list[str]]:
    wb = openpyxl.load_workbook(ASSETS_DIR / workbook_name, data_only=True)
    ws = wb.active
    rows: list[list[str]] = []
    for row in ws.iter_rows(values_only=True):
        if any(c is not None and str(c).strip() != "" for c in row):
            rows.append([clean_str(c) for c in row])
    return rows


def make_col(key: str, label: str, unit: str = "", unit_uncertain: bool = False) -> dict[str, Any]:
    return {
        "key": key,
        "label": label,
        "unit": unit,
        "unitUncertain": unit_uncertain,
    }


def parse_all_products(img_map: dict[str, str]) -> list[dict[str, Any]]:
    products: list[dict[str, Any]] = []

    # 1. Allen Key Metric
    rows = load_rows("Allen Key Metric.xlsx")[1:]
    code_counts = Counter(r[0] for r in rows)
    variants = []
    for idx, r in enumerate(rows):
        code, size, l1, l2 = r[0], r[1], r[2], r[3]
        flag = f"Duplicate code '{code}' shared across multiple sizes in source sheet — confirm code" if code_counts[code] > 1 else ""
        variants.append({
            "id": f"akm-{idx + 1}",
            "code": code,
            "size": size,
            "specs": {"length1": l1, "length2": l2},
            "flagNote": flag,
        })
    products.append({
        "id": "allen-key-metric",
        "slug": "allen-key-metric",
        "name": "Allen Key (Metric)",
        "categoryId": "allen-keys-sets",
        "summary": "36 metric hex key sizes from 1.5 to 50 with short and long arm lengths.",
        "description": "Individual metric L-shaped hex keys supplied across 36 sizes (1.5 through 50) with dual arm length dimensions from the supplied specification sheet.",
        "imageUrl": img_map["Allen Key.jpg.jpeg"],
        "imageMatchNote": "Probable family photo (Allen Key.jpg.jpeg)",
        "sourceWorkbook": "Allen Key Metric.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length1", "Length 1", "", True),
            make_col("length2", "Length 2", "", True),
        ],
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Duplicate source codes: 351-3 (sizes 3 & 4) and 351-5 (sizes 5, 6 & 7) — confirm authoritative SKUs.",
            "Units for Size, Length 1, and Length 2 are not stated in the workbook headers.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 2. Allen Key Long Metric
    rows = load_rows("Allen key long Metric.xlsx")[1:]
    variants = [
        {
            "id": f"aklm-{i + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {"length1": r[2], "length2": r[3]},
            "flagNote": "",
        }
        for i, r in enumerate(rows)
    ]
    products.append({
        "id": "allen-key-long-metric",
        "slug": "allen-key-long-metric",
        "name": "Allen Key Long (Metric)",
        "categoryId": "allen-keys-sets",
        "summary": "22 long-arm metric hex keys (codes 351L-03 through 351L-24).",
        "description": "Extended-reach metric L-shaped hex keys spanning 22 sizes from 3 to 24 with extended secondary arm lengths.",
        "imageUrl": img_map["Allen Key.jpg.jpeg"],
        "imageMatchNote": "Probable family photo (Allen Key.jpg.jpeg)",
        "sourceWorkbook": "Allen key long Metric.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length1", "Length 1", "", True),
            make_col("length2", "Length 2", "", True),
        ],
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Units for Size, Length 1, and Length 2 are not stated in the workbook headers.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 3. Allen Key (Imperial)
    rows = load_rows("Allen Key.xlsx")[1:]
    variants = []
    for i, r in enumerate(rows):
        flag = "Length 1 listed as '-' in source workbook — confirm dimension." if r[2] == "-" else ""
        variants.append({
            "id": f"aki-{i + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {"length1": r[2], "length2": r[3]},
            "flagNote": flag,
        })
    products.append({
        "id": "allen-key-imperial",
        "slug": "allen-key-imperial",
        "name": "Allen Key (Imperial)",
        "categoryId": "allen-keys-sets",
        "summary": "9 imperial hex key sizes from 3/8\" through 1-1/2\".",
        "description": "Individual imperial-sized hex keys covering 9 heavy-duty sizes from 3/8\" up to 1-1/2\".",
        "imageUrl": img_map["Allen Key.jpg.jpeg"],
        "imageMatchNote": "Probable family photo (Allen Key.jpg.jpeg)",
        "sourceWorkbook": "Allen Key.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length1", "Length 1", "", True),
            make_col("length2", "Length 2", "", True),
        ],
        "sizeUnit": "in",
        "sizeUnitUncertain": False,
        "variants": variants,
        "dataFlags": [
            "Units for Length 1 and Length 2 are not stated in the workbook headers.",
            "Row 351-208 (7/16\") lists '-' for Length 1; source inch quotation glyphs vary.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 4. Allen Keys Hex Long Ball Head 9 Pcs Set
    rows = load_rows("Allen Keys Hex Long Ball Head 9 Pcs set.xlsx")[1:]
    products.append({
        "id": "allen-keys-hex-long-ball-head-9-pcs-set",
        "slug": "allen-keys-hex-long-ball-head-9-pcs-set",
        "name": "Allen Keys Hex Long Ball Head (9 Pcs Set)",
        "categoryId": "allen-keys-sets",
        "summary": "9-piece long ball-head hex key set (code 351LB-10K, sizes 1.5–10).",
        "description": "Nine-piece long-arm ball-head hex key set in a folding holder covering sizes 1.5 through 10.",
        "imageUrl": img_map["Allen Keys Hex Long Ball Head 9 Pcs set.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Allen Keys Hex Long Ball Head 9 Pcs set.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [],
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": [
            {"id": "akhlbh-1", "code": rows[0][0], "size": rows[0][1], "specs": {}, "flagNote": ""}
        ],
        "dataFlags": [
            "Size unit (likely mm) is not explicitly stated in the workbook header.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 5. Allen Keys Set Ball Head Imperial 9 Pcs Set
    rows = load_rows("Allen Keys Set Ball Head Imperial 9 Pcs Set.xlsx")[1:]
    products.append({
        "id": "allen-keys-set-ball-head-imperial-9-pcs-set",
        "slug": "allen-keys-set-ball-head-imperial-9-pcs-set",
        "name": "Allen Keys Set Ball Head Imperial (9 Pcs Set)",
        "categoryId": "allen-keys-sets",
        "summary": "9-piece imperial ball-head hex set (code 351BOAF-10K, 1/16\" to 3/8\").",
        "description": "Nine-piece imperial ball-head hex key set spanning 1/16\" to 3/8\" in an organized holder.",
        "imageUrl": img_map["Allen Keys Set Ball Head Imperial 9 Pcs Set.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Allen Keys Set Ball Head Imperial 9 Pcs Set.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [],
        "sizeUnit": "in",
        "sizeUnitUncertain": False,
        "variants": [
            {"id": "akbhi-1", "code": rows[0][0], "size": rows[0][1], "specs": {}, "flagNote": ""}
        ],
        "dataFlags": [],
        "updatedAt": "2026-12-03",
    })

    # 6. Allen Keys Set Ball Head Metric 9 Pcs Set
    rows = load_rows("Allen Keys Set Ball Head Metric 9 Pcs Set.xlsx")[1:]
    products.append({
        "id": "allen-keys-set-ball-head-metric-9-pcs-set",
        "slug": "allen-keys-set-ball-head-metric-9-pcs-set",
        "name": "Allen Keys Set Ball Head Metric (9 Pcs Set)",
        "categoryId": "allen-keys-sets",
        "summary": "9-piece metric ball-head hex set (code 351BO-10K, 1.5–10 mm).",
        "description": "Nine-piece metric ball-head hex key set covering 1.5 mm through 10 mm.",
        "imageUrl": img_map["Allen Keys Set Ball Head Metric 9 Pcs Set.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Allen Keys Set Ball Head Metric 9 Pcs Set.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [],
        "sizeUnit": "mm",
        "sizeUnitUncertain": False,
        "variants": [
            {"id": "akbhm-1", "code": rows[0][0], "size": rows[0][1], "specs": {}, "flagNote": ""}
        ],
        "dataFlags": [],
        "updatedAt": "2026-12-03",
    })

    # 7. Allen Keys Torx Long 9 Pcs Set
    rows = load_rows("Allen Keys Torx Long 9 Pcs Set.xlsx")[1:]
    products.append({
        "id": "allen-keys-torx-long-9-pcs-set",
        "slug": "allen-keys-torx-long-9-pcs-set",
        "name": "Allen Keys Torx Long (9 Pcs Set)",
        "categoryId": "allen-keys-sets",
        "summary": "9-piece long Torx key set (code 351LTX-10K, T10–T50).",
        "description": "Nine-piece long-arm Torx key set covering T10 through T50 star fastener profiles.",
        "imageUrl": img_map["Allen Keys Torx Long 9 Pcs Set.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Allen Keys Torx Long 9 Pcs Set.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [],
        "sizeUnit": "Torx",
        "sizeUnitUncertain": False,
        "variants": [
            {"id": "aktl-1", "code": rows[0][0], "size": rows[0][1], "specs": {}, "flagNote": ""}
        ],
        "dataFlags": [],
        "updatedAt": "2026-12-03",
    })

    # 8. Bolt Cutter
    rows = load_rows("Bolt Cutter.xlsx")[1:]
    variants = []
    for i, r in enumerate(rows):
        cap = r[5] if len(r) > 5 else ""
        flag = "Capacity ('Cap') cell is blank in source workbook — confirm value." if not cap else ""
        variants.append({
            "id": f"bc-{i + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {"a": r[2], "b": r[3], "c": r[4], "cap": cap or "—"},
            "flagNote": flag,
        })
    products.append({
        "id": "bolt-cutter",
        "slug": "bolt-cutter",
        "name": "Bolt Cutter",
        "categoryId": "cutting-tools",
        "summary": "9 bolt cutter lengths from 200 to 1220 with jaw geometry and capacity specs.",
        "description": "Heavy-duty manual bolt cutters offered in 9 overall lengths (codes 357-08 through 357-48) with A/B/C dimensions and cutting capacity values from the specification sheet.",
        "imageUrl": img_map["Bolt Cutter.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Bolt Cutter.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("a", "Dim A", "", True),
            make_col("b", "Dim B", "", True),
            make_col("c", "Dim C", "", True),
            make_col("cap", "Cap", "", True),
        ],
        "sizeLabel": "Length",
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Units for Length, A, B, C, and Cap are not explicitly stated in the workbook.",
            "Row 357-08 (Length 200) has a blank Cap cell in the source workbook.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 9. Cable Cutter Long
    rows = load_rows("Cable Cutter Long.xlsx")[1:]
    variants = [
        {
            "id": f"ccl-{i + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {"cutArea": r[2]},
            "flagNote": "",
        }
        for i, r in enumerate(rows)
    ]
    products.append({
        "id": "cable-cutter-long",
        "slug": "cable-cutter-long",
        "name": "Cable Cutter Long",
        "categoryId": "cutting-tools",
        "summary": "4 long-handle cable cutters with 120–400 mm² cutting capacity.",
        "description": "Long-handled manual cable cutters spanning four lengths (350 to 800) with rated cross-sectional cutting capacities from 120 to 400 mm².",
        "imageUrl": img_map["Cable Cutter Long.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Cable Cutter Long.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("cutArea", "Cut Area", "mm²", False),
        ],
        "sizeLabel": "Length",
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Length unit is not explicitly stated in the workbook header (Cut area is supplied in mm²).",
        ],
        "updatedAt": "2026-12-03",
    })

    # 10. Cable Cutter
    rows = load_rows("Cable Cutter.xlsx")[1:]
    variants = [
        {
            "id": f"cc-{i + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {"cuCable": r[2], "aluCable": r[3], "weightKg": r[4]},
            "flagNote": "",
        }
        for i, r in enumerate(rows)
    ]
    products.append({
        "id": "cable-cutter",
        "slug": "cable-cutter",
        "name": "Cable Cutter",
        "categoryId": "cutting-tools",
        "summary": "3 hand cable cutters (150–250) with copper & aluminium cable ratings.",
        "description": "Compact hand cable cutters in three sizes (codes 350-06 through 350-10) listing copper cable capacity, aluminium cable capacity, and weight in kg.",
        "imageUrl": img_map["Cable Cutter.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Cable Cutter.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("cuCable", "Cu Cable", "", True),
            make_col("aluCable", "Alu Cable", "", True),
            make_col("weightKg", "Weight", "kg", False),
        ],
        "sizeLabel": "Length",
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Units for Length, Cu Cable, and Alu Cable capacity are not explicitly stated in the workbook.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 11. Bar Bending Key
    rows = load_rows("Bar Bending Key.xlsx")[1:]
    variants = []
    for i, r in enumerate(rows):
        flag = "Length mark uses single prime (20’) instead of inch mark — confirm unit/value." if "’" in r[2] or "'" in r[2] else ""
        variants.append({
            "id": f"bbk-{i + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {"length": r[2], "weightKg": r[3]},
            "flagNote": flag,
        })
    products.append({
        "id": "bar-bending-key",
        "slug": "bar-bending-key",
        "name": "Bar Bending Key",
        "categoryId": "bending-tools",
        "summary": "12 rebar bending keys (sizes 8 to 40, weights 0.5–5.5 kg).",
        "description": "Manual steel bar bending keys across 12 sizes (codes 455-08 through 455-40) with listed handle lengths and weights in kg.",
        "imageUrl": img_map["Bar Bending Key.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Bar Bending Key.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length", "Length", "", True),
            make_col("weightKg", "Weight", "kg", False),
        ],
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Length values contain inconsistent quote/prime marks (e.g. 20’ on 455-12 vs 18” on others) — confirm units.",
            "Size unit is not explicitly stated in the workbook header.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 12. Bar Bending Plate
    raw_rows = load_rows("Bar Bending Plate.xlsx")
    bbp_variants = []
    group_idx = 0
    for r in raw_rows:
        if r[0].lower() == "code":
            group_idx += 1
            continue
        bbp_variants.append({
            "id": f"bbp-{len(bbp_variants) + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {"group": f"Table {group_idx}", "weightKg": r[2]},
            "flagNote": "",
        })
    products.append({
        "id": "bar-bending-plate",
        "slug": "bar-bending-plate",
        "name": "Bar Bending Plate",
        "categoryId": "bending-tools",
        "summary": "5 bar bending plate variants across 3 size groups (1.3–8.5 kg).",
        "description": "Heavy steel bar bending plates compiled from three size groupings in the source workbook, with product codes, sizes, and weights in kg.",
        "imageUrl": img_map["Bar Bending Plate.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Bar Bending Plate.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("group", "Sheet Group", "", False),
            make_col("weightKg", "Weight", "kg", False),
        ],
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": bbp_variants,
        "dataFlags": [
            "Source workbook splits entries across 3 repeated-header mini-tables; Size units are not explicitly stated.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 13. Bending Spring
    rows = load_rows("Bending Spring.xlsx")[1:]
    variants = [
        {
            "id": f"bs-{i + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {"length": r[2], "weightKg": r[3]},
            "flagNote": "",
        }
        for i, r in enumerate(rows)
    ]
    products.append({
        "id": "bending-spring",
        "slug": "bending-spring",
        "name": "Bending Spring",
        "categoryId": "bending-tools",
        "summary": "2 conduit bending springs (20 mm & 25 mm diameter, 70 mm length).",
        "description": "Internal conduit bending springs in 20 mm and 25 mm diameters (codes 497-20 and 497-25) with 70 mm length and unit weights.",
        "imageUrl": img_map["Bending Spring.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Bending Spring.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length", "Length", "mm", False),
            make_col("weightKg", "Weight", "kg", False),
        ],
        "sizeLabel": "Diameter",
        "sizeUnit": "mm",
        "sizeUnitUncertain": False,
        "variants": variants,
        "dataFlags": [],
        "updatedAt": "2026-12-03",
    })

    # 14. Adjustable Spanner
    rows = load_rows("Adjustable Spanner.xlsx")[1:]
    variants = [
        {
            "id": f"as-{i + 1}",
            "code": "",
            "size": r[0],
            "specs": {},
            "flagNote": "No product code supplied in source workbook — inquire by size.",
        }
        for i, r in enumerate(rows)
    ]
    products.append({
        "id": "adjustable-spanner",
        "slug": "adjustable-spanner",
        "name": "Adjustable Spanner",
        "categoryId": "punches-hand-tools",
        "summary": "9 nominal sizes from 4\" to 30\" (sizes supplied; SKU codes pending).",
        "description": "Adjustable wrench/spanner line covering 9 nominal inch sizes from 4\" through 30\" based on the supplied size schedule.",
        "imageUrl": img_map["Adjustable Spanner.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Adjustable Spanner.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [],
        "sizeUnit": "in",
        "sizeUnitUncertain": False,
        "variants": variants,
        "dataFlags": [
            "Source workbook lists Size values only (4\"–30\"), with no product codes or additional attributes.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 15. Center Punch
    rows = load_rows("Center Punch.xlsx")[1:]
    variants = [
        {
            "id": f"cp-{i + 1}",
            "code": r[0],
            "size": r[2],  # Tip
            "specs": {"length": r[1], "dia": r[3]},
            "flagNote": "",
        }
        for i, r in enumerate(rows)
    ]
    products.append({
        "id": "center-punch",
        "slug": "center-punch",
        "name": "Center Punch",
        "categoryId": "punches-hand-tools",
        "summary": "5 individual center punches (codes 404-04 through 404-10).",
        "description": "Individual knurled steel center punches in five tip sizes (4 through 10) with lengths from 120 to 250.",
        "imageUrl": img_map["Center Punch.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Center Punch.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length", "Length", "", True),
            make_col("dia", "Dia", "", True),
        ],
        "sizeLabel": "Tip",
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Units for Length, Tip, and Dia are not explicitly stated in workbook headers.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 16. Center Punch Set 5 Pcs
    rows = load_rows("Center Punch Set 5 Pcs.xlsx")[1:]
    products.append({
        "id": "center-punch-set-5-pcs",
        "slug": "center-punch-set-5-pcs",
        "name": "Center Punch Set (5 Pcs)",
        "categoryId": "punches-hand-tools",
        "summary": "5-piece center punch set (code 404K-H5, 4mm–8mm range).",
        "description": "Five-piece center punch set covering 4mm to 8mm sizes with 150 length and 10 rod thickness.",
        "imageUrl": img_map["Center Punch Set 5 Pcs.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Center Punch Set 5 Pcs.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length", "Length", "", True),
            make_col("rodTh", "Rod-Th", "", True),
        ],
        "sizeUnit": "mm",
        "sizeUnitUncertain": False,
        "variants": [
            {
                "id": "cp5-1",
                "code": rows[0][0],
                "size": rows[0][1],
                "specs": {"length": rows[0][2], "rodTh": rows[0][3]},
                "flagNote": "",
            }
        ],
        "dataFlags": [
            "Units for Length and Rod-Th are not explicitly stated in workbook headers.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 17. Center Punch Set 6 Pcs
    rows = load_rows("Center Punch Set 6 Pcs.xlsx")[1:]
    products.append({
        "id": "center-punch-set-6-pcs",
        "slug": "center-punch-set-6-pcs",
        "name": "Center Punch Set (6 Pcs)",
        "categoryId": "punches-hand-tools",
        "summary": "6-piece center punch set (code 405-K06, sizes 1.5–8).",
        "description": "Six-piece center punch set in a protective case with sizes 1.5, 2.5, 3, 5, 6, and 8 and length 150.",
        "imageUrl": img_map["Center Punch Set 6 Pcs.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Center Punch Set 6 Pcs.xlsx",
        "status": "visible",
        "featured": False,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length", "Length", "", True),
        ],
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": [
            {
                "id": "cp6-1",
                "code": rows[0][0],
                "size": rows[0][1],
                "specs": {"length": rows[0][2]},
                "flagNote": "",
            }
        ],
        "dataFlags": [
            "Units for Size and Length are not explicitly stated in workbook headers.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 18. American Styles G-Clamp (side-by-side 2x4 table!)
    rows = load_rows("American Styles G-Clamp.xlsx")[1:]
    left_rows = []
    right_rows = []
    for r in rows:
        if len(r) >= 4 and r[0]:
            left_rows.append((r[0], r[1], r[2], r[3]))
        if len(r) >= 8 and r[4]:
            right_rows.append((r[4], r[5], r[6], r[7]))
    combined = left_rows + right_rows
    variants = [
        {
            "id": f"gc-{i + 1}",
            "code": c[0],
            "size": c[1],
            "specs": {"lengthB": c[2], "weightKg": c[3]},
            "flagNote": "",
        }
        for i, c in enumerate(combined)
    ]
    products.append({
        "id": "american-styles-g-clamp",
        "slug": "american-styles-g-clamp",
        "name": "American Styles G-Clamp",
        "categoryId": "clamps-vices-workshop",
        "summary": "8 G-clamp sizes (codes 414-01 through 414-12, 0.066–1.5 kg).",
        "description": "American-style screw G-clamps across 8 sizes compiled from the two side-by-side specification tables in the supplied workbook.",
        "imageUrl": img_map["American Styles G-Clamp.jpg.jpeg"],
        "imageMatchNote": "Direct match (deduplicated against identical C CLAMPS image)",
        "sourceWorkbook": "American Styles G-Clamp.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("lengthB", "Length (B)", "", True),
            make_col("weightKg", "Weight", "kg", False),
        ],
        "sizeLabel": "Length (A)",
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Left-hand table header contains typo 'ode' (expected 'Code') in source workbook.",
            "Units for Length (A) and Length (B) are not stated in workbook headers.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 19. Bench Vices
    rows = load_rows("Bench Vices.xlsx")[1:]
    variants = [
        {
            "id": f"bv-{i + 1}",
            "code": r[0],
            "size": r[1],
            "specs": {
                "length": r[2],
                "width": r[3],
                "oj": r[4],
                "wj": r[5],
                "dj": r[6],
                "weightKg": r[7],
            },
            "flagNote": "",
        }
        for i, r in enumerate(rows)
    ]
    products.append({
        "id": "bench-vices",
        "slug": "bench-vices",
        "name": "Bench Vices",
        "categoryId": "clamps-vices-workshop",
        "summary": "6 workshop bench vices (sizes 75 to 300, weights 5–50 kg).",
        "description": "Heavy-duty workshop bench vices in six sizes (codes 416-03 through 416-12) with overall dimensions, jaw measurements (O-J, W-J, D-J), and weights in kg.",
        "imageUrl": img_map["Bench Vices.jpg.jpeg"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Bench Vices.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "table",
        "columns": [
            make_col("length", "Length", "", True),
            make_col("width", "Width", "", True),
            make_col("oj", "O-J", "", True),
            make_col("wj", "W-J", "", True),
            make_col("dj", "D-J", "", True),
            make_col("weightKg", "Weight", "kg", False),
        ],
        "sizeUnit": "",
        "sizeUnitUncertain": True,
        "variants": variants,
        "dataFlags": [
            "Dimension units and jaw abbreviations (O-J, W-J, D-J) are not explicitly defined in the workbook.",
        ],
        "updatedAt": "2026-12-03",
    })

    # 20. Barrel Rotary Pump (key-value specification sheet!)
    rows = load_rows("Barrel Rotary Pump.xlsx")
    code_val = rows[0][1]
    kv_specs: dict[str, str] = {}
    kv_columns = []
    for k, v in rows[1:]:
        key = slugify(k).replace("-", "_")
        kv_specs[key] = v
        uncertain = (k.lower() == "flow")
        kv_columns.append(make_col(key, k, "", uncertain))

    products.append({
        "id": "barrel-rotary-pump",
        "slug": "barrel-rotary-pump",
        "name": "Barrel Rotary Pump",
        "categoryId": "clamps-vices-workshop",
        "summary": "Hand-operated polypropylene rotary drum pump (code 375BL-0, 5–55 gal drums).",
        "description": "Rotary hand-operated polypropylene barrel pump suited for 5, 15, 30, and 55 gallon drums with 2\" MNPT bung adapter and 1060 mm suction tube.",
        "imageUrl": img_map["Barrel Rotary Pump.png"],
        "imageMatchNote": "Direct match",
        "sourceWorkbook": "Barrel Rotary Pump.xlsx",
        "status": "visible",
        "featured": True,
        "packagingNote": "",
        "displayMode": "datasheet",
        "columns": kv_columns,
        "sizeLabel": "Drum Compatibility",
        "sizeUnit": "gal",
        "sizeUnitUncertain": False,
        "variants": [
            {
                "id": "brp-1",
                "code": code_val,
                "size": kv_specs.get("gallon_drum", "5, 15, 30, 55"),
                "specs": kv_specs,
                "flagNote": "Source Flow value reads '25L / minits' — preserved verbatim for confirmation.",
            }
        ],
        "dataFlags": [
            "Source workbook uses key-value layout with product code in header cell.",
            "Flow field reads '25L / minits' — preserved verbatim; confirm exact unit/spelling.",
        ],
        "updatedAt": "2026-12-03",
    })

    return products


def main() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    img_map, media_library = copy_assets()
    products = parse_all_products(img_map)

    assert len(products) == 20, f"Expected 20 products, got {len(products)}"
    total_variants = sum(len(p["variants"]) for p in products)
    flagged_count = sum(1 for p in products if p["dataFlags"])

    with open(DATA_DIR / "seedCatalog.json", "w", encoding="utf-8") as f:
        json.dump(products, f, indent=2, ensure_ascii=False)

    with open(DATA_DIR / "mediaLibrary.json", "w", encoding="utf-8") as f:
        json.dump(media_library, f, indent=2, ensure_ascii=False)

    print(f"OK: Generated {len(products)} products ({total_variants} total variants, {flagged_count} with data flags)")
    print(f"OK: Copied logo + {len(media_library)} unique product images to {PUBLIC_ASSETS}")


if __name__ == "__main__":
    main()
