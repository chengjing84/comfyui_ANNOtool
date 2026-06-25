import json
import os
import shutil
import threading
import uuid
from pathlib import Path

from aiohttp import web
from server import PromptServer

try:
    import folder_paths
except ImportError:
    folder_paths = None


PLUGIN_DIR = Path(__file__).resolve().parent
LEGACY_DATABASE_PATH = PLUGIN_DIR / "data" / "annotations.json"
if folder_paths is not None:
    DATA_DIR = Path(folder_paths.get_user_directory()) / "ANNOtool"
else:
    DATA_DIR = PLUGIN_DIR.parents[1] / "user" / "ANNOtool"
DATABASE_PATH = DATA_DIR / "annotations.json"
MODEL_EXTENSIONS = {".safetensors", ".ckpt", ".pt", ".pth", ".bin", ".gguf"}
DATABASE_LOCK = threading.RLock()


def _model_roots():
    if folder_paths is not None:
        models_dir = Path(folder_paths.models_dir)
    else:
        models_dir = PLUGIN_DIR.parents[1] / "models"
    return {
        "loras": models_dir / "loras",
        "unet": models_dir / "unet",
        "checkpoints": models_dir / "checkpoints",
    }


def _empty_database():
    return {"version": 2, "models": {}, "misc": {"text": ""}}


def _ensure_database_location():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if DATABASE_PATH.exists() or not LEGACY_DATABASE_PATH.exists():
        return
    try:
        shutil.copy2(LEGACY_DATABASE_PATH, DATABASE_PATH)
    except OSError:
        pass


def _load_database():
    with DATABASE_LOCK:
        _ensure_database_location()
        if not DATABASE_PATH.exists():
            return _empty_database()
        try:
            with DATABASE_PATH.open("r", encoding="utf-8") as handle:
                data = json.load(handle)
        except (OSError, json.JSONDecodeError):
            return _empty_database()
        if not isinstance(data, dict) or not isinstance(data.get("models"), dict):
            return _empty_database()
        data["version"] = 2
        if not isinstance(data.get("misc"), dict):
            data["misc"] = {"text": ""}
        return data


def _write_database(data):
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    temp_path = DATABASE_PATH.with_suffix(f".{uuid.uuid4().hex}.tmp")
    with DATABASE_LOCK:
        with temp_path.open("w", encoding="utf-8", newline="\n") as handle:
            json.dump(data, handle, ensure_ascii=False, indent=2)
            handle.write("\n")
        os.replace(temp_path, DATABASE_PATH)


def _model_id(category, relative_path):
    return f"{category}:{relative_path.replace(chr(92), '/')}"


def _scan_models():
    records = []
    roots = _model_roots()
    for category, root in roots.items():
        if not root.is_dir():
            continue
        try:
            paths = sorted(
                (
                    path
                    for path in root.rglob("*")
                    if path.is_file() and path.suffix.lower() in MODEL_EXTENSIONS
                ),
                key=lambda path: str(path).lower(),
            )
        except OSError:
            continue
        for path in paths:
            try:
                stat = path.stat()
                relative = path.relative_to(root).as_posix()
            except (OSError, ValueError):
                continue
            parent = Path(relative).parent.as_posix()
            records.append(
                {
                    "id": _model_id(category, relative),
                    "category": category,
                    "relative_path": relative,
                    "folder": "" if parent == "." else parent,
                    "filename": path.name,
                    "stem": path.stem,
                    "extension": path.suffix.lower(),
                    "size": stat.st_size,
                    "modified": int(stat.st_mtime),
                }
            )
    return records, roots


def _clean_string(value, maximum):
    return value[:maximum] if isinstance(value, str) else ""


def _clean_prompts(value):
    if not isinstance(value, list):
        return []
    prompts = []
    for item in value[:200]:
        if not isinstance(item, dict):
            continue
        prompts.append(
            {
                "id": _clean_string(item.get("id"), 80) or uuid.uuid4().hex,
                "title": _clean_string(item.get("title"), 200),
                "text": _clean_string(item.get("text"), 50000),
                "collapsed": bool(item.get("collapsed", True)),
            }
        )
    return prompts


def _clean_annotation(value):
    value = value if isinstance(value, dict) else {}
    return {
        "alias": _clean_string(value.get("alias"), 300),
        "parameters": _clean_string(value.get("parameters"), 20000),
        "triggers": _clean_string(value.get("triggers"), 20000),
        "notes": _clean_string(value.get("notes"), 50000),
        "favorite": bool(value.get("favorite", False)),
        "prompts": _clean_prompts(value.get("prompts")),
    }


@PromptServer.instance.routes.get("/annotool/models")
async def annotool_models(_request):
    models, roots = _scan_models()
    database = _load_database()
    annotations = database.get("models", {})
    payload = [
        {**model, "annotation": _clean_annotation(annotations.get(model["id"]))}
        for model in models
    ]
    return web.json_response(
        {
            "models": payload,
            "roots": {name: str(path) for name, path in roots.items()},
            "counts": {
                category: sum(1 for model in models if model["category"] == category)
                for category in roots
            },
            "misc": {
                "text": _clean_string(database.get("misc", {}).get("text"), 500000)
            },
        }
    )


@PromptServer.instance.routes.put("/annotool/annotation")
async def annotool_save_annotation(request):
    try:
        body = await request.json()
    except Exception:
        return web.json_response({"ok": False, "error": "JSON 格式无效"}, status=400)

    model_id = body.get("id")
    if not isinstance(model_id, str) or len(model_id) > 2000:
        return web.json_response({"ok": False, "error": "模型 ID 无效"}, status=400)

    models, _roots = _scan_models()
    if model_id not in {model["id"] for model in models}:
        return web.json_response(
            {"ok": False, "error": "模型不存在或已被移动"}, status=404
        )

    annotation = _clean_annotation(body.get("annotation"))
    database = _load_database()
    database["models"][model_id] = annotation
    try:
        _write_database(database)
    except OSError as error:
        return web.json_response(
            {"ok": False, "error": f"保存失败: {error}"}, status=500
        )
    return web.json_response({"ok": True, "annotation": annotation})


@PromptServer.instance.routes.put("/annotool/misc")
async def annotool_save_misc(request):
    try:
        body = await request.json()
    except Exception:
        return web.json_response({"ok": False, "error": "JSON 格式无效"}, status=400)

    text = _clean_string(body.get("text"), 500000)
    database = _load_database()
    database["misc"] = {"text": text}
    try:
        _write_database(database)
    except OSError as error:
        return web.json_response(
            {"ok": False, "error": f"保存失败: {error}"}, status=500
        )
    return web.json_response({"ok": True, "misc": {"text": text}})


@PromptServer.instance.routes.get("/annotool/health")
async def annotool_health(_request):
    models, roots = _scan_models()
    _ensure_database_location()
    return web.json_response(
        {
            "ok": True,
            "models": len(models),
            "database": str(DATABASE_PATH),
            "roots": {name: str(path) for name, path in roots.items()},
        }
    )


print("[comfyui_ANNOtool] routes registered: /annotool/models")
