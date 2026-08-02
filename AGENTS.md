# AGENTS.md

## Build Testing

When you need to build or verify Unreal code changes, use the project build batch file:

```bat
.\Build-UE58.bat
```

Use `--print` when you only need to verify the generated Unreal Build Tool command:

```bat
.\Build-UE58.bat --print
```

The batch file is configured for this project's UE 5.8 install:

```text
D:\Program Files\Epic Games\UE_5.8
```

Do not call another project's build script for FortRogue.
---

## Coding
- 언리얼 기능을 적극 활용하려고 노력하고, 언리얼 기능으로만 구현이 불가능할때 새로운 기능을 만든다.
- 하드코딩 방식이 아니라 가능한 에디터에서 추가 및 수정이 가능한 형태로 작성한다.

## Production Standards

FortRogue를 프로토타입이 아닌 실제 운영을 전제로 한 Unreal Engine 프로젝트로 다룬다.

- 작업 전에 기존 아키텍처, 명명 규칙, 폴더 구조, 참조 방향과 유사 구현을 먼저 확인하고 그 방식에 맞춘다.
- 서로 다른 구현이 가능하면 비용, 유지보수성, 디자이너 작업성, 성능상의 차이를 먼저 밝힌다. 결과가 달라지는 불명확한 요구사항은 임의로 결정하지 않는다.
- Unreal Engine이 제공하는 프레임워크와 수명 주기, 리플렉션, 에셋 시스템을 우선 사용한다. 프로젝트 요구만을 위한 별도 프레임워크나 과도한 추상화는 만들지 않는다.
- 게임 규칙과 상태는 C++ 또는 적절한 데이터/뷰 모델 계층에 두고, Blueprint와 UMG는 조립, 연출, 에디터 튜닝에 집중한다. 단순한 표현 작업까지 불필요하게 C++로 옮기지 않는다.
- C++에서는 UObject 수명과 GC, 소유권, 네트워크 권한, 델리게이트 해제, 비동기 콜백의 유효성을 명확히 처리한다. 매 프레임 실행이 필요하지 않은 로직에 Tick을 사용하지 않는다.
- UMG 위젯 트리는 역할이 드러나는 최소한의 계층으로 구성하고, 반복되는 UI는 재사용 가능한 위젯으로 분리한다. C++ 접근이 필요한 위젯만 이름과 바인딩을 노출한다.
- UI는 가능하면 이벤트 또는 MVVM 기반으로 갱신하고, 매 프레임 폴링과 비용이 큰 Property Binding을 피한다. DPI 스케일, 앵커, 입력 방식, 포커스 전환과 화면 크기 변화도 함께 고려한다.
- 머티리얼 변형은 기존 Master Material과 Material Instance를 우선 사용한다. 반복되는 셰이더 로직에만 Material Function을 사용하고, 런타임 변경이 필요한 경우에만 Dynamic Material Instance를 만든다. 셰이더 복잡도와 permutation 증가를 확인한다.
- 에셋은 프로젝트의 기존 명명 및 폴더 규칙을 따른다. 하드 참조와 소프트 참조는 로딩 시점과 의존성을 기준으로 선택하며, 중복 에셋과 불필요한 상호 참조를 만들지 않는다.
- 요청하지 않은 에셋 이동, 이름 변경, 대규모 폴더 정리는 하지 않는다. 필요한 재구성은 영향 범위와 redirector 처리 계획을 먼저 제시한다.
- 완료 전 변경 종류에 맞게 C++ 빌드, Blueprint/UMG 컴파일과 저장, 에디터 상태, 시각 결과 및 관련 런타임 흐름을 검증한다.

## Unreal Editor MCP

When a request involves modifying Unreal Editor-owned assets or editor state, use the MCP ToolSet before treating the work as complete.

- This includes Blueprint, UMG/WBP, level/map, data asset, project setting, and other editor-side changes.
- First check `FortRogue.uproject` for the relevant enabled plugins instead of assuming the ToolSet is unavailable. For this project, expected plugins include `ModelContextProtocol`, `MCPClientToolset`, `EditorToolset`, `UMGToolSet`, `MVVMToolset`, and other `*Toolset` plugins.
- If the current Codex tool list does not show Unreal MCP tools, do not stop there. Verify whether Unreal's local MCP server is available from the project/editor settings.
- The usual FortRogue endpoint is `http://127.0.0.1:8000/mcp`, based on `Saved/Config/WindowsEditor/EditorPerProjectUserSettings.ini` under `/Script/ModelContextProtocolEngine.ModelContextProtocolSettings` (`ServerPortNumber=8000`, `ServerUrlPath=/mcp`, `bAutoStartServer=True`).
- If the endpoint is not reachable, check whether `UnrealEditor.exe` is running and whether the engine plugins exist under `D:\Program Files\Epic Games\UE_5.8\Engine\Plugins\Experimental\Toolsets`.
- Use `EditorToolset` for editor state, assets, selection, PIE, and screenshots. Use `UMGToolSet` for WBP/UMG structure and widget changes. Use `MVVMToolset` for MVVM/view model related editor work.
- Do not claim editor-side work is done from source search, asset path checks, or a successful build alone.
- Use MCP ToolSet to inspect the relevant editor state, perform the requested editor changes when possible, and verify the result.
- Close the editor, run `.\Build-UE58.bat`, and reopen the project only when reflected C++ changes need to be loaded by the editor: new C++ files/classes, UCLASS/USTRUCT/UENUM/UPROPERTY/UFUNCTION header changes, constructor/CDO default changes, `Build.cs` module changes, or clear stale-class symptoms such as new types/properties missing in the editor or asset saves failing against old class data. This build script targets the project DebugGame editor; when validating newly reflected types after that build, reopen with `UnrealEditor-Win64-DebugGame.exe`.
- For config-only startup settings such as `DefaultEngine.ini` `GameViewportClientClassName`, do not rebuild just for the config change. Restart the editor only if the changed setting is read at engine/editor startup and cannot be applied live.
- Only say MCP ToolSet is unavailable after checking the project plugins, the local MCP endpoint, and the running editor state. If it is still unavailable, explain exactly which check failed before using a fallback such as a commandlet or source-only change.

## Work Checklist

Checklist work is opt-in only.

- Do not create, read, or update `WORK_CHECKLIST.md` unless the user explicitly asks for checklist work.
- Do not add or update checklist entries as a prerequisite for ordinary coding, asset, build, or verification work.
- When the user explicitly asks to create or update checklist entries, only make the requested checklist changes.
- Create `WORK_CHECKLIST.md` only when the user explicitly asks to create a checklist file.
- When the user asks to perform checklist work, inspect the existing `WORK_CHECKLIST.md` and work only from entries already present there. Do not create additional checklist entries during that work.

When explicitly creating or updating checklist entries, group entries by feature name first, then by date.

- Dates use `YY MM DD` format.
- Use this exact entry style:

```md
UI 체크리스트

26 06 21
- 캐릭터 체력바 [v]
- 캐릭터 이동 게이지 [ ]
```

Status meanings:

- `[ ]`: planned or not completed.
- `[v]`: completed and protected from incidental edits.
- `[수정]`: the user explicitly requested changes to a completed item.

Work rules:

- These rules apply only during explicit checklist work.
- If requested checklist work touches an item already marked `[v]`, do not modify it unless the user explicitly asked for that item to be changed.
- When the user explicitly asks to modify a completed checklist item, change that checklist entry to `[수정]` before editing.
- After an explicitly requested checklist item is implemented and verified, mark that existing checklist entry as `[v]`.
- If it is unclear whether a file or code path belongs to a completed checklist item during checklist work, treat it as protected and ask the user before editing.
- Do not create speculative checklist items for work that was not requested.

## Parallel Codex CLI Operations

FortRogue uses a one-agent, one-branch, one-worktree model for parallel Codex CLI work.

- Each Codex CLI session owns exactly one worktree and one branch.
- Shared project rules live in this `AGENTS.md`.
- Role-specific rules live under `.agents/roles/`.
- Runtime task state, command queues, and handoff notes live outside git in `D:\Project\FortRogue-ops`.
- Launch role sessions with `--add-dir D:\Project\FortRogue-ops` so they can read and update the shared operations folder.
- A worker handles one assigned task at a time, records the result, then returns to idle.
- Only the integration/director role merges branches or edits shared operational state broadly.
- Do not let feature workers merge other branches into their worktree unless the director explicitly asks.

## UMG Authoring Rules

- Never create a final UI from scratch without inspecting existing WBP assets.
- Reuse existing common widgets and styles.
- CanvasPanel may only be used for top-level screen placement.
- Prefer layout panels and slot alignment over absolute positions.
- Use project fonts, brushes, colors, and materials.
- Do not invent temporary visual assets.
- Separate layout construction from visual styling.
- Compile after structural changes.
- Validate the result in PIE at 2560x1440.
- Capture and inspect the viewport before declaring completion.
- Check text clipping, overlap, alignment, DPI scaling, and focus navigation.
- Modify no more than three visual issues per validation iteration.

Editor-owned assets are single-owner:

- Only the editor role may modify `Content/**/*.uasset`, `Content/**/*.umap`, UMG/WBP, MVVM assets, Niagara assets, DataAssets, levels, or editor/project settings.
- The texture role may create source images or prompts, but Unreal import and `.uasset` creation belong to the editor role.
- When using Unreal MCP, the running Unreal Editor must have opened the same worktree that the editor role owns, normally `D:\Project\FortRogue-editor\FortRogue.uproject`.
- If the editor is opened from another worktree, stop and reopen the correct `.uproject` before making MCP changes.

<!-- BEGIN VibeUE (v5.0) — generated by VibeUE.GenerateAgentConfig; re-run to refresh -->
# VibeUE — AI agent guide (Unreal Engine 5.8)

VibeUE **extends Unreal 5.8's native AI toolset system** — its services, tools, and skills register
into the engine's `ToolsetRegistry` and are reachable through the MCP tools you already have.

**ALWAYS use the MCP tools / Python API for Unreal operations — NEVER read `.uasset` files from disk.**

---

## 1. The efficient interaction model (read this first)

There are two ways to act on the editor. Pick the cheap one:

- **`execute_python_code` — your workhorse.** Runs an arbitrary Python script in the editor in **one
  round-trip**. Every VibeUE service is exposed to Python (`unreal.BlueprintService.build_graph(...)`)
  and sits next to the whole native `unreal.*` API in the same script. **Batch aggressively** — do a
  whole multi-step task (create + edit + compile + verify) in a single call, and `print()` only what
  you need back.
- **`call_tool` — one tool per round-trip.** Genuinely needed only for **skills**
  (`AgentSkillToolset`) and for the few Epic tools whose **result the MCP layer must surface for
  you** (image returns like `CaptureViewport`). **Everything else from Epic's engine toolsets is
  also reachable from inside `execute_python_code`** via `unreal.ToolsetRegistry.execute_tool(...)`
  (see §2), so batch engine-toolset calls with your Python instead of spending a round-trip. Don't
  use `call_tool` for work `execute_python_code` can batch.

**Speed + tokens:** **avoid `describe_toolset` as a habit** — it dumps the full JSON schema of every
tool in a toolset (the most token-heavy thing here); reach for a **skill** plus a narrow
`discover_python_class('unreal.BlueprintService', method_filter='variable')` instead.

---

## 2. Tool roster — what's where

**VibeUE MCP tools (call directly):**
- `execute_python_code` — run Python (must start with `import unreal`). The workhorse.
- `discover_python_module` / `discover_python_class` / `discover_python_function` — inspect the API
  (use `unreal` lowercase; narrow with `name_filter` / `method_filter`).
- `list_python_subsystems` — list editor subsystems.
- `deep_research` — web search / page fetch / geocode (see §5).
- `terrain_data` — real-world heightmaps + water splines (see §5).

**VibeUE services (call from Python inside `execute_python_code`):** `unreal.<Name>Service.<method>()`
— Blueprint, BlueprintGraph (via BlueprintService), Material(+Node), Widget, Skeleton, AnimSequence,
AnimMontage, AnimGraph, Landscape(+Material), Foliage, MetaSound, SoundCue, Niagara(+Emitter,
+ScratchPad), StateTree, Input, EnumStruct, UVMapping, RuntimeVirtualTexture, MapBlockout,
GameplayTag, Viewport, Actor, Engine/ProjectSettings, **Performance** (`unreal.PerformanceService.frame_timing()`).
These overlap-trimmed services keep only what the engine lacks — for plain asset/actor/blueprint
basics the engine's own tools may be simpler (below).

**Calling Epic's engine toolsets from Python (`execute_tool`).** Epic's engine toolset *classes*
exist as `unreal.*` (e.g. `unreal.EditorAppToolset`) but their AICallable functions are **not**
exposed as Python methods — `unreal.EditorAppToolset.get_selected_assets()` fails. Invoke them
through the registry instead (same dispatch `call_tool` uses, but in-process and batchable):
```python
import unreal, json
res = unreal.ToolsetRegistry.execute_tool(
    "EditorToolset.EditorAppToolset",   # registered (namespaced) toolset name
    "GetSelectedAssets",                # tool name
    "{}")                               # args as a JSON string
assert res.is_complete and not res.error, res.error
out = json.loads(res.get_value_as_json_string())     # -> {"returnValue": ...}
```
Discover exact names/schemas from Python: `unreal.ToolsetRegistry.get_all_toolset_json_schemas()`
(all of them) or `get_toolset_json_schema("EditorToolset.EditorAppToolset")` (one). Names are
namespaced — `EditorToolset.EditorAppToolset`, `NiagaraToolsets.NiagaraToolset_System`, etc. (a bare
`"EditorAppToolset"` returns "Toolset not found"). Note `execute_tool` returns an **async** result:
the editor tools above complete synchronously (`is_complete=True`), but for a long-running tool check
`is_complete` / bind `on_completed` rather than assuming `value` is ready.

**Use the engine's native tools for these (VibeUE intentionally doesn't duplicate them):**
- **Assets** (find / save / move / delete / duplicate / metadata): native Python
  `unreal.EditorAssetLibrary` / `EditorAssetSubsystem` inside `execute_python_code` (batchable), or
  Epic's `AssetTools` toolset (via `execute_tool` in-Python, or `call_tool`).
- **Screenshots / vision**: Epic's `EditorAppToolset` — `CaptureViewport` (returns a PNG, and can
  overlay a world grid + actor labels), `CaptureEditorImage`, `CaptureAssetImage`. **Use `call_tool`
  for these** so the MCP layer surfaces the image for you to view (`execute_tool` would only hand
  back a base64 string).
- **PIE**: `EditorAppToolset.StartPIE` / `StopPIE` / `IsPIERunning` — batchable via `execute_tool`
  (`"EditorToolset.EditorAppToolset"`), or `call_tool`.
- **Logs**: `LogsToolset.GetLogEntries` — via `execute_tool` or `call_tool` (or read the `.log` file).
- **DataTables / DataAssets / enum-struct basics**: Epic's `DataTableTools` / `DataAssetTools` /
  `ObjectTools` (via `execute_tool` or `call_tool`). (VibeUE keeps only `EnumStructService` for
  create/edit of user enums & structs.)

---

## 3. Skills — native `AgentSkill` (lazy domain knowledge)

VibeUE's ~88 skill packs are registered as Unreal **AgentSkills** and served by the engine's
`AgentSkillToolset`. Skills tell you **what to do and why**; they do **not** replace discovery of exact
signatures.

**Discover + load (both are `call_tool` on `ToolsetRegistry.AgentSkillToolset`):**
```
call_tool(tool_name="ListSkills", toolset_name="ToolsetRegistry.AgentSkillToolset")
  → { "/VibeUE/Python/init_unreal_PY.VibeUE_blueprints": "Create and modify Blueprint assets…", … }

call_tool(tool_name="GetSkills", toolset_name="ToolsetRegistry.AgentSkillToolset",
          arguments={"skillPaths": ["/VibeUE/Python/init_unreal_PY.VibeUE_blueprints"]})
  → full markdown for that pack
```
- `ListSkills` returns **summaries only** (cheap) — call it once per session to see what exists. VibeUE
  packs are `/VibeUE/Python/init_unreal_PY.VibeUE_<name>`; the engine's own skills appear alongside.
- `GetSkills` returns full instructions **lazily** — request only the packs you need.
- **Sub-docs are their own skill entries** (e.g. `…VibeUE_blueprint_graphs__build_graph`,
  `…VibeUE_state_trees__api_reference`) — load them by path the same way; no `skill/section` argument.

**When to load a skill:** the user names a domain ("create a blueprint", "build a state tree"), or you
hit a non-obvious workflow. Then: read the pack → `discover_python_class` the classes it names → write
the Python. Don't reload a pack you already loaded this session.

---

## 4. Python basics

```python
import unreal  # lowercase

# Editor subsystems:
sub = unreal.get_editor_subsystem(unreal.LevelEditorSubsystem)

# VibeUE services are static classes, called directly:
info = unreal.BlueprintService.get_blueprint_info("/Game/MyBP")

# Batch a whole task in ONE execute_python_code call, printing evidence as you go.
# Blueprint create / variables / compile are ENGINE-side (native libs + BlueprintTools toolset),
# NOT BlueprintService (it owns graphs/components/timelines — see discover_python_class):
import json
factory = unreal.BlueprintFactory(); factory.set_editor_property("ParentClass", unreal.Actor)
bp = unreal.AssetToolsHelpers.get_asset_tools().create_asset("BP_Enemy", "/Game/Blueprints", unreal.Blueprint, factory); print("CREATED:", bp)
unreal.ToolsetRegistry.execute_tool("editor_toolset.toolsets.blueprint.BlueprintTools", "add_variable",
    json.dumps({"blueprint": {"refPath": "/Game/Blueprints/BP_Enemy.BP_Enemy"},   # refPath = full object path
                "name": "Health", "type_name": "float"})); print("ADDED: Health")
unreal.BlueprintEditorLibrary.compile_blueprint(bp); print("COMPILED: BP_Enemy")
```

---

## 5. When to use `deep_research` and `terrain_data`

**`deep_research`** — when you need information that isn't in the editor:
- `action="search"` / `action="fetch_page"` — research a UE topic, API, or technique before writing code.
- `action="geocode"` / `action="reverse_geocode"` — turn a place name into lat/lng (feeds `terrain_data`).

**`terrain_data`** — when the user wants terrain from a **real-world location**:
- `preview_elevation` → use the suggested `base_level`/`height_scale` → `generate_heightmap`
  (`resolution` MUST match the landscape) → import via `unreal.LandscapeService` → `get_water_features`
  for rivers/lakes.

**The real-world-terrain chain:** `deep_research(geocode "Mount Fuji")` → `terrain_data(generate_heightmap, lng/lat)`
→ `LandscapeService` import → `terrain_data(get_water_features)` → landscape splines. Load the
`terrain-data` and `landscape` skills for the resolution formulas and water workflow.

---

## 6. See what you built (screenshots)

After any **visible** change, capture and actually look before claiming success:
```
call_tool(tool_name="CaptureViewport", toolset_name="EditorToolset.EditorAppToolset")
```
It returns a PNG (base64) and can overlay a world-space grid + actor labels for spatial awareness. For
a running game, `StartPIE` first. **Open/read the image, judge it against the request, fix, re-capture.**

---

## 7. Diagnose performance

`PerformanceService` is VibeUE's net-new capability (the engine has no perf tooling). **STEP 0 is
always CPU-bound vs GPU-bound** — optimising the GPU does nothing on a CPU-bound frame:
```python
import unreal, json
print(unreal.PerformanceService.frame_timing())            # game/render/gpu ms + bound verdict — RUN FIRST
unreal.PerformanceService.start_trace("cap", "")           # Unreal Insights trace
# … reproduce the workload (ideally under PIE / standalone) …
unreal.PerformanceService.stop_trace()
print(unreal.PerformanceService.analyse("both", ""))       # frame stats + worst frames + log hitches
```
Load the `profiling` and `frame-rate` skills for the full drill-down.

---

## 8. Build & launch

When asked to rebuild / relaunch / test, use the project script — not manual `Build.bat`/editor commands:
- `./Plugins/VibeUE/BuildAndLaunchGame.ps1` (stops the editor, builds, relaunches).
- `-StrictRebuild` for a full plugin recompile under warnings-as-errors; `-Clean` to wipe artifacts;
  `-SkipBuild` to relaunch only.
- On Linux or macOS: `./Plugins/VibeUE/BuildAndLaunchGame.sh --engine /path/to/UE5`.
  Use `--strict-rebuild`, `--clean`, or `--skip-build` for the corresponding operations.

---

## 9. Critical rules (evergreen)

- **Log every change for rollback.** Python has no auto-rollback — `print("CREATED:/ADDED:/MODIFIED:/DELETED:", path)`
  after each op so a mid-script failure can be undone.
- **Idempotent: check before create.** Use the service `*_exists()` (or `unreal.EditorAssetLibrary.does_asset_exist`)
  before creating, to avoid duplicates.
- **Compile after structure changes.** `unreal.BlueprintEditorLibrary.compile_blueprint(unreal.EditorAssetLibrary.load_asset(path))`
  after adding variables/functions/components (there is no `BlueprintService.compile_blueprint`;
  `build_graph`'s compile flag also works for graph edits).
- **Verify success with evidence.** For Blueprint/Widget/Material/AnimGraph/StateTree edits, a successful
  tool call isn't proof — re-read the asset (`get_nodes_in_graph`, `get_connections`, compile result)
  and report brief evidence.
- **Non-destructive.** Never remove-and-recreate to change a value, clear data to make a write succeed,
  or replace a whole object to change one field. Discover the supported setter; if none exists, report
  the gap. (StateTree reparenting: `move_state`, never remove+add.)
- **Loop prevention.** Track *outcomes*. Never repeat the same call with the same args >2× when output
  is unchanged; after 2 failed attempts at a goal, stop and report — don't try a 3rd variation.
- **Never** use modal dialogs, `input()`, blocking ops, long `time.sleep()`, or infinite loops.
- **Full asset paths** (`/Game/Blueprints/BP_Name`). **Colors are 0.0–1.0** (`{"R":1.0,"G":0.5,"B":0.0,"A":1.0}`).
- **`unreal.EditorLevelLibrary` is deprecated** — use `EditorActorSubsystem` (`get_all_level_actors()`
  + `isinstance` filtering; `get_all_level_actors_of_class` does not exist).

---

## 10. Communication & working style

- **Be concise** — this is an IDE tool. Before each tool call, one sentence on what/why; after, 1–2 on
  the result. Execute multi-step tasks straight through — don't pause for "continue".
- **Discover before you call.** Method signatures come from `discover_python_class`, not memory or skill
  prose. Skills say *which* class and *why*; discovery gives the exact call shape.
- **Commit at milestones** if the project is a git repo, so a bad experiment reverts cleanly.
- **Living gotchas:** when you solve a real problem, append a one-line gotcha+fix to this file so the
  next session doesn't relearn it.
<!-- END VibeUE -->
