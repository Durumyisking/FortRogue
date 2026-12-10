<!-- FortRogue 현재 참고 범위
현재 참고 범위는 본문에 표시한 기본 턴제 포격과 공통 성장·아이템·상점이다.
멀티플레이 전용 규칙과 그 밖의 보관 항목은 지금 FortRogue 기획과 구현에서 사용하지 않는다.
-->

# ShellShock Live 시스템 분석

**기본 플레이와 공통 시스템 · Steam판 · 조사 기준일 2026-12-10**

아이템·장애물·무기·레벨업 규칙과 공식 영상 관찰은 [전투 시스템·이펙트 레퍼런스](SHELLSHOCK_LIVE_COMBAT_REFERENCE.md)에 정리했다.

## 1. 기본 전투 흐름

탱크를 배치하고 탄약을 지급한다 → 자기 턴에 이동하고 조준한다 → 발사를 확정한다 → 탄도와 충돌을 처리한다 → 피해와 지형을 갱신한다 → 승패를 판정하거나 다음 턴으로 넘어간다. 직전 발사로 달라진 지형과 탱크 위치가 다음 조준에 반영된다. [Steam 제품 페이지](https://store.steampowered.com/app/326460/ShellShock_Live/) · [전투 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)

## 2. 이동·조준·발사

- **이동.** 턴의 연료 범위에서 지면을 따라 탱크를 움직인다. 같은 각도와 파워를 유지한 채 이동해도 탄의 출발점이 바뀌므로 직전 발사의 탄착 오차를 보정할 수 있다.
- **조준.** 각도와 파워를 조절한다. 파워는 0~100으로 표시되며, 바람이 있는 전장에서는 궤적을 예상할 때 바람의 방향과 세기를 고려한다.
- **발사.** 조준값을 정한 뒤 발사를 확정해 선택한 탄을 소모한다. 직전 탄도의 점선 표시가 켜져 있으면 이전 발을 기준으로 다음 각도·파워를 조정할 수 있다.

[전투 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902) · [각도와 파워 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=1110934236)

## 3. 탄도·지형·피해

- **탄도와 충돌.** 기본탄은 발사 위치와 조준값에 따라 날아가며 중력과 바람의 영향을 받는다. 탄이 탱크나 지형에 닿으면 해당 탄의 착탄 효과를 처리한다.
- **지형 파괴.** 폭발로 지형이 깎이면 엄폐와 이동 경로가 달라진다. 높낮이와 능선은 다음 발을 저각으로 쏠지, 높은 포물선으로 넘길지에 영향을 준다.
- **피해와 승패.** 장갑이 피해를 먼저 흡수하고 HP가 소진된 탱크는 격파된다. 기본 전투는 상대 탱크를 격파하면 끝난다.

[공식 지형 소개](https://www.shellshocklive.com/) · [기본 무기](https://shellshocklive.fandom.com/wiki/Weapons) · [기본 전투 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)

## 4. 성장과 해금

캠페인에서도 XP를 획득할 수 있다. **탱크 XP**는 계정 레벨을 높이고, **무기 XP**는 사용한 무기 계열의 상위 티어를 연다. 상위 티어는 계열에 따라 피해, 탄 수, 폭발 반경 또는 착탄 행동을 바꾼다. 계정 레벨, 미션과 도전과제 완료, Gear Shop 구매가 서로 다른 무기 해금 경로를 제공한다. [캠페인·무기 성장 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902) · [무기와 해금 목록](https://shellshocklive.fandom.com/wiki/Weapons)

레벨업 토큰은 네 가지 탱크 성장 축에 쓴다. 위키 기준으로 보통 레벨업당 1개, 100레벨 도달 시 2개를 받으며 7일마다 재분배할 수 있다. [탱크 업그레이드 위키](https://shellshocklive.fandom.com/wiki/Upgrades)

| 성장 축 | 바뀌는 것 |
| --- | --- |
| Chassis | 시작 장갑을 높이고, 특수 스킬로 턴마다 장갑 또는 HP를 회복할 기회를 얻음 |
| Track | 오를 수 있는 경사를 넓히고, 특수 스킬로 연료와 이동 여유를 늘림 |
| Gun | 치명타 확률을 최대 20%까지 높이고, 스킬로 치명타 피해 배율을 1.5배에서 2배까지 높임 |
| Luck | 시작 무기와 상자에서 상위 티어 또는 더 좋은 보상을 얻을 기회에 영향을 줌 |

## 5. 아이템

일부 싱글플레이 미션에도 아이템이 지급된다. 개발자 공지는 미션에서 사용 가능한 아이템을 알려주는 표시를 추가했다고 설명한다. **Overcharge**와 **Fortify**는 각각 발사를 한 턴 미뤄 다음 발 피해를 25% 높이거나 다음 턴 받는 피해를 25% 줄이는 선택이다. 이 수치는 v1.0 공지의 기본값이며, 미션마다 주어지는 아이템과 사용 가능 여부는 다를 수 있다. [v1.0 미션·아이템 패치 노트](https://steamdb.info/patchnotes/5063451/)

보조 소모품은 이동을 돕는 Teleport·Jet Pack, 보급을 부르는 Supply Drop, 궤적을 미리 보는 Tracer, 상대 조준과 이동을 교란하는 EMP Blast, 일부 탄을 막는 Shield로 역할이 나뉜다. [아이템 위키](https://shellshocklive.fandom.com/wiki/Items)

## 6. 상점과 재화

**Gear Shop**은 계정에서 모은 Gears로 무기, 소모품, 맵과 외형을 여는 상점이다. **Cosmetic Points**는 Dogtag, 탱크 조명 등 외형에 쓰는 별도 재화다. 원작의 대전 전용 Gear 획득 조건은 아래 조사 기록에 보관한다. [Gear Shop 위키](https://shellshocklive.fandom.com/wiki/Shop) · [Cosmetic Points 공식 공지](https://steamcommunity.com/app/326460/announcements/)

<!-- 전체 시스템 조사 보관 기록
현재 참고할 범위는 위 본문을 기준으로 한다. 아래 기록의 대전 전용 규칙과 나머지 확장 시스템은 지금 사용하지 않는다.

Steam판의 플레이어가 접하는 시스템을 전투, 솔로 콘텐츠, 성장과 경제를 중심으로 정리했다. 수치는 근거가 확인된 버전과 함께 표기했다. v1.0, v1.1, v1.1.1 개발자 공지를 기준으로 삼고, 공지에 없는 세부 규칙은 위키와 플레이어 기록에 출처를 붙였다. Steam 배포 빌드의 변경 이력과 게임 규칙을 설명하는 공개 패치 노트는 서로 다른 자료다. 직접 플레이로 재측정한 값은 없다. [Steam 제품 페이지](https://store.steampowered.com/app/326460/ShellShock_Live/) · [개발자 공지](https://steamcommunity.com/app/326460/announcements/) · [Steam 배포 이력](https://steamdb.info/app/326460/depots/)

## 목차

1. [플레이 루프와 상태](#1-플레이-루프와-상태)
2. [턴 전투와 조작](#2-턴-전투와-조작)
3. [지형과 전장 오브젝트](#3-지형과-전장-오브젝트)
4. [무기와 탄약](#4-무기와-탄약)
5. [아이템](#5-아이템)

 6. [대전 규칙과 9개 모드](#6-대전-규칙과-9개-모드)

7. [싱글플레이와 연습](#7-싱글플레이와-연습)
8. [XP와 탱크 업그레이드](#8-xp와-탱크-업그레이드)
9. [재화와 해금](#9-재화와-해금)

 10. [로비와 소셜](#10-로비와-소셜)

11. [화면 정보와 피드백](#11-화면-정보와-피드백)
12. [버전 차이와 미확인 항목](#12-버전-차이와-미확인-항목)
13. [시스템 결합 분석](#13-시스템-결합-분석)

## 1. 플레이 루프와 상태

**경기 루프**는 탱크 배치와 무기 지급 → 이동·조준 → 발사 확정 → 탄도·충돌·효과 처리 → 승패 확인 → 다음 턴 또는 경기 결과 순서로 이해할 수 있다. 지형, 남은 탄약, 적의 위치가 발사 결과로 바뀌므로 다음 턴의 판단도 달라진다. [Steam 소개](https://store.steampowered.com/app/326460/ShellShock_Live/) · [전투 커뮤니티 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)

**장기 루프**는 전투와 미션 → 탱크 XP, 무기 XP, 도전 진행, 재화 획득 → 업그레이드·해금 → 다음 경기에서 다른 선택지와 탱크 능력 사용으로 이어진다. 예를 들어 무기 계열 해금은 이후 지급될 수 있는 선택지를 늘리고, 그 무기의 사용 성과는 같은 계열의 상위 티어를 연다. [무기 일람](https://shellshocklive.fandom.com/wiki/Weapons) · [성장 및 프로필 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)

| 상태가 사는 범위 | 대표 상태 | 플레이에 미치는 영향 |
| --- | --- | --- |
| 발사 | 발사 위치, 각도, 파워, 무기, 바람, 반사·포털 통과 여부 | 궤적과 탄의 유효 여부를 결정 |
| 턴 | 이동 가능한 주체, 연료, 제한 시간, 확정 여부, 턴 버프 | 이번 차례에 이동·발사할 수 있는 범위를 결정 |
| 경기 | 지형, 탱크 배치, HP·장갑, 보유 탄약, 진행 상태 | 다음 턴의 조건과 모드별 승패에 반영 |
| 계정 | 탱크·무기 진행도, 아이템, 재화, 외형, 도전 기록 | 경기 간에 유지되며 해금과 성장에 사용 |

표는 관찰 가능한 규칙을 설명하기 위한 모델이다. 저장 형식과 엔진 내부 자료구조는 공개 자료로 확인하지 못했다.

## 2. 턴 전투와 조작

### 이동, 조준, 발사 확정

- **이동.** 연료는 턴 내 이동 여유를 나타낸다. 주행 가능 경사는 Track 성장의 영향을 받는다. 움직이면 탄의 출발점이 달라지므로, 같은 조준값을 유지한 채 탱크 위치로 직전 탄착 오차를 보정할 수도 있다. 상대의 엄폐나 근거리탄의 가용 여부도 이동 가치를 바꾼다. [탱크 업그레이드](https://shellshocklive.fandom.com/wiki/Upgrades) · [전투 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)
- **조준.** 각도와 파워를 정하고 발사를 확정한다. 공개 조준 자료에서 파워의 표시 범위는 0~100이고, 높고 긴 궤적은 바람의 영향을 받는 시간이 길다. 같은 각도·파워여도 탄종의 궤적과 착탄 행동이 다를 수 있다. 게임패드 각도·파워 조작과 무기 전환은 업데이트된 적이 있다. [각도·파워 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=1110934236) · [게임패드 패치 기록](https://store.steampowered.com/news/posts/?appids=326460&enddate=1529797779&feed=steam_community_announcements)

- **발사 권한.** Shot Type은 Single, Team, All이다. Single은 개인이 순차 발사하고, Team은 해당 팀이 같은 차례를 공유하며, All은 참가자 전체가 발사를 준비한다. 제한 시간과 이동 가능 구간은 별도 규칙이다. 구 커뮤니티 가이드에는 All Shot에서 처음 10초 동안 이동할 수 있다고 기록되어 있으며, 현재 클라이언트의 모든 조합에 공통인 값으로 확인되지는 않았다. [로비 옵션 위키](https://shellshocklive.fandom.com/wiki/Match_options) · [전투 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)

- **선택 피드백.** Shot Tracer는 직전 발사의 경로를 보여준다. 소모품 Tracer는 현재 조준값으로 날아갈 경로를 미리 표시하며, 위키 기준 바람은 반영하고 포털·범퍼는 예측 범위에서 빠진다. 같은 점선이라도 과거 결과와 미래 보조라는 기능 차이가 있다. [조준 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902) · [아이템 위키](https://shellshocklive.fandom.com/wiki/Items)  멀티플레이 로비에서는 Shot Tracer의 표시 여부를 설정한다. [매치 옵션 위키](https://shellshocklive.fandom.com/wiki/Match_options)

### 충돌과 판정

발사 후 중력과 바람을 받는 탄이 탱크, 지형, 경계 또는 전장 오브젝트와 상호작용한다. 탄종마다 반사·굴착·분열·범위 피해 등 발생 조건이 다르다.  적군 피해 여부는 진영과 모드 조건에도 좌우된다. 예를 들어 Vortex에서는 포털 통과로, Rebound에서는 범퍼 접촉으로 피해를 허용하는 조건을 충족해야 한다.  [무기 위키](https://shellshocklive.fandom.com/wiki/Weapons) · [모드 위키](https://shellshocklive.fandom.com/wiki/Modes) · [v1.0 공지](https://steamdb.info/patchnotes/5063451/)

HP와 장갑은 생존 자원이다. 일반 전투에서는 장갑이 피해를 먼저 흡수하고 HP 고갈이 격파로 이어진다. 자해, 아군 피해와 방어막 관통은 탄종과 모드에 따라 달라진다. v1.1에 회복 무기군이 추가돼 아군을 살리거나, 범위 회복으로 상대까지 회복시키거나, 적의 HP를 빼앗는 선택이 생겼다.  **v1.1.1에서는 회복 무기가 Charge·Points의 무기 배정에서 제외**됐다.  [기본 전투 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902) · [회복 무기 공식 공지](https://steamcommunity.com/app/326460/announcements/)

**한 발의 결과는 피해 판정, 지형 변화, 점수·XP로 나뉜다.** 예를 들어 한 폭발이 여러 탱크를 맞혀도 계정·무기 XP가 화면의 총 피해와 같은 비율로 증가하지 않을 수 있다. 모드는 같은 물리 결과를 별도의 점수나 승패로 변환한다. [커뮤니티 XP 측정](https://steamcommunity.com/sharedfiles/filedetails/?id=2965169515) · [모드 위키](https://shellshocklive.fandom.com/wiki/Modes)

## 3. 지형과 전장 오브젝트

### 맵과 지형

맵은 수제 프리셋, 무작위 선택, 생성 맵으로 구분된다. 프리셋 형태가 바뀌면 같은 무기의 적정 각도와 탈출 경로가 달라진다. 높은 능선은 저각탄을 막고, 좁은 구덩이는 낮은 Track의 탱크를 가둔다. 폭발과 굴착은 엄폐를 없애고, 축성형 탄은 엄폐나 발판을 새로 만든다. 지형을 바꾸는 자연재해도 있고, 구 가이드에는 장기 경기 중 지형 재형성과 생존자 재보급이 보고됐다. 재형성·보급의 정확한 현재 주기는 모드별로 확인이 필요하다. [공식 지형 소개](https://www.shellshocklive.com/) · [맵 위키](https://shellshocklive.fandom.com/wiki/Maps) · [장기전 관찰 기록](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)

위키의 맵 배율 기록은 **무작위 선택·생성 1.2배**, 프리셋 **0.8~1.1배**, 별도 표기 없는 프리셋 **1.0배**다. 맵 선택 UI에 표시되는 배율을 확인하는 기준으로 쓸 수 있다. 테마·팔레트 선택과 지형 형태 선택은 서로 다른 요소다. [맵 위키](https://shellshocklive.fandom.com/wiki/Maps) · [매치 옵션 위키](https://shellshocklive.fandom.com/wiki/Match_options)

### 탄의 경로를 바꾸는 오브젝트

- **범퍼와 측면 벽.** 반사각을 이용한 우회 경로를 만든다.  Rebound의 유효타에 필요한 범퍼 접촉과 화면 경계의 반사는 같은 판정이라고 가정할 수 없다. 커뮤니티 사례에서는 측면 벽만 맞힌 탄으로 모드 조건을 충족하지 못한다. Cage Match는 측면 범퍼를 크게 만드는 별도 변형이다. [Rebound 규칙](https://shellshocklive.fandom.com/wiki/Modes) · [반사 플레이 사례](https://steamcommunity.com/sharedfiles/filedetails/?id=2375555705) · [Cage Match 공식 공지](https://steamcommunity.com/app/326460/announcements/)
- **포털.** 연결된 입구·출구를 통해 탄의 위치를 바꾼다.  Vortex에서는 통과 이력이 피해 자격이다.  여러 쌍이 나올 때 v1.1부터 짝을 표시하는 번호가 붙는다. [포털 번호 패치](https://steamcommunity.com/app/326460/announcements/)
- **블랙홀.** 전장 장애물은 탄의 진행 방향을 휘게 만드는 요소다. 같은 이름의 Black Hole 무기는 착탄 지점에서 지속 피해를 내므로 별개로 다뤄야 한다. [미션에서의 장애물 사례](https://shellshocklive.fandom.com/wiki/Bonus) · [Black Hole 무기](https://shellshocklive.fandom.com/wiki/Black_Hole)

### 경로상 보상과 위험

- **×2·×3 피해 버프.** 탄이 경로상의 배율 오브젝트를 거치면 공격력이 올라간다. v1.0의 ×3은 ×2보다 작고 희귀한 표적이다. 일반 탄도로 적을 맞힐 확률과 배율을 노리는 우회 경로 사이에 선택이 생긴다. [v1.0 공지](https://steamdb.info/patchnotes/5063451/) · [특수 사격 도전과제](https://shellshocklive.fandom.com/wiki/Challenges)
- **상자·보급·Tank Soul.** 탄으로 상자를 맞혀 장갑, 무기, 아이템 같은 매치 자원을 얻을 수 있다. 위키는 보급과 격파 후 Tank Soul도 무기 공급원이 된다고 설명한다. Luck, 모드와 지급 방식은 보상에 관여하며, 매치 규칙에 따라 상자에서 주는 자원 종류도 달라진다. [상자 상호작용 사례](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902) · [모드 위키](https://shellshocklive.fandom.com/wiki/Modes) · [업그레이드 위키](https://shellshocklive.fandom.com/wiki/Upgrades)
- **전장 드론.** 공중 드론을 탄으로 맞히면 해당 팀을 돕고, 한 턴 공격 후 떠난다. 보유 무기인 Drone 계열은 별도 경로로 해금하고 발사한다. [드론 공식 설명](https://steamdb.info/patchnotes/5063451/)
- **Gear 드롭.** 날아가는 Gear 위에 커서를 올려 회수하는 재화 상호작용이 있다. 탄으로 맞히는 자원 상자와 입력 방식이 다르다. Gear는 시간이 지나거나 화면 밖으로 밀려나면 놓칠 수 있다. [Gears 위키](https://shellshocklive.fandom.com/wiki/Gears)

## 4. 무기와 탄약

### 계열, 티어, 매치 지급

| 구분 | 바뀌는 것 | 유지 범위 |
| --- | --- | --- |
| 계열 해금 | 신규 공격 패턴이 개인 무기 풀에 들어옴 | 계정 |
| 무기 XP | 같은 계열의 상위 티어를 개방 | 계정 |
| 무기 지급 | 이번 경기에서 사용할 탄종과 티어가 정해짐 | 경기 |
| 탄 사용 | 고른 탄을 사용하고 다른 보유 탄으로 전환 | 경기 |

초기에는 기본 계열이 제공된다. 계열별로 계정 Level, Star Badge, 미션, 도전과제, Gear Shop 중 다른 해금 경로를 쓴다. 해금된 무기가 매 경기 전부 지급되는 구조는 아니다. Luck과 경기 중 보급이 실제로 사용할 수 있는 탄을 바꾼다.  멀티플레이 로비에서는 시작 무기 수, Choose Wep Lvl, One Weapon 설정도 지급에 영향을 준다.  탄을 지급받아 사용하고 그 성과로 같은 계열의 티어를 해금하는 흐름이다. [무기 일람](https://shellshocklive.fandom.com/wiki/Weapons)  · [로비 옵션](https://shellshocklive.fandom.com/wiki/Match_options) · [시작 무기 수 패치](https://steamcommunity.com/app/326460/announcements/)

**규모.** Steam 제품 페이지는 400종 이상으로 소개한다. 저장소의 위키 스냅샷은 **165개 계열, 티어 포함 442개 항목**을 집계한다. 시점과 집계 단위를 함께 써야 하며, 442는 저장소 목록의 수치다. 개별 계열·티어·해금 그룹의 상세 조회는 기존 카탈로그에 있다. [공식 제품 페이지](https://store.steampowered.com/app/326460/ShellShock_Live/) · [저장소 무기 카탈로그](SHELLSHOCK_LIVE_REFERENCE.md)

### 공격 행동으로 분류

다음 묶음은 유사한 조준 문제를 비교하기 위한 분석용 분류다. 실제 무기는 여러 행동을 조합할 수 있다. 예시는 동작의 차이를 설명하기 위해 골랐다. [무기 분류와 개별 항목](https://shellshocklive.fandom.com/wiki/Category%3AWeapons) · [무기 일람](https://shellshocklive.fandom.com/wiki/Weapons)

- **단발 포물선과 정밀 직격.** Shot 계열은 각도·힘의 기준을 익히게 한다. 정밀탄과 직사 계열은 좁은 피격 범위나 시야에 기대며, 탄종에 따라 방어막을 관통한다.
- **다발·분열·연속 탄막.** Three-Ball과 Splitter처럼 여러 탄이 다른 경로로 퍼지거나, 비행 중 자식 탄이 생긴다. 단발과 다르게 분산 범위, 하위 탄의 타이밍, 적의 여러 위치가 중요하다.
- **도탄·구름·지연.** One-Bounce와 Roller 계열은 첫 충돌 위치가 최종 공격을 결정하는 중간 지점이다. 지형 곡면, 놓인 벽, 경과 시간이 이후 행동을 바꾼다.
- **굴착과 지형 생성.** Digger는 땅을 파고, Builder 계열은 지형을 만든다. 피해 외에 다음 이동 경로와 사선에 영향을 남긴다.
- **상단·경로·장판·자율 공격.** 낙하형, 지속형, 빔·파동형, 드론형은 최초 포물선과 실제 피해 영역이 다를 수 있다. 배치와 장기 체류에 따라 한 대를 정밀하게 맞히는 소모품과 다른 선택이 된다.
- **상태 변화와 지원.** v1.1의 Health Aura·Potion 계열은 회복, Kiss 계열은 흡혈, Confuser 계열은 상대의 발사 행동 교란으로 역할을 넓혔다. Health Aura는 자신과 범위 안의 탱크를 회복시키되 아군 회복량이 더 높다고 개발자가 설명했다. [v1.1 무기 공지](https://steamcommunity.com/app/326460/announcements/)

### 상위 티어와 성장의 의미

상위 티어는 계열에 따라 피해, 폭발 반경, 탄 수, 지속 시간, 범위가 달라진다. 산탄 수가 늘거나 굴착 행동의 횟수와 위치가 바뀌면 기존 조준을 그대로 써도 설계 의도와 다른 결과가 나올 수 있다. 미션에 따라 특정 탄의 좁은 공격 영역이 유리해서 상위 티어가 항상 더 쉬운 해법은 아니다. [기초 무기 비교](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902) · [싱글플레이 위키](https://shellshocklive.fandom.com/wiki/Single-Player)

## 5. 아이템

**발사 대체형.** Overcharge와 Fortify는 정상 포격 대신 한 턴을 소비한다. v1.0 공개 기본 효과는 각각 **다음 발 피해 +25%**, **다음 턴 받는 피해 −25%**다. 사용 횟수는 제한이 없고 같은 효과를 계속 쌓을 수 없다. 두 항목은 v1.1부터 상자에서 나오지 않는다. [v1.0 아이템 공지](https://steamdb.info/patchnotes/5063451/) · [v1.1 상자 변경](https://steamcommunity.com/app/326460/announcements/)

**보조 소모품.** 아래 가격은 커뮤니티 Gear Shop 기록이다. 아이템 레벨에 따른 반경·지속·수량 변화가 보고되어 있으나 모든 단계의 정확한 값은 확인되지 않았다. 방어막 관통은 개발자 공지에 나온 대표 사례를 기준으로 봐야 한다. [아이템 위키](https://shellshocklive.fandom.com/wiki/Items) · [Gear Shop 위키](https://shellshocklive.fandom.com/wiki/Shop) · [Shield 관통 공지](https://steamdb.info/patchnotes/5063451/)

| 아이템 | 기능 | 기록된 가격 |
| --- | --- | ---: |
| Teleport | 무작위 위치로 이동 | 25 Gears |
| Jet Pack | 범위 안의 위치로 이동해 경사·연료 제약을 우회 | 25 Gears |
| Supply Drop | 전투 보급을 호출 | 25 Gears |
| Tracer | 현재 조준 경로를 일시적으로 표시 | 75 Gears |

| 아이템 | 기능 | 기록된 가격 |
| --- | --- | ---: |
| EMP Blast | 적 이동 제한과 저장된 조준 교란 | 50 Gears |
| Shield | 일정 시간 통상 탄을 튕김. Sniper·Driller 등 관통 예외 존재 | 100 Gears |

공개 자료에는 Shield **1턴 지속 및 5턴 재사용 대기**가 기록된다. 획득, 보유 개수, 매치 내 사용 가능 여부, 사용으로 올라가는 아이템 레벨은 서로 다른 층이다.  로비에서 Items를 끌 수 있다.  [아이템 위키](https://shellshocklive.fandom.com/wiki/Items) · [아이템 레벨 플레이어 기록](https://steamcommunity.com/app/326460/discussions/0/845131730818024584/) · [로비 옵션](https://shellshocklive.fandom.com/wiki/Match_options)


## 6. 대전 규칙과 9개 모드

### 모드별 승패

공개 기준 XP 배율은 각 모드의 기본값이다. **Deathmatch 1.5배와 Assassin 1.6배**는 v1.1.1에서 변경됐으며, 나머지는 v1.0 공지의 값이다. 실제 획득 XP에는 맵과 방 설정 등의 영향이 있다. [v1.0 모드 배율](https://steamdb.info/patchnotes/5063451/) · [v1.1.1 배율 변경](https://steamcommunity.com/app/326460/announcements/)

**생존과 제거**

| 모드 | 판정 | 기본 XP 배율 |
| --- | --- | ---: |
| Deathmatch | 상대 탱크·팀을 전멸시키거나 최후 생존 | 1.5× |
| Assassin | 자기에게 배정된 표적만 공격 가능. 표적을 제거하고 다음 표적을 받음 | 1.6× |
| Juggernaut | 높은 체력의 한 탱크와 나머지 참가자의 비대칭 대결 | 1.3× |
| Marksman | 매 라운드 표적을 맞혀야 생존. 빗나가면 탈락하며 표적이 작아짐 | 1.3× |

Assassin에서는 표적 연쇄 자체가 공격 허용을 정한다. Marksman의 표적은 HP를 깎는 적 탱크와 달리 생존 자격을 판정한다. [모드 규칙 위키](https://shellshocklive.fandom.com/wiki/Modes)

**경로 조건**

| 모드 | 판정 | 기본 XP 배율 |
| --- | --- | ---: |
| Rebound | 범퍼를 거친 발사만 적에게 유효 피해를 줌 | 1.6× |
| Vortex | 쌍을 이루는 포털을 지난 발사만 적에게 유효 피해를 줌 | 1.6× |

두 모드의 차이는 목표 탱크보다 먼저 맞혀야 할 **경로상의 매개물**이다. 정확히 어느 시점에서 분열 후 탄에 이력이 전달되는지는 무기별 검증이 필요하다. [Rebound·Vortex 규칙](https://shellshocklive.fandom.com/wiki/Modes) · [Vortex 공식 설명](https://steamdb.info/patchnotes/5063451/)

**점수와 목표물**

| 모드 | 판정 | 기본 XP 배율 |
| --- | --- | ---: |
| Points | 제한 턴 동안 적에게 입힌 피해를 점수화. 자해는 점수 손실 | 1.0× |
| Charge | 적에게 피해를 주면 에너지를 얻고, 피격되면 잃음. 목표 용량 달성 경쟁 | 1.1× |
| Shoccer | 포탄으로 공을 밀어 골을 넣고 득점 경쟁. 탱크 격파가 목표에 들어가지 않음 | 1.1× |

Charge의 위키 기록에는 라운드마다 **2 kWh** 기본 수급이 있다. Shoccer는 골·도움·공 접촉을 XP 사건으로 다루며, 일반 탱크 피해와 무기 XP가 적용되지 않는다고 기록된다. [모드 규칙 위키](https://shellshocklive.fandom.com/wiki/Modes)

### 로비 설정과 변형

| 설정군 | 공개 기록의 옵션 |
| --- | --- |
| 참가 | 2~8명, Team Battle 또는 FFA, 친구 전용, 레벨 차이 제한 |
| 매치 길이 | 시작 HP 100~600, Points·Shoccer 5~30턴, Charge 용량 200~600 kWh |
| 발사 | 개인·팀·전체 발사, 턴 제한 20·30·40·50·60초, 지난 발사 궤적 표시 여부 |
| 전장 | 바람 끔·약·중·강, 장애물 빈도, 맵·테마 선택 |

위키 기록에서 바람의 설정별 최댓값은 **0 / 20 / 50 / 100**이다. 장애물 Off·Low·Med·High는 기본 빈도 대비 **0% / 50% / 100% / 200%**로 표기된다. HP, 턴, 배터리 용량과 팀·개인전 유형은 모드에 따라 적용된다. [모드·변형 위키](https://shellshocklive.fandom.com/wiki/Modes) · [매치 옵션 위키](https://shellshocklive.fandom.com/wiki/Match_options)

- **탄 지급 설정.** v1.1에서 시작 무기 수를 조정할 수 있게 됐다. 선택지가 넓어지는 대신 시작 무기 수를 늘리면 XP 배율이 낮아진다. Choose Wep Lvl은 가용한 계열 티어를 직접 고르는 설정이다. [v1.1 공지](https://steamcommunity.com/app/326460/announcements/) · [매치 옵션 위키](https://shellshocklive.fandom.com/wiki/Match_options)
- **One Weapon.** 한 무기로 시작하고 턴마다 하나씩 추가 받는다. 전장 보급으로 무기를 더 확보할 수 있어, 지급을 제한하면서 즉석 적응을 요구한다. [모드 위키](https://shellshocklive.fandom.com/wiki/Modes)
- **Level Field.** 로비의 최저 성장 수준을 기준으로 무기·아이템·탱크 업그레이드 격차를 줄인다. v1.0의 공식 배율은 **0.9배**다. [모드 위키](https://shellshocklive.fandom.com/wiki/Modes) · [v1.0 공지](https://steamdb.info/patchnotes/5063451/)
- **Cage Match.** v1.1에 측면 범퍼 높이를 크게 늘리는 변형이 들어갔다. 공식 공지는 높이를 **300% 늘린다**고 설명하며, 실제 화면 치수는 공개 문구에서 확정하지 않는다. [v1.1 공지](https://steamcommunity.com/app/326460/announcements/)
- **기타 옵션.** Items 사용 여부, 고파워 탄도에 변동을 주는 Atmospheric Nudge, 승리 팀에게 모인 Gear를 배분하는 Wager Gears, Skill Rating 반영 여부를 바꾸는 Ranked Game 설정이 있다. 위키의 내기 범위는 **0~3 Gears**다. [변형 위키](https://shellshocklive.fandom.com/wiki/Modes) · [v1.1 랭크 설정](https://steamcommunity.com/app/326460/announcements/)


## 7. 싱글플레이와 연습

- **Campaign.** 튜토리얼은 이동·사격으로 시작해 표적, 분열, 지형과 AI 반격을 차례로 소개한다. 각 미션은 초기 탱크 위치, 지도, 연료, 탄과 사격 횟수, 목표·상대 수를 다르게 부여한다. 기본 표적 퍼즐, 여러 탱크 제거, 제한 장비, 반사·포털을 강제하는 배치, 높은 체력이나 전용 패턴을 가진 보스형 AI가 난이도를 만든다. [초반 Tank Up 미션](https://shellshocklive.fandom.com/wiki/Tank_Up) · [캠페인 미션 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=481671744)
- **미션 세트와 보상.** 기본 캠페인 가이드에는 Tank Up부터 Showdown까지 여덟 세트가 있고, v1.0 공지는 고난도 보너스 미션 **10개**를 추가했다고 명시한다. 세트 완료와 특정 미션은 XP, 무기, 맵 등의 해금과 연결된다. 미션 목록 썸네일은 탱크·장애물 배치를 미리 보여준다. [캠페인 목차](https://steamcommunity.com/sharedfiles/filedetails/?id=481671744) · [보너스 세트 공식 공지](https://steamdb.info/patchnotes/5063451/)
- **Skirmish.** 솔로 메뉴에서 사용자가 전투 조건을 정하고 봇을 상대하는 별도 형식이다. 캠페인이 순서대로 설계된 과제를 제공한다면 Skirmish는 조건을 바꿔 AI 전투를 반복할 수 있게 한다. Steam판 스커미시의 현재 XP 지급 조건은 공개 자료만으로 확정하지 않았다. [싱글플레이 메뉴 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902)
- **Firing Range.** 접근 가능한 탄을 연속해서 시험한다. v1.1에서 바람을 끔·약·중·강으로 선택할 수 있게 됐다. v1.0의 Scenario Editor에서는 맵을 고치고 장애물과 적을 배치한 뒤 즉시 시험한다. Steam 페이지의 Level Editor 표기는 확인되지만 공개 Workshop 업로드나 에디터 데이터 교환 규격은 확인되지 않았다. [사격장 플레이 기록](https://shellshock-live-archive.fandom.com/wiki/Firing_Range) · [Scenario Editor 공식 공지](https://steamdb.info/patchnotes/5063451/) · [바람 설정 공식 공지](https://steamcommunity.com/app/326460/announcements/)

- **Hotseat.** 로컬 참가자가 한 기기에서 차례대로 플레이하는 모드다. 초기 패치에서 참가자별 컨트롤러 지원이 추가됐으며 Steam은 로컬 PvP와 Remote Play Together를 표기한다. [Hotseat 게임패드 패치](https://store.steampowered.com/news/posts/?appids=326460&enddate=1529797779&feed=steam_community_announcements) · [Steam 지원 기능](https://store.steampowered.com/app/326460/ShellShock_Live/)


## 8. XP와 탱크 업그레이드

### 탱크 XP, 무기 XP, 점수의 차이

| 지표 | 쌓이는 경로 | 쓰이는 곳 |
| --- | --- | --- |
| 탱크 XP | 피해, 격파, 특수 사격, 경기 결과·도전 등 | 계정 레벨과 Star Badge |
| 무기 XP | 해당 무기 사용으로 인정된 공격 성과 | 같은 계열의 상위 탄 |
| 매치 점수 | 모드가 정의한 피해, 에너지, 골, 생존 등 | 해당 경기의 승패 |

 | Skill Rating | 랭크 적용 경기 결과 | 별도의 경쟁 평점과 리더보드 |

공개 커뮤니티 측정에서는 많은 투사체가 **투사체당 한 표적에 해당하는 피해량**까지만 XP에 반영하며, 무기별 예외가 있다. 탱크 XP와 무기 XP는 자해·아군 피해 처리도 다르게 관측됐다. 이 관측은 피해와 XP를 동일 값으로 취급하기 어렵다는 근거로 사용할 수 있다. 모드와 지도가 영향을 주므로 가이드 속 계산식을 모든 탄의 공식 규칙으로 볼 수는 없다. [XP 위키](https://shellshocklive.fandom.com/wiki/XP) · [투사체별 XP 커뮤니티 측정](https://steamcommunity.com/sharedfiles/filedetails/?id=2965169515)

### 계정 레벨과 별 배지

기본 계정 진행은 **100레벨**까지 이어진다. Star Badge는 누적 XP가 **100만 / 150만 / 250만 / 500만 / 1,000만**에 도달할 때 각각 1~5개로 확장된다. v1.0 공식 공지는 일부 별 배지에 해금 보상이 붙는다고 설명한다.  원작에서는 별 배지가 멀티플레이 로비에 표시된다.  2성에서 Confuser가 열리는 것은 v1.1의 사례다. [Star Badge 공식 공지](https://steamdb.info/patchnotes/5063451/) · [Confuser 해금 공식 공지](https://steamcommunity.com/app/326460/announcements/)

### 4개 업그레이드 축과 12개 스킬

위키 기준 레벨업 보상으로 보통 토큰 **1개**, 레벨 100에 **2개**를 얻으며, **7일마다 재분배**할 수 있다. 아래 수치는 위키에 기록된 Steam 규칙이며 플랫폼 간 동일성을 가정하지 않는다. [업그레이드 위키](https://shellshocklive.fandom.com/wiki/Upgrades)

| 축 | 기본 투자 | 특수 스킬 |
| --- | --- | --- |
| Chassis | 포인트당 시작 기본 HP의 1%를 추가 장갑으로 받음. 최대 40% | Heavy Plating은 장갑 5, Advanced Internals는 HP 5, Adaptive Electronics는 둘 다 5를 회복할 기회 제공. 각각 턴당 5%로 기록 |
| Track | 경사 주행과 이동 접근성 향상 | Expanded Fuel Tank는 연료 +10, Fuel Efficient Engine은 실질 연료 약 +20, Pressurized Fuel Tank는 연료 +30 |
| Gun | 포인트당 치명타 확률 +0.5%p, 최대 20%. 기본 치명타 피해 1.5배 | Reinforced Barrel +0.10배, Anti-Tank Missiles +0.15배, Helical Grooves +0.25배를 더해 치명타 피해 최대 2.0배 |
| Luck | 시작·상자 지급 탄의 상위 티어와 상자 보상 기회에 관여 | Hefty Haul은 장갑 보상 상한 30→45, Extra Items는 소모품 드롭 기회 증가, Grappling Hook은 가까운 상자 자동 회수 기회 부여 |

이 스킬은 계정에 저장하는 성장 선택이다. 체력·이동·피해·획득 확률의 어느 축에 투자했는지가 여러 경기에 걸쳐 영향을 준다. 치명타 대상 피해만 단순 평균하면, 20% 확률에서 1.5배 치명타는 기준 피해 대비 기대값 +10%, 2.0배 치명타는 +20%다. 실제 경기의 총피해는 탄종, 명중률, 다른 피해 보정의 영향도 받는다. 확률 노드 간 추첨 독립성, Luck의 내부 가중치와 상자 확률은 확인되지 않았다. [업그레이드 위키](https://shellshocklive.fandom.com/wiki/Upgrades)

## 9. 재화와 해금

### 두 재화의 사용처

| 재화 | 획득 | 사용처 |
| --- | --- | --- |
| Gears | 전투 중 회수, Gear 상자  현상금, 일일 승리 휠, 옵션이 켜진 방에서의 내기 보상  | Gear Shop의 무기·소모품·맵·테마·부품·승리 음악 |
| Cosmetic Points | 일일 도전 등 인게임 획득 또는 상점 구매 | Dogtag, 조명 등 외형 |

Gear와 Cosmetic Points의 통로를 분리한다. 개발자 공지상 유료 Cosmetic Points는 경기 능력에 영향을 주지 않는 외형에 쓰인다. Gear는 경기 안에서 드롭되고 정해진 시간 안에 주워야 하므로, 전투 중에도 재화 획득에 주의를 쓸지 선택하게 된다. [Gears 위키](https://shellshocklive.fandom.com/wiki/Gears) · [상점 분류](https://shellshocklive.fandom.com/wiki/Shop) · [Cosmetic Points 공식 공지](https://steamcommunity.com/app/326460/announcements/)

### 도전과제와 일일 진행

- **누적 도전과제.** 포털·반사 같은 특수 사격, 처치, 캠페인, XP·Gear 누적, 드론 격파 등 여러 행동이 조건이다. XP와 함께 독점 무기·외형을 주는 경우가 있다. [도전과제 위키](https://shellshocklive.fandom.com/wiki/Challenges) · [Steam 업적](https://steamcommunity.com/stats/326460/achievements/)  원작의 대전 도전에는 모드별 승리가 있다. Portal Gun은 포털 특수 사격 도전, ShockShell은 승리 누적 도전에 연결된다.
- **일일 도전.** v1.1의 Daily Challenges는 매일 **3개** 전투 과제를 제시하고 Cosmetic Points를 준다. 모두 완료하면 Daily Dogtag가 공개돼 보유 포인트로 해금하거나 대신 **5 Cosmetic Points**를 적립할 수 있다. [Daily Challenges 공식 공지](https://steamcommunity.com/app/326460/announcements/)  별도의 멀티플레이 일일 승리 휠은 Gear를 지급한다. [일일 승리 휠 위키](https://shellshocklive.fandom.com/wiki/Gears)
- **장기 행동 누적.** v1.1은 아군 회복 **25회**로 Health Potion 계열을, 일일 도전 완료·수령 **50개**로 Wanderer를 여는 사례를 추가했다. 당일 도전의 완료가 다시 장기 목표를 진전시킨다. [v1.1 도전과제 공지](https://steamcommunity.com/app/326460/announcements/)
- **외형과 수집.** Tank Parts, 조명, Dogtags, 맵, 테마와 Victory Tunes는 서로 다른 수집 항목이다. Dogtag는 이름 뒤에 배치하는 배너다. Progress 화면에 무기, 탱크 업그레이드, 부품, 맵, 테마, 도전, 미션, 승리 음악, Dogtag의 진척도가 모인다. [진행도·Dogtags 공식 공지](https://steamcommunity.com/app/326460/announcements/)


## 10. 로비와 소셜

- **방 탐색과 게임 시작.** 공개 방 목록과 빠른 참가, 방 생성, 친구 제한, 팀 배정과 준비 상태가 게임 진입을 구성한다. 목록에는 모드·맵·인원 등 방을 고를 수 있는 정보가 붙으며, v1.1에서 바람이 켜진 방에 별도 아이콘이 추가됐다. [로비 플레이어 가이드](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902) · [방 목록 패치](https://steamcommunity.com/app/326460/announcements/)
- **팀 커뮤니케이션.** 채팅과 아군 조준·무기 정보로 다음 발을 조율한다. v1.1.1의 Flare는 맵 위치에 표시를 남기며 팀 전용 또는 모두에게 공유할 수 있다. 원은 대상을 지정하고, 화살표는 이동 방향, 조준점은 공격 목표, X는 범퍼 지점 등 위치를 가리키는 데 쓰인다. [아군 조준 공식 공지](https://steamdb.info/patchnotes/5063451/) · [Flare 공식 공지](https://steamcommunity.com/app/326460/announcements/)
- **랭크, 리더보드, 클랜.** Elo 계열 Skill Rating, 전역 리더보드, 클랜과 태그가 계정 레벨과 별도로 존재한다. Ranked Game을 끄면 해당 매치에서 Skill Rating이 변하지 않는다. 평점과 XP를 구분해야 하며 평점 계산식과 현재 순위표 갱신 규칙은 공개 확인이 어렵다. [랭크 공식 공지](https://steamcommunity.com/app/326460/announcements/) · [Steam Skill Rating 리더보드](https://steamcommunity.com/stats/326460/leaderboards/940832/) · [개발사 기능 소개](https://www.kchampgames.com/)
- **토너먼트.** 일반 대전과 별개로 브래킷 대전이 있다. 공식 초기 패치에서 브래킷에 경기 점수 표시와 HP 설정이 확인되며, v1.0에서 대회 참가자 레벨 표시가 추가됐다. 16인 토너먼트 우승 업적은 규모 사례다. 현재 가능한 모든 참가 규모, 진행 중 이탈 처리, 상금 규칙은 확인되지 않았다. [초기 토너먼트 패치](https://store.steampowered.com/oldnews/?appgroupname=ShellShock+Live&appids=326460&enddate=1451635200&feed=steam_community_announcements) · [v1.0 공지](https://steamdb.info/patchnotes/5063451/) · [Steam 업적](https://steamcommunity.com/stats/326460/achievements/)
- **관전과 대기.** 탈락 후 경기 진행을 관전할 수 있다. v1.1의 PongShock는 관전 중 팝업으로 즐기는 별도 미니게임이다. 난이도를 진행하며 Hard 난이도 승리가 Time Killer 도전과 연결된다. [관전 미니게임 공식 공지](https://steamcommunity.com/app/326460/announcements/)
- **네트워크 공개 설명.** 개발자는 클라이언트가 각자 턴을 시뮬레이션한 뒤 서버와 동기화한다고 밝혔다. v1.0에는 이동 상태를 미리 전송하는 개선도 있었다. 패킷 형식, 서버 권한 분배와 재접속 복구 로직은 이 설명으로 확정할 수 없다. [개발자 네트워크 설명](https://steamcommunity.com/app/326460/announcements/) · [v1.0 이동 동기화](https://steamdb.info/patchnotes/5063451/)


## 11. 화면 정보와 피드백

| 순간 | 제때 읽어야 할 정보 | 다음 판단 |
| --- | --- | --- |
| 조준 | 조준 방향·각도·힘, 남은 시간·연료, 무기·아이템, 바람과 직전 궤적 | 이동할지, 무엇을 어떤 경로로 쏠지 선택 |
| 발사 중·착탄 | 탄의 경로, 반사·포털·배율 접촉, 피해·회복·지형 변화, 획득 자원 | 명중 원인과 다음 발의 수정점 파악 |
| 결과·허브 | 경기 승패와 경기 성과, XP·해금, 무기·업그레이드·수집 진척도 | 다음 경기 준비와 장기 목표 선택 |

공식 스크린샷에서는 어두운 전장에 밝은 지형 윤곽, 탄 궤적, 피격 수치가 겹친다. 작은 탱크와 조준 정보를 전장에 두고, 무기·아이템·연료·발사 확정은 HUD로 확인하는 구조다. 반사체·포털처럼 중간 사건이 읽혀야 빗나간 원인을 해석할 수 있고, 발사 확정음은 조작을 게임이 수락했다는 별도 신호다. [Steam 공식 스크린샷](https://store.steampowered.com/app/326460/ShellShock_Live/) · [HUD 플레이 기록](https://steamcommunity.com/sharedfiles/filedetails/?id=970470902) · [발사 확정음 공식 노트](https://steamdb.info/patchnotes/5063451/)

v1.1에서 해상도·전체화면 옵션이 게임 내 설정으로 옮겨졌다. 게임패드 진동도 설정에서 제어할 수 있다. Steam 제품 페이지에는 업적과 통계가 표시된다.  원작 멀티플레이에는 메인 메뉴 전역 채팅 설정, 경쟁 리더보드와 Remote Play 지원도 있다.  [설정 변경 공식 공지](https://steamcommunity.com/app/326460/announcements/) · [Steam 기능 표기](https://store.steampowered.com/app/326460/ShellShock_Live/)

## 12. 버전 차이와 미확인 항목

- **v1.0 · 2020-05-22.** 전장 드론, ×3 피해 버프, 사격장 Scenario Editor, Star Badge, 보너스 미션 10개, Overcharge·Fortify와 상점 아이템 구매의 근거가 있다.  멀티플레이 변경에는 Vortex와 아군 조준 표시가 있다.  [개발자 v1.0 원문](https://steamcommunity.com/games/shellshocklive/announcements/detail/4659482226216212397) · [패치 노트 보존본](https://steamdb.info/patchnotes/5063451/)
- **v1.1 · 2023-03-31.** 회복과 무기 24개, Dogtag·Cosmetic Points·Daily Challenges, 사격장 바람, 포털 번호를 추가했다.  멀티플레이 변경에는 관전 미니게임, 시작 무기 수 옵션, Cage Match, Ranked 옵션이 있다.  [공식 Steam 공지](https://steamcommunity.com/app/326460/announcements/)
- **v1.1.1 · 2023-05-20.** 부품·Dogtag 추가와 개별 무기 상호작용 수정이 확인된다.  멀티플레이 변경에는 Flare, Deathmatch·Assassin XP 변경, Charge·Points의 회복 무기 제외가 있다. 구 위키의 Deathmatch 1.3배와 Assassin 1.45배는 이전 수치다.  [공식 Steam 공지](https://steamcommunity.com/app/326460/announcements/)

- **플랫폼.** 2022년 모바일 출시 공지는 iOS와 Android 간 크로스플레이를 지원하고 모바일과 그 외 플랫폼은 다른 개발 경로라고 밝혔다. 2023년 5월 개발자 로드맵 당시 Xbox·PlayStation은 v1.0이라고 표기됐다. 두 내용 모두 해당 날짜의 기록이며 2026년의 플랫폼별 모든 기능·연동 상태를 확정하는 근거로 쓰기 어렵다. Flash판 ShellShock Live 1·2와 별도 타이틀 ShellShot Arena 역시 본 분석의 Steam판 범위 밖이다. [모바일 출시·콘솔 로드맵](https://steamcommunity.com/app/326460/announcements/) · [개발사 게임 구분](https://www.kchampgames.com/)


| 공개 자료의 한계 | 확인이 필요한 값 |
| --- | --- |
| 탄도·충돌 | 파워와 속도의 변환, 바람 계수, 탄종별 업데이트 순서와 정밀 충돌 |
| 무기·아이템 | 예외 무기의 XP 상한, 실드 관통 전체 목록, 아이템 레벨별 현재 유효값 |
| 경기·경제 | 보급·지형 재형성 시점, 드롭 확률, 총 XP 배율의 결합·반올림 |

 | 서비스 | 전체 로비 옵션 조합, 평점 공식, 토너먼트 세부 설정, 플랫폼별 패치 차이 |

## 13. 시스템 결합 분석

**한 번의 조준에 세 종류의 판단이 겹친다.** 지형과 바람은 탄도 문제, 보유 탄은 사용할 수 있는 해법, 범퍼·포털·피해 배율은 경로상 목표를 바꾼다. 같은 탱크 배치도 저각 정밀탄, 굴착탄, 반사용 탄 중 무엇이 있는지에 따라 다른 퍼즐이 된다.

**같은 탄도라도 전투마다 성공 조건을 달리할 수 있다.**  일반 포격은 피해와 생존을, Rebound와 Vortex는 경로 이력을, Marksman은 명중 여부를, Shoccer는 공을 밀어 얻은 골을 평가한다.  전투 시뮬레이션의 결과와 목표 판정을 분리해서 읽으면 맵과 탄을 재사용하면서 게임의 판단을 바꾸는 구조가 보인다.

**자리의 가치가 매 턴 갱신된다.** 지형 파괴는 지금 피해를 줄 수 있을 뿐 아니라 상대의 이동과 다음 사선에 영향을 남긴다. 이동 연료·Track, 지형 생성, 순간이동과 제트팩은 그 위험을 해소하는 다른 수단이다. 오래 유지되는 엄폐가 없기에 포격을 잘하더라도 위치 관리가 계속 필요하다.

**사용 경험이 수집과 성장으로 연결된다.** 무기를 획득해 슬롯을 늘리는 계정 진행, 경기 안에서 그 무기를 받을 기회, 실제 사용으로 다음 티어를 여는 무기 XP가 서로 맞물린다. 미션과 도전과제는 그 루프에 반사, 지원, 여러 모드처럼 평소에 잘 하지 않는 행동을 끌어들인다.

**FortRogue의 관련 문서.** ShellShock Live의 계정용 탱크 업그레이드는 Chassis·Track·Gun·Luck 축을 비교하는 자료이고, FortRogue의 런 중 Perk 획득 규칙은 별도 기획에 정의되어 있다. 무기 제작에서도 계열·티어의 분류와 FortRogue의 실제 ShellEffect 조합을 구분해 읽을 수 있다. [무기 카탈로그](SHELLSHOCK_LIVE_REFERENCE.md) · [FortRogue 적용 설계](SHELLSHOCK_TO_FORTROGUE_DESIGN.md) · [Perk 분석](PERK_CONCEPTS.md) · [아트 디렉션](ART_DIRECTION.md)
-->
