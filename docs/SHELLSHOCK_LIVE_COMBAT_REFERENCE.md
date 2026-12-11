# ShellShock Live 전투 시스템·이펙트 레퍼런스

**Steam판 · 조사 기준일 2026-12-10**

나무위키 ShellShock Live 문서의 아이템·장애물·레벨업·무기 항목을 기준으로 조사하고 개발자 패치 공지와 커뮤니티 위키를 대조했다. 나무위키 본문은 직접 열리지 않아 앞서 조회한 미러에서 항목을 확인했다. 미러에 적힌 초기 규칙과 후속 패치에서 달라진 규칙은 따로 표시한다. 개별 탄의 수치나 충돌 상수는 공개 자료에서 확인되는 범위까지만 기록했다. [나무위키 문서 미러](https://www.namu.moe/w/ShellShock%20Live) · [Steam 공식 공지](https://steamcommunity.com/app/326460/announcements/)

## 1. 아이템

### 필드에서 맞혀 얻는 효과

- **회복·보급 상자.** 탄으로 상자를 맞히면 장갑, 탄약, 사용 아이템 같은 자원이 나올 수 있다. 상자 획득과 보유 아이템 사용은 각각 포탄 접촉과 자기 차례의 선택으로 일어난다. 장기 경기 보급과 사용형 Supply Drop도 구분된다. [나무위키 문서 미러](https://www.namu.moe/w/ShellShock%20Live) · [게임플레이 기록](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)
- **경로상의 배율과 텔레포트.** ×2·×3은 발사된 탄의 경로에서 얻는 피해 배율이다. ×3은 v1.0에서 추가된 더 작은 표적이다. 필드 텔레포트는 적중 시 위치 이동을 일으키고, 보유형 Teleport는 선택해서 쓰는 방식이다. [나무위키 문서 미러](https://www.namu.moe/w/ShellShock%20Live) · [v1.0 개발자 공지](https://steamdb.info/patchnotes/5063451/)

### 보유 후 사용하는 효과

| 아이템 | 원작에서 확인되는 기능 |
| --- | --- |
| Jet Pack | 지정한 반경 안으로 이동한다. 경사와 지형에 가로막힌 위치를 벗어나는 데 쓴다. |
| Teleport | 탱크를 무작위 위치로 옮긴다. |
| Tracer | 사용 시점 조준의 예상 경로를 잠시 보여준다. 위키 기준 바람은 반영하고 포털·범퍼와 다중 탄의 개별 경로는 표시하지 않는다. |
| Supply Drop | 사용할 무기를 보급받는다. 아이템 단계에 따라 보급 수나 품질이 달라질 수 있다. |

| 아이템 | 원작에서 확인되는 기능 |
| --- | --- |
| EMP Blast | 범위 안 적의 이동을 제한하고 저장된 조준을 교란한다. |
| Shield | 일반 투사체를 반사하거나 차단하는 방어막이다. Sniper, Driller 등 관통 예외는 v1.0 패치에 명시돼 있다. |
| Overcharge | 발사 대신 이번 턴을 써서 다음 발 피해를 높인다. 기본값은 v1.0에서 **+25%**로 발표됐다. |
| Fortify | 발사 대신 이번 턴을 써서 다음 턴 받는 피해를 줄인다. 기본값은 v1.0에서 **−25%**로 발표됐다. |

Overcharge와 Fortify는 반복 사용 가능하고 효과가 같은 방식으로 중첩되지는 않는다. v1.1부터 두 항목이 상자 목록에서 제외됐다. 아이템 사용 횟수와 단계별 강화 수치는 오래된 가이드와 후속 위키가 다르게 적은 항목이 있어 현재값으로 확정하지 않았다. Shield가 막는 탄의 전체 목록과 단계별 예외도 같은 이유로 확정하지 않는다. [v1.0 아이템·Shield 공식 공지](https://steamdb.info/patchnotes/5063451/) · [v1.1 상자 변경](https://steamcommunity.com/app/326460/announcements/) · [아이템 위키](https://shellshocklive.fandom.com/wiki/Items) · [초기 아이템 레벨 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=755738860)

## 2. 장애물과 지형

| 원작 요소 | 관찰된 규칙 |
| --- | --- |
| 막대 범퍼 | 긴 막대의 접촉면을 기준으로 탄의 진행 방향이 바뀐다. 위치와 기울기가 직접 포격을 막거나 우회 경로를 만든다. |
| 원형 범퍼 | 표면의 접촉 위치에 따라 반사 방향이 달라진다. 포탄을 막는 곳과 폭발 반경이 닿는 곳은 서로 다를 수 있다. |
| 포털 | 한 쌍의 입구와 출구 사이로 탄을 옮긴다. 미러에는 속도와 진행 방향을 유지한다고 기록돼 있다. v1.1부터 쌍을 구분하는 번호가 붙었다. |
| 전장 블랙홀 | 영향권에 들어오는 탄을 끌어 궤적을 휘게 하고 중심에 도달한 탄을 없앤다는 관찰 기록이 있다. 착탄 후 효과를 만드는 Black Hole 무기와 구분한다. |

지형은 실제 탄도 장애물이다. 포격으로 파인 자리는 다음 탄의 충돌 위치와 탱크의 엄폐를 바꾼다. 지진은 장기 경기에서 높낮이를 재형성하는 사건으로 기록돼 있으며 정확한 현재 발동 주기는 확인되지 않았다. 원작 사격장에는 지형, 장애물과 적을 배치하고 바로 시험하는 Scenario Editor가 v1.0에서 추가됐다. [나무위키 미러의 장애물 절](https://www.namu.moe/w/ShellShock%20Live#s-2.3) · [원작의 파괴 가능 지형](https://www.shellshocklive.com/) · [Scenario Editor 공식 설명](https://steamdb.info/patchnotes/5063451/) · [포털 번호 변경](https://steamcommunity.com/app/326460/announcements/)

## 3. 무기

**무기 계열 해금 → 경기에서 지급 → 탄종 선택·사용 → 무기 XP → 같은 계열의 상위 티어** 순서다. 기본 지급, 계정 레벨, Star Badge, 캠페인 세트, 도전과제, Gear Shop이 계열의 해금 경로다. 계정이 해금한 무기와 그 경기에서 실제로 받은 탄약은 서로 다른 목록이다. 정확한 계열·티어 이름과 해금 그룹은 기존 카탈로그에서 조회할 수 있다. [나무위키 미러의 무기 절](https://www.namu.moe/w/ShellShock%20Live#s-2.5) · [원작 무기 일람](https://shellshocklive.fandom.com/wiki/Weapons) · [저장소 무기 카탈로그](SHELLSHOCK_LIVE_REFERENCE.md)

- **기본 포물선.** Shot 계열은 단발 착탄을 기준으로 피해와 폭발 반경을 비교하는 계열이다.
- **한 번에 여러 발·비행 중 분열.** Three-Ball은 여러 탄을 발사한다. Splitter 계열은 날아가는 탄이 하위 탄으로 나뉘므로 첫 궤적과 최종 탄착이 다르다.
- **도탄·구름.** One-Bounce 계열의 상위 티어는 폭발 전 반사 횟수가 바뀐다. Roller 계열은 접지 후 지형을 따라 움직이므로 첫 착탄 위치와 피해 위치가 다를 수 있다.
- **굴착·축성·지형 보존.** Digger는 지형을 파서 다음 사선을 바꾼다. Flattener 계열은 표면 형상을 바꾸고, Ghost Bomb처럼 범위 피해를 내도 지형을 파지 않는 무기도 있다.
- **정점·착탄 후 별도 공격.** Payload는 처음 날아가는 탄과 정점의 낙하탄이 다른 피해 사건이다. 원작 위키의 첫 티어 예시는 본탄 10, 낙하탄 60 피해이며 계정 50레벨에서 해금된다. 이 값은 FortRogue 테스트 무기의 수치와 별개다. [Payload 개별 자료](https://shellshocklive.fandom.com/wiki/Payload)
- **지원·상태 변화.** v1.1에는 회복, 흡혈, 조준 행동 교란 같은 무기군이 추가됐다. v1.1.1의 Charge·Points 회복 무기 제외는 대전 규칙 자료에 해당한다. [v1.1·v1.1.1 공식 공지](https://steamcommunity.com/app/326460/announcements/)

## 4. 레벨업

**계정 XP와 무기 XP를 따로 누적한다.** 계정 XP는 1~100레벨과 계정 해금·업그레이드 토큰의 기준이다. 무기 XP는 해당 무기 계열의 티어를 개방한다. 동일한 피해 사건이라도 XP는 무기·대상·경기 설정의 영향을 받으며 화면에 표시된 총피해를 그대로 XP로 환산할 수 없다. 캠페인도 XP와 일부 무기의 해금 경로다. [XP 목록](https://shellshocklive.fandom.com/wiki/XP) · [무기 XP 관측](https://steamcommunity.com/sharedfiles/filedetails/?id=2965169515) · [캠페인 진행 기록](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)

위키의 토큰 규칙은 레벨업당 **1개**, 계정 100레벨 도달 시 **2개**, 재분배 **7일 간격**이다. 토큰은 네 성장 축 사이에 배분한다. [나무위키 미러의 레벨업 절](https://www.namu.moe/w/ShellShock%20Live#s-2.4) · [업그레이드 위키](https://shellshocklive.fandom.com/wiki/Upgrades)

| 축 | 기본 효과 | 스킬의 효과 |
| --- | --- | --- |
| Chassis | 시작 HP에 비례한 추가 장갑. 위키 최대 40% | 턴마다 5% 확률로 장갑 5, HP 5 또는 양쪽 5 회복 |
| Track | 경사 주행 능력 향상 | 연료·연비를 통해 실질 이동 여유 +10, +20, +30 |
| Gun | 치명타 확률. 위키 최대 20% | 치명타 피해 기본 1.5배에 +0.10배, +0.15배, +0.25배를 더해 최대 2.0배 |
| Luck | 시작 탄·상자의 상위 티어와 보상에 관여 | 장갑 보상 상향, 사용 아이템 확률 증가, 근처 상자 회수 기회 |

v1.0 공식 Star Badge는 누적 XP **100만 / 150만 / 250만 / 500만 / 1,000만**에서 각각 1~5개를 준다. 배지가 붙어도 무기 티어는 해당 계열의 무기 XP로 별도 해금된다. 회복 스킬의 중첩 내부 계산과 Luck의 배정 확률은 확인되지 않았다. [Star Badge 공식 패치 노트](https://steamdb.info/patchnotes/5063451/) · [업그레이드 위키](https://shellshocklive.fandom.com/wiki/Upgrades)

## 5. 공식 영상에서 확인한 전투 피드백

- **00:25 전후.** 탄두가 끝에서 밝게 빛나고 뒤로 가는 잔상이 이어진다. 이 장면에서 중력장의 검은 중심, 밝은 청색 나선, 옅은 외곽선과 직선 광선의 코어를 확인할 수 있다. [kChamp 공식 트레일러 00:25](https://www.youtube.com/watch?v=tZytNrNvQhU&t=25s)
- **00:48 전후.** 폭발의 중심과 위쪽으로 흩날리는 파편이 구별된다. 밝은 지면의 파인 윤곽이 크게 남아 탱크 위치와 엄폐가 어떻게 바뀌었는지 읽힌다. 화면의 원형 광륜은 지형 경계와 다른 색으로 분리된다. [kChamp 공식 트레일러 00:48](https://www.youtube.com/watch?v=tZytNrNvQhU&t=48s)

FortRogue에서는 착탄 섬광, 짧게 퍼지는 파동과 파편, 떠오르는 피해 숫자, 지속되는 지형 변화를 순서대로 읽을 수 있게 자체 벡터 이펙트로 구현한다. 영상의 숫자 형태, 그래픽과 화면 배치는 FortRogue의 아트 지침에 맞게 새로 제작한다. [FortRogue 아트 디렉션](ART_DIRECTION.md)

## 6. 현재 실험실에서 검증할 수 있는 범위

- 기본탄·산개탄·중포탄의 탄 수, 피해, 폭발 반경 차이와 자체 Perk 3종·아이템 3종의 변화.
- 더미, 막대·원형 범퍼, 쌍포털 배치와 지우기. 지형은 올리기·깎기 브러시로 편집한다. 현재 지형은 표면 높이로 표현하므로 터널이나 떠 있는 지형은 별도 시스템이 필요하다.
- 직격·폭발 피해, 피해 숫자, 더미 HP와 착탄 후 달라진 지형 충돌. 실험실은 선택과 재시험을 위한 수치를 쓰며, 계정 XP와 영구 해금 규칙은 위 원작 자료에서 설명한다.

## 7. HTML 이펙트 레퍼런스

FortRogue의 [HTML](../index.html)에서 **기타 → 무기별 시안**을 열면 [무기 카탈로그](SHELLSHOCK_LIVE_REFERENCE.md)에 있는 165개 계열의 442개 무기를 이름과 계열로 검색하고, 티어별 애니메이션을 재생할 수 있다. 산탄의 발사 수, 도탄의 반사 횟수, 분열 시점, 지형 변화 등 확인할 수 있는 특징을 적용했다. 개별 수치나 타이밍을 확인하지 못한 무기는 계열 특성에 맞춰 시연용 값으로 구성했다. [원작 무기 목록](https://shellshocklive.fandom.com/wiki/Weapons) · [한국어 무기 해설](https://d.namu.moe/w/ShellShock%20Live#s-2.5) · [무기 시연 영상 모음](https://www.youtube.com/playlist?list=PLAOXH4pGO3TajRR8rbS4o01AMyOptjyXQ)

**공통 연출**에는 조준 궤적, 직격과 피해 숫자, 방어막, 지형 장애물 등 36개 장면이 있다. 장면마다 대표 프레임이 표시되며, 재생하거나 타임라인을 움직여 효과의 순서와 지형에 남는 변화를 확인할 수 있다.

- 포구에서 이어지는 점과 굵기 차이로 탄의 진행을 읽는다. 분열이나 반사 장면에서는 방향이 바뀌는 지점을 짧게 강조한다. [Steam 공식 스크린샷](https://store.steampowered.com/app/326460/ShellShock_Live/) · [무기 목록](https://shellshocklive.fandom.com/wiki/Weapons)
- 착탄은 짧은 섬광과 팽창 파동으로 표시한다. 큰 폭발 뒤에는 분화구의 경계를 남기고, 직격 숫자는 폭발 중심 위로 올린다. [공식 트레일러 00:25](https://www.youtube.com/watch?v=tZytNrNvQhU&t=25s) · [공식 트레일러 00:48](https://www.youtube.com/watch?v=tZytNrNvQhU&t=48s)
- 방어막, 회복, 과충전은 장면마다 실루엣과 움직임을 달리한다. 회복량은 오라 위에 표시하고, 과충전은 발사 전에 포구로 빛을 모은다. [아이템 위키](https://shellshocklive.fandom.com/wiki/Items) · [v1.1 플레이 영상](https://steamcommunity.com/sharedfiles/filedetails/?id=3031134514)

v1.1 플레이 영상에서 회복 오라를 시험하는 구간과 탄이 범퍼, 포털, 블랙홀에 닿는 구간은 해당 시안 아래에서 바로 열 수 있다. [회복 오라 00:14](https://www.youtube.com/watch?v=2-dER8hyKi4&t=14s) · [범퍼 11:01](https://www.youtube.com/watch?v=2-dER8hyKi4&t=661s) · [포털 11:10](https://www.youtube.com/watch?v=2-dER8hyKi4&t=670s) · [블랙홀 11:22](https://www.youtube.com/watch?v=2-dER8hyKi4&t=682s)

무기 이름, 계열별 형태와 티어 차이는 [무기 시안 데이터](../game/shellshock-reference-data.js)에, 애니메이션과 무기별 연결 출처는 [무기 시안 렌더러](../game/shellshock-reference-effects.js)에 저장한다. v1.1 추가 무기 24종에는 사격장 영상의 시작 시점을 연결했다. 공통 연출과 연결 출처는 [공통 미리보기 코드](../game/vfx-reference.js)에 있다. 각 장면은 FortRogue의 네온 벡터 스타일로 제작했다. [v1.1 사격장 영상 목차](https://steamcommunity.com/sharedfiles/filedetails/?id=3031134514)

비교 화면에는 선택한 시안과 원작 영상을 나란히 표시한다. 무기 418종(157개 계열)은 티어가 영상 제목에 명시된 계열별 사격 영상과, v1.1 무기 24종은 해당 무기가 나오는 시작 시점과 연결된다. 공통 연출은 대응하는 사격 영상이나 공식 트레일러를 연결한다. YouTube 삽입 영상은 [FortRogue.bat](../FortRogue.bat)으로 실행한 페이지에서 열 수 있다. [157개 계열 사격 재생목록](https://www.youtube.com/playlist?list=PLRL2wVgCQQsvNAPoxHWNiXjz5J6FONlgA) · [v1.1 사격장 영상 목차](https://steamcommunity.com/sharedfiles/filedetails/?id=3031134514)

기본탄은 밝은 코어와 가는 잔상, 중력장은 검은 중심과 푸른 나선, CensorBar는 지면 위의 검은 가로 띠를 중심으로 조정했다. 회복 오라의 발사 위치와 물약의 착탄 위치를 구분하고, 회복 범위를 옅게 채워 표시한다. 전체 무기의 잔상과 착탄에는 가는 광선, 입자, 불티와 연무, 물방울, 먼지와 지형 파편 등 서로 다른 형태와 소멸 시간을 적용했다. [공식 트레일러 00:25](https://www.youtube.com/watch?v=tZytNrNvQhU&t=25s) · [회복 적용 00:30](https://www.youtube.com/watch?v=2-dER8hyKi4&t=30s) · [CensorBar 착탄 04:19](https://www.youtube.com/watch?v=2-dER8hyKi4&t=259s) · [물약 06:18](https://www.youtube.com/watch?v=2-dER8hyKi4&t=378s)

MegaNuke는 황색 연기 잔상과 위로 솟는 고리, 넓은 분화구를 보여준다. Fireworks와 Grand Finale는 각각 3발과 5발이 솟고, Pyrotechnics는 5개 공중 파열에 지면 섬광 7개를 더했다. FireStorm은 작은 불씨가 곧장 흩어지는 Napalm과 달리 상공 낙하 후 지면에 불티를 남긴다. [MegaNuke 사격 00:58](https://www.youtube.com/watch?v=zJbs9s5vnPA&t=58s) · [Fireworks 계열 00:10](https://www.youtube.com/watch?v=A0qMIfwOHIw&t=10s) · [Napalm과 FireStorm](https://shellshocklive.fandom.com/wiki/Napalm)

Stream 계열은 여러 가닥의 밝은 물보라를 한 궤적으로 모이게 했다. Stream·Creek·River는 20발, Tsunami는 48발로 조정했다. Digger는 주황색 단발이 5번, Mega-Digger는 4번 튀며 땅을 파고, Excavation은 12발이 흩어져 여러 지점을 파낸다. [Stream 계열 00:10](https://www.youtube.com/watch?v=nlHJHf8L4V8&t=10s) · [Digger 계열 00:10](https://www.youtube.com/watch?v=_aTrtfshJ-g&t=10s)
