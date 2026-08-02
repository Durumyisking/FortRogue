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
