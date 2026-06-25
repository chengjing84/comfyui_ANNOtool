from .load_text_loop import LoadTextLoop
from . import server_routes  # noqa: F401

WEB_DIRECTORY = "./web"

NODE_CLASS_MAPPINGS = {
    "LoadTextLoop": LoadTextLoop,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "LoadTextLoop": "ANNO 加载循环文本",
}

__all__ = [
    "NODE_CLASS_MAPPINGS",
    "NODE_DISPLAY_NAME_MAPPINGS",
    "WEB_DIRECTORY",
]
