import glob
import os
from pathlib import Path


class LoadTextLoop:
    """Read .txt files from a folder in a repeatable loop."""

    def __init__(self):
        self.file_list = []
        self.index = 0
        self._last_folder = None

    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "folder_path": ("STRING", {"default": "./input/texts"}),
                "reset_on_change": ("BOOLEAN", {"default": True}),
            },
            "optional": {
                "start_index": ("INT", {"default": 0, "min": 0, "max": 9999}),
            },
        }

    RETURN_TYPES = ("STRING", "INT", "STRING")
    RETURN_NAMES = ("text", "index", "filename")
    FUNCTION = "load_next"
    CATEGORY = "ANNOtool/文本"

    def load_next(self, folder_path, reset_on_change, start_index=None):
        folder = Path(folder_path).expanduser().resolve()
        folder_changed = self._last_folder != folder

        if reset_on_change or not self.file_list or folder_changed:
            if folder.is_dir():
                self.file_list = sorted(glob.glob(str(folder / "*.txt")))
                self.index = 0
            else:
                self.file_list = []
            self._last_folder = folder

        if start_index is not None and self.file_list:
            self.index = start_index % len(self.file_list)

        if not self.file_list:
            return ("", 0, "")

        current_file = self.file_list[self.index]
        try:
            with open(current_file, "r", encoding="utf-8-sig") as handle:
                content = handle.read().strip()
        except (OSError, UnicodeError):
            content = ""

        filename = os.path.basename(current_file)
        current_index = self.index
        self.index = (self.index + 1) % len(self.file_list)
        return (content, current_index, filename)
