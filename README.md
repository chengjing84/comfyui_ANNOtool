# comfyui_ANNOtool

一个放在 ComfyUI 侧边栏里的模型记事本，适合管理 LoRA、UNET 和 Checkpoint 的别名、参数、触发词与常用提示词。

插件还包含一个循环读取 TXT 文件的节点。

## 功能

- 自动读取以下模型目录：
  - `ComfyUI/models/loras`
  - `ComfyUI/models/unet`
  - `ComfyUI/models/checkpoints`
- 按模型类型和实际文件夹层级分类
- 文件夹可以展开和折叠
- 支持搜索模型文件名、别名、触发词和备注
- 可以收藏常用模型
- 可以为模型设置显示别名，不修改实际文件名
- 可以记录模型参数、触发词和备注
- 触发词支持一键复制
- 每个模型可以添加多条提示词，支持展开、折叠、改名、复制和删除
- “其他”页面可以添加多个杂事标签
- 包含 `LoadTextLoop` 循环文本读取节点

## 安装

将仓库克隆到 ComfyUI 的 `custom_nodes` 目录：

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/chengjing84/comfyui_ANNOtool.git
```

安装后重启 ComfyUI。

插件不需要额外安装 Python 依赖。

## 使用方法

### 打开记事本

启动 ComfyUI 后，在左侧边栏点击书本图标，打开“anno记事本”。

顶部标签分为：

- 全部
- LoRA
- UNET
- 大模型
- 其他

### 浏览模型

模型按照磁盘中的真实文件夹显示。例如：

```text
LoRA
├─ sdxl
├─ qwen
└─ qwen2511
```

点击文件夹名称可以展开或折叠。点击模型后进入详情页面。

搜索时，包含匹配模型的文件夹会自动展开。

### 编辑模型资料

每个模型可以填写：

- 显示别名
- 模型参数
- 触发词
- 备注
- 常用提示词

显示别名只用于记事本，不会重命名模型文件。

输入内容后会自动保存，也可以点击“立即保存”。

### 管理提示词

在模型详情页点击“添加提示词”即可新增一条提示词。

每条提示词都有独立标题和内容框。平时可以折叠，需要时再展开。点击“复制”会将该条提示词复制到剪贴板。

### 记录杂事

打开顶部的“其他”标签，然后点击“添加标签”。

每条杂事都有独立标题和内容框，可以展开、折叠、改名或删除。适合记录待办事项、测试结论、工作流说明和临时提示词。

### 循环读取 TXT

在节点菜单中找到：

```text
ANNOtool/文本/ANNO 加载循环文本
```

节点会按文件名顺序读取指定目录中的 `.txt` 文件，并在读取到最后一个文件后从头开始。

## 数据保存位置

所有笔记保存在：

```text
ComfyUI/user/ANNOtool/annotations.json
```

数据不保存在插件目录中，因此更新或重新安装插件不会删除笔记。

建议定期备份 `ComfyUI/user/ANNOtool` 文件夹。

## 升级

进入插件目录后执行：

```bash
git pull
```

更新完成后重启 ComfyUI。如果只修改了前端文件，通常刷新浏览器页面即可。

旧版本保存在插件 `data/annotations.json` 中的笔记，会在首次启动新版插件时自动迁移到 `ComfyUI/user/ANNOtool`。

## 注意事项

- 插件不会修改、移动或重命名模型文件。
- 模型移动到其他目录后会被视为新的模型记录。
- 删除杂事标签或提示词后无法在界面中撤销。
- 上传问题反馈时，不要公开 `ComfyUI/user/ANNOtool/annotations.json`，其中可能包含私人提示词和备注。

## 目录结构

```text
comfyui_ANNOtool/
├─ web/
│  └─ annotool.js
├─ __init__.py
├─ load_text_loop.py
├─ server_routes.py
└─ README.md
```

## 兼容性

当前版本按 ComfyUI `0.26.0` 和前端包 `1.45.19` 开发测试。

## 许可证

发布到 GitHub 前，请根据自己的发布要求添加许可证文件。常见开源项目可以使用 MIT License。
