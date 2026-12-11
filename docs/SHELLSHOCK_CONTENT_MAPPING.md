# ShellShock Live 콘텐츠 대응표

[Steam판 무기 카탈로그](SHELLSHOCK_LIVE_REFERENCE.md)와 [기존 시안 분류](../game/shellshock-reference-data.js)를 기준으로 원본 165계열을 대조했다. 원본 이름은 비교용으로 기록했다. 발사 수와 동작은 FortRogue의 전투와 런에 맞춰 재해석했으며, 시안의 발사 수에는 추정값이 포함된다.

원본 442개 항목을 무기 181개, 무기 전용 퍽 257개, 회복 아이템 4개에 대응했다. 일부 상위 티어의 주된 동작은 새 무기로 분리했다.

## 무기와 티어

| 계열 | 1티어 | 2티어 | 3티어 | 4티어 |
| --- | --- | --- | --- | --- |
| 1 | Shot → 무기 `shell` | Big Shot → 무기 `heavy` | Heavy Shot → 전용 `ordnance-001-t3` | Massive Shot → 전용 `ordnance-001-t4` |
| 2 | Three-Ball → 무기 `scatter` | Five-Ball → 전용 `ordnance-002-t2` | Eleven-Ball → 전용 `ordnance-002-t3` | TwentyFive-Ball → 무기 `fan-barrage` |
| 3 | One-Bounce → 무기 `skipshot` | Three-Bounce → 무기 `ricochet` | Five-Bounce → 전용 `ordnance-003-t3` | Seven-Bounce → 전용 `ordnance-003-t4` |
| 4 | Digger → 무기 `drill` | Mega-Digger → 무기 `deep-drill` | Excavation → 전용 `ordnance-004-t3` | — |
| 5 | Grenade → 무기 `ordnance-005` | Tri-Nade → 전용 `ordnance-005-t2` | Multi-Nade → 전용 `ordnance-005-t3` | Grenade Storm → 전용 `ordnance-005-t4` |
| 6 | Stream → 무기 `ordnance-006` | Creek → 전용 `ordnance-006-t2` | River → 전용 `ordnance-006-t3` | Tsunami → 전용 `ordnance-006-t4` |
| 7 | Flame → 무기 `ordnance-007` | Blaze → 전용 `ordnance-007-t2` | Inferno → 전용 `ordnance-007-t3` | — |
| 8 | Roller → 무기 `creeper` | Heavy Roller → 무기 `roller` | Groller → 전용 `ordnance-008-t3` | — |
| 9 | Back-Roller → 무기 `ordnance-009` | Heavy Back-Roller → 전용 `ordnance-009-t2` | Back-Groller → 전용 `ordnance-009-t3` | — |
| 10 | Splitter → 무기 `airburst` | Double-Splitter → 전용 `ordnance-010-t2` | Super-Splitter → 전용 `ordnance-010-t3` | SplitterChain → 전용 `ordnance-010-t4` |
| 11 | Breaker → 무기 `cluster` | Double-Breaker → 전용 `ordnance-011-t2` | Super-Breaker → 전용 `ordnance-011-t3` | BreakerChain → 전용 `ordnance-011-t4` |
| 12 | Twinkler → 무기 `ordnance-012` | Sparkler → 전용 `ordnance-012-t2` | Crackler → 전용 `ordnance-012-t3` | — |
| 13 | Sniper → 무기 `needle` | Sub-Sniper → 전용 `ordnance-013-t2` | Smart Snipe → 전용 `ordnance-013-t3` | — |
| 14 | Cactus → 무기 `ordnance-014` | Cactus Strike → 전용 `ordnance-014-t2` | — | — |
| 15 | Bulger → 무기 `ordnance-015` | Big Bulger → 전용 `ordnance-015-t2` | — | — |
| 16 | Sinkhole → 무기 `ordnance-016` | Area Strike → 전용 `ordnance-016-t2` | Area Attack → 전용 `ordnance-016-t3` | — |
| 17 | RapidFire → 무기 `ordnance-017` | Shotgun → 전용 `ordnance-017-t2` | Burst-Fire → 전용 `ordnance-017-t3` | Gatling Gun → 전용 `ordnance-017-t4` |
| 18 | Tunneler → 무기 `ordnance-018` | Torpedoes → 전용 `ordnance-018-t2` | Tunnel Strike → 전용 `ordnance-018-t3` | Mega Tunneler → 무기 `ordnance-018-4` |
| 19 | Horizon → 무기 `ordnance-019` | Sweeper → 전용 `ordnance-019-t2` | — | — |
| 20 | Air Strike → 무기 `thunderhead` | Helicopter Strike → 전용 `ordnance-020-t2` | AC-130 → 전용 `ordnance-020-t3` | Artillery → 전용 `ordnance-020-t4` |
| 21 | Flower → 무기 `ordnance-021` | Bouquet → 전용 `ordnance-021-t2` | — | — |
| 22 | Guppies → 무기 `ordnance-022` | Minnows → 전용 `ordnance-022-t2` | Goldfish → 전용 `ordnance-022-t3` | — |
| 23 | Earthquake → 무기 `quake` | Mega-Quake → 전용 `ordnance-023-t2` | — | — |
| 24 | Banana → 무기 `ordnance-024` | Banana Split → 전용 `ordnance-024-t2` | Banana Bunch → 전용 `ordnance-024-t3` | — |
| 25 | Snake → 무기 `ordnance-025` | Python → 전용 `ordnance-025-t2` | Cobra → 전용 `ordnance-025-t3` | — |
| 26 | Zipper → 무기 `ordnance-026` | Double Zipper → 전용 `ordnance-026-t2` | Zipper Quad → 무기 `ordnance-026-3` | — |
| 27 | Bounsplode → 무기 `ordnance-027` | Double-Bounsplode → 전용 `ordnance-027-t2` | Triple-Bounsplode → 전용 `ordnance-027-t3` | — |
| 28 | Glock → 무기 `ordnance-028` | M9 → 전용 `ordnance-028-t2` | Desert Eagle → 전용 `ordnance-028-t3` | — |
| 29 | Dead Weight → 무기 `ordnance-029` | Dead Riser → 무기 `ordnance-029-2` | — | — |
| 30 | Pixel → 무기 `ordnance-030` | Mega-Pixel → 전용 `ordnance-030-t2` | Super-Pixel → 전용 `ordnance-030-t3` | Ultra-Pixel → 전용 `ordnance-030-t4` |
| 31 | Builder → 무기 `bulwark` | Mega Builder → 무기 `levee` | Construction → 전용 `ordnance-031-t3` | — |
| 32 | Static → 무기 `ordnance-032` | Static Link → 전용 `ordnance-032-t2` | Static Chain → 전용 `ordnance-032-t3` | — |
| 33 | Molehill → 무기 `ordnance-033` | Moles → 전용 `ordnance-033-t2` | — | — |
| 34 | Counter 3000 → 무기 `ordnance-034` | Counter 4000 → 전용 `ordnance-034-t2` | Counter 5000 → 전용 `ordnance-034-t3` | Counter 6000 → 전용 `ordnance-034-t4` |
| 35 | Hover-Ball → 무기 `ordnance-035` | Heavy Hover-Ball → 전용 `ordnance-035-t2` | — | — |
| 36 | Ringer → 무기 `ordnance-036` | Heavy Ringer → 전용 `ordnance-036-t2` | Olympic Ringer → 전용 `ordnance-036-t3` | — |
| 37 | Rainbow → 무기 `ordnance-037` | MegaRainbow → 전용 `ordnance-037-t2` | — | — |
| 38 | Moons → 무기 `ordnance-038` | Orbitals → 전용 `ordnance-038-t2` | — | — |
| 39 | Mini-Pinger → 무기 `ordnance-039` | Pinger → 전용 `ordnance-039-t2` | Ping Flood → 전용 `ordnance-039-t3` | — |
| 40 | Shank → 무기 `ordnance-040` | Dagger → 전용 `ordnance-040-t2` | Sword → 전용 `ordnance-040-t3` | — |
| 41 | Bolt → 무기 `ordnance-041` | Lightning → 전용 `ordnance-041-t2` | 2012 → 무기 `ordnance-041-3` | — |
| 42 | Gravies → 무기 `ordnance-042` | Gravits → 전용 `ordnance-042-t2` | — | — |
| 43 | Spiker → 무기 `ordnance-043` | Super Spiker → 전용 `ordnance-043-t2` | — | — |
| 44 | Disco Ball → 무기 `ordnance-044` | Groovy Ball → 전용 `ordnance-044-t2` | — | — |
| 45 | Boomerang → 무기 `ordnance-045` | Big Boomerang → 전용 `ordnance-045-t2` | — | — |
| 46 | Tadpoles → 무기 `ordnance-046` | Frogs → 전용 `ordnance-046-t2` | Bullfrog → 전용 `ordnance-046-t3` | — |
| 47 | Mini-V → 무기 `ordnance-047` | Flying-V → 전용 `ordnance-047-t2` | — | — |
| 48 | Yin Yang → 무기 `ordnance-048` | Yin Yang Yong → 무기 `ordnance-048-2` | — | — |
| 49 | Fireworks → 무기 `ordnance-049` | Grand Finale → 전용 `ordnance-049-t2` | Pyrotechnics → 전용 `ordnance-049-t3` | — |
| 50 | Water Balloon → 무기 `ordnance-050` | Water Trio → 전용 `ordnance-050-t2` | Water Fight → 전용 `ordnance-050-t3` | — |
| 51 | Magnets → 무기 `ordnance-051` | Attractoids → 전용 `ordnance-051-t2` | — | — |
| 52 | Arrow → 무기 `ordnance-052` | Bow & Arrow → 전용 `ordnance-052-t2` | Flaming Arrow → 전용 `ordnance-052-t3` | — |
| 53 | Driller → 무기 `ordnance-053` | Slammer → 전용 `ordnance-053-t2` | — | — |
| 54 | Quicksand → 무기 `ordnance-054` | Desert → 전용 `ordnance-054-t2` | — | — |
| 55 | Jumper → 무기 `ordnance-055` | Triple-Jumper → 전용 `ordnance-055-t2` | — | — |
| 56 | Spaz → 무기 `ordnance-056` | Spazzer → 전용 `ordnance-056-t2` | Spaztastic → 전용 `ordnance-056-t3` | — |
| 57 | Pinata → 무기 `ordnance-057` | Fiesta → 전용 `ordnance-057-t2` | — | — |
| 58 | Shockwave → 무기 `ordnance-058` | Sonic Pulse → 전용 `ordnance-058-t2` | — | — |
| 59 | Bounder → 무기 `ordnance-059` | Double Bounder → 전용 `ordnance-059-t2` | Triple Bounder → 전용 `ordnance-059-t3` | — |
| 60 | UZI → 무기 `ordnance-060` | MP5 → 전용 `ordnance-060-t2` | P90 → 전용 `ordnance-060-t3` | — |
| 61 | Sticky Bomb → 무기 `sticky` | Sticky Trio → 전용 `ordnance-061-t2` | Mine Layer → 무기 `ordnance-061-3` | Sticky Rain → 무기 `ordnance-061-4` |
| 62 | Fleet → 무기 `ordnance-062` | Heavy Fleet → 전용 `ordnance-062-t2` | Super Fleet → 전용 `ordnance-062-t3` | Squadron → 전용 `ordnance-062-t4` |
| 63 | Rain → 무기 `ordnance-063` | Hail → 전용 `ordnance-063-t2` | — | — |
| 64 | Sillyballs → 무기 `ordnance-064` | Wackyballs → 전용 `ordnance-064-t2` | Crazyballs → 전용 `ordnance-064-t3` | — |
| 65 | Napalm → 무기 `ordnance-065` | Heavy Napalm → 전용 `ordnance-065-t2` | FireStorm → 전용 `ordnance-065-t3` | — |
| 66 | Saw Blade → 무기 `ordnance-066` | Rip Saw → 전용 `ordnance-066-t2` | Diamond Blade → 전용 `ordnance-066-t3` | — |
| 67 | Sunburst → 무기 `ordnance-067` | Solar Flare → 전용 `ordnance-067-t2` | — | — |
| 68 | Synclets → 무기 `ordnance-068` | Super-Synclets → 전용 `ordnance-068-t2` | — | — |
| 69 | Payload → 무기 `ordnance-069` | Magic Shower → 무기 `ordnance-069-2` | — | — |
| 70 | Shadow → 무기 `ordnance-070` | Darkshadow → 전용 `ordnance-070-t2` | Deathshadow → 전용 `ordnance-070-t3` | — |
| 71 | X Attack → 무기 `ordnance-071` | O Attack → 전용 `ordnance-071-t2` | — | — |
| 72 | Carpet Bomb → 무기 `ordnance-072` | Carpet Fire → 전용 `ordnance-072-t2` | Incendiary Bombs → 전용 `ordnance-072-t3` | — |
| 73 | Baby Seagull → 무기 `ordnance-073` | Seagull → 전용 `ordnance-073-t2` | Mama Seagull → 전용 `ordnance-073-t3` | — |
| 74 | Shrapnel → 무기 `ordnance-074` | Shredders → 전용 `ordnance-074-t2` | — | — |
| 75 | Penetrator → 무기 `ordnance-075` | Penetrator v2 → 전용 `ordnance-075-t2` | — | — |
| 76 | Jammer → 무기 `ordnance-076` | Jiver → 전용 `ordnance-076-t2` | Rocker → 전용 `ordnance-076-t3` | — |
| 77 | Chunklet → 무기 `ordnance-077` | Chunker → 전용 `ordnance-077-t2` | — | — |
| 78 | Bouncy Ball → 무기 `ordnance-078` | Super Ball → 전용 `ordnance-078-t2` | — | — |
| 79 | Minions → 무기 `ordnance-079` | Many-Minions → 전용 `ordnance-079-t2` | — | — |
| 80 | Battering Ram → 무기 `ordnance-080` | Double Ram → 전용 `ordnance-080-t2` | Ram-Squad → 전용 `ordnance-080-t3` | Double Ram-Squad → 전용 `ordnance-080-t4` |
| 81 | Asteroids → 무기 `ordnance-081` | Comets → 전용 `ordnance-081-t2` | Asteroid Storm → 전용 `ordnance-081-t3` | — |
| 82 | Spider → 무기 `ordnance-082` | Tarantula → 전용 `ordnance-082-t2` | Daddy Longlegs → 전용 `ordnance-082-t3` | Black Widow → 전용 `ordnance-082-t4` |
| 83 | Rampage → 무기 `ordnance-083` | Riot → 전용 `ordnance-083-t2` | — | — |
| 84 | M4 → 무기 `ordnance-084` | M16 → 전용 `ordnance-084-t2` | AK-47 → 전용 `ordnance-084-t3` | — |
| 85 | Clover → 무기 `ordnance-085` | Four Leaf Clover → 전용 `ordnance-085-t2` | — | — |
| 86 | 3D-Bomb → 무기 `ordnance-086` | 2x3D → 전용 `ordnance-086-t2` | 3x3D → 전용 `ordnance-086-t3` | — |
| 87 | Snowball → 무기 `ordnance-087` | Snowstorm → 전용 `ordnance-087-t2` | — | — |
| 88 | Spotter → 무기 `ordnance-088` | Spotter XL → 전용 `ordnance-088-t2` | Spotter XXL → 전용 `ordnance-088-t3` | — |
| 89 | Fighter Jet → 무기 `ordnance-089` | Heavy Jet → 전용 `ordnance-089-t2` | — | — |
| 90 | Bounstrike → 무기 `ordnance-090` | Bounstream → 전용 `ordnance-090-t2` | Bounstorm → 전용 `ordnance-090-t3` | — |
| 91 | StarFire → 무기 `ordnance-091` | Shooting Star → 전용 `ordnance-091-t2` | — | — |
| 92 | Bee Hive → 무기 `ordnance-092` | Killer Bees → 전용 `ordnance-092-t2` | Wasps → 전용 `ordnance-092-t3` | — |
| 93 | Dual-Roller → 무기 `ordnance-093` | Spreader → 전용 `ordnance-093-t2` | — | — |
| 94 | Partition → 무기 `ordnance-094` | Division → 전용 `ordnance-094-t2` | — | — |
| 95 | BFG-1000 → 무기 `ordnance-095` | BFG-9000 → 전용 `ordnance-095-t2` | — | — |
| 96 | Train → 무기 `ordnance-096` | Express → 전용 `ordnance-096-t2` | — | — |
| 97 | Mini-Turret → 무기 `ordnance-097` | Turret Mob → 전용 `ordnance-097-t2` | — | — |
| 98 | Kamikaze → 무기 `ordnance-098` | Suicide Bomber → 전용 `ordnance-098-t2` | — | — |
| 99 | Nuke → 무기 `ordnance-099` | MegaNuke → 전용 `ordnance-099-t2` | — | — |
| 100 | Black Hole → 무기 `ordnance-100` | Cosmic Rift → 전용 `ordnance-100-t2` | — | — |
| 101 | Bumper Bombs → 무기 `ordnance-101` | Bumper Array → 전용 `ordnance-101-t2` | Bumper Assault → 전용 `ordnance-101-t3` | — |
| 102 | BreakerMadness → 무기 `ordnance-102` | BreakerMania → 전용 `ordnance-102-t2` | — | — |
| 103 | Homing Missile → 무기 `ordnance-103` | Homing Rockets → 전용 `ordnance-103-t2` | — | — |
| 104 | Puzzler → 무기 `ordnance-104` | Deceiver → 전용 `ordnance-104-t2` | Baffler → 전용 `ordnance-104-t3` | — |
| 105 | Rocket Fire → 무기 `ordnance-105` | Rocket Cluster → 전용 `ordnance-105-t2` | Flurry → 전용 `ordnance-105-t3` | — |
| 106 | Pentagram → 무기 `ordnance-106` | Pentaslam → 전용 `ordnance-106-t2` | — | — |
| 107 | Radar → 무기 `ordnance-107` | Sonar → 전용 `ordnance-107-t2` | Lidar → 전용 `ordnance-107-t3` | — |
| 108 | Laser Beam → 무기 `ordnance-108` | Great Beam → 전용 `ordnance-108-t2` | Ultra Beam → 전용 `ordnance-108-t3` | Master Beam → 전용 `ordnance-108-t4` |
| 109 | Tweeter → 무기 `ordnance-109` | Squawker → 전용 `ordnance-109-t2` | Woofer → 전용 `ordnance-109-t3` | — |
| 110 | Acid Rain → 무기 `ordnance-110` | Acid Hail → 전용 `ordnance-110-t2` | — | — |
| 111 | Sunflower → 무기 `ordnance-111` | Helianthus → 전용 `ordnance-111-t2` | — | — |
| 112 | Taser → 무기 `ordnance-112` | Heavy Taser → 전용 `ordnance-112-t2` | — | — |
| 113 | Sausage → 무기 `ordnance-113` | Bratwurst → 전용 `ordnance-113-t2` | Kielbasa → 전용 `ordnance-113-t3` | — |
| 114 | Jackpot → 무기 `ordnance-114` | Mega-Jackpot → 전용 `ordnance-114-t2` | Ultra-Jackpot → 전용 `ordnance-114-t3` | Lottery → 전용 `ordnance-114-t4` |
| 115 | Early Bird → 무기 `ordnance-115` | Early Worm → 전용 `ordnance-115-t2` | — | — |
| 116 | Recruiter → 무기 `ordnance-116` | Enroller → 전용 `ordnance-116-t2` | Enlister → 전용 `ordnance-116-t3` | — |
| 117 | Fury → 무기 `ordnance-117` | Rage → 전용 `ordnance-117-t2` | — | — |
| 118 | Relocator → 무기 `ordnance-118` | Displacement Bomb → 전용 `ordnance-118-t2` | — | — |
| 119 | Imploder → 무기 `ordnance-119` | Ultimate Imploder → 전용 `ordnance-119-t2` | — | — |
| 120 | Stone → 무기 `ordnance-120` | Boulder → 전용 `ordnance-120-t2` | Fireball → 전용 `ordnance-120-t3` | — |
| 121 | Cat → 무기 `ordnance-121` | Kittens → 전용 `ordnance-121-t2` | Super Cat → 전용 `ordnance-121-t3` | Cats and Dogs → 전용 `ordnance-121-t4` |
| 122 | Ghost Bomb → 무기 `ordnance-122` | Ghostlets → 전용 `ordnance-122-t2` | — | — |
| 123 | Flasher → 무기 `ordnance-123` | Strobie → 전용 `ordnance-123-t2` | Rave → 전용 `ordnance-123-t3` | — |
| 124 | Sprouter → 무기 `ordnance-124` | Blossom → 전용 `ordnance-124-t2` | — | — |
| 125 | Square → 무기 `ordnance-125` | Hexagon → 전용 `ordnance-125-t2` | Octagon → 전용 `ordnance-125-t3` | — |
| 126 | Wacky Cluster → 무기 `ordnance-126` | Kooky Cluster → 전용 `ordnance-126-t2` | Crazy Cluster → 전용 `ordnance-126-t3` | — |
| 127 | Satellite → 무기 `ordnance-127` | UFO → 전용 `ordnance-127-t2` | — | — |
| 128 | Palm → 무기 `ordnance-128` | Double Palm → 전용 `ordnance-128-t2` | Triple Palm → 전용 `ordnance-128-t3` | — |
| 129 | ShockShell → 무기 `ordnance-129` | ShockShell Trio → 전용 `ordnance-129-t2` | — | — |
| 130 | Fountain → 무기 `ordnance-130` | Waterworks → 전용 `ordnance-130-t2` | Sprinkler → 전용 `ordnance-130-t3` | — |
| 131 | Flattener → 무기 `ordnance-131` | Wall → 전용 `ordnance-131-t2` | Fortress → 전용 `ordnance-131-t3` | Funnel → 무기 `ordnance-131-4` |
| 132 | Chicken-Fling → 무기 `ordnance-132` | Chicken-Hurl → 전용 `ordnance-132-t2` | Chicken-Launch → 전용 `ordnance-132-t3` | — |
| 133 | Mad Birds → 무기 `ordnance-133` | Furious Birds → 전용 `ordnance-133-t2` | Livid Birds → 전용 `ordnance-133-t3` | — |
| 134 | Pepper → 무기 `ordnance-134` | Salt and Pepper → 전용 `ordnance-134-t2` | Paprika → 전용 `ordnance-134-t3` | Cayenne → 전용 `ordnance-134-t4` |
| 135 | Needler → 무기 `ordnance-135` | Dual Needler → 전용 `ordnance-135-t2` | — | — |
| 136 | Beacon → 무기 `ordnance-136` | Beaconator → 전용 `ordnance-136-t2` | — | — |
| 137 | Kernels → 무기 `ordnance-137` | Popcorn → 전용 `ordnance-137-t2` | Burnt Popcorn → 전용 `ordnance-137-t3` | — |
| 138 | Chopper → 무기 `ordnance-138` | Apache → 전용 `ordnance-138-t2` | — | — |
| 139 | Flintlock → 무기 `ordnance-139` | Blunderbuss → 전용 `ordnance-139-t2` | — | — |
| 140 | SkullShot → 무기 `ordnance-140` | Skeleton → 전용 `ordnance-140-t2` | — | — |
| 141 | Pinpoint → 무기 `ordnance-141` | Needles → 전용 `ordnance-141-t2` | Pins and Needles → 무기 `ordnance-141-3` | — |
| 142 | Fat Stacks → 무기 `ordnance-142` | Dolla Bills → 전용 `ordnance-142-t2` | Make-It-Rain → 전용 `ordnance-142-t3` | — |
| 143 | God Rays → 무기 `ordnance-143` | Deity → 전용 `ordnance-143-t2` | — | — |
| 144 | Hidden Blade → 무기 `ordnance-144` | Secret Blade → 전용 `ordnance-144-t2` | Concealed Blade → 전용 `ordnance-144-t3` | — |
| 145 | Portal Gun → 무기 `ordnance-145` | ASHPD → 전용 `ordnance-145-t2` | — | — |
| 146 | Drone → 무기 `ordnance-146` | Heavy Drone → 전용 `ordnance-146-t2` | — | — |
| 147 | Volcano → 무기 `ordnance-147` | Eruption → 전용 `ordnance-147-t2` | — | — |
| 148 | Throwing Star → 무기 `ordnance-148` | Multi-Star → 전용 `ordnance-148-t2` | Ninja → 전용 `ordnance-148-t3` | — |
| 149 | Skeet → 무기 `ordnance-149` | Olympic Skeet → 전용 `ordnance-149-t2` | — | — |
| 150 | Tangent Fire → 무기 `ordnance-150` | Tangent Attack → 전용 `ordnance-150-t2` | Tangent Assault → 전용 `ordnance-150-t3` | — |
| 151 | Summoner → 무기 `ordnance-151` | Mage → 전용 `ordnance-151-t2` | — | — |
| 152 | Travelers → 무기 `ordnance-152` | Scavengers → 전용 `ordnance-152-t2` | — | — |
| 153 | Jack-o-Lantern → 무기 `ordnance-153` | Jack-o-Vomit → 전용 `ordnance-153-t2` | — | — |
| 154 | Wicked Witch → 무기 `ordnance-154` | Witches Broom → 전용 `ordnance-154-t2` | Ghouls → 전용 `ordnance-154-t3` | — |
| 155 | Botherer → 무기 `ordnance-155` | Tormentor → 전용 `ordnance-155-t2` | Punisher → 전용 `ordnance-155-t3` | — |
| 156 | Oddball → 무기 `ordnance-156` | Oddbomb → 전용 `ordnance-156-t2` | — | — |
| 157 | Permaroller → 무기 `ordnance-157` | Heavy Permaroller → 전용 `ordnance-157-t2` | — | — |
| 158 | CropDuster → 무기 `ordnance-158` | NoxiousDuster → 전용 `ordnance-158-t2` | ToxicDuster → 전용 `ordnance-158-t3` | — |
| 159 | PongSlam → 무기 `ordnance-159` | PyroSlam → 무기 `ordnance-159-2` | — | — |
| 160 | Small Potion → 아이템 `repair` | Medium Potion → 아이템 `field-repair` | Large Potion → 아이템 `trauma-repair` | Huge Potion → 아이템 `reserve-repair` |
| 161 | Health Aura → 무기 `ordnance-161` | Health Aura+ → 전용 `ordnance-161-t2` | Health Aura++ → 전용 `ordnance-161-t3` | — |
| 162 | Wanderer → 무기 `ordnance-162` | Double Wanderer → 전용 `ordnance-162-t2` | Triple Wanderer → 전용 `ordnance-162-t3` | — |
| 163 | CensorBar → 무기 `ordnance-163` | RestrictedBar → 전용 `ordnance-163-t2` | RedactedBar → 전용 `ordnance-163-t3` | — |
| 164 | Kiss → 무기 `ordnance-164` | French Kiss → 전용 `ordnance-164-t2` | Smooch → 전용 `ordnance-164-t3` | — |
| 165 | Confuser → 무기 `ordnance-165` | Super-Confuser → 전용 `ordnance-165-t2` | Mega-Confuser → 전용 `ordnance-165-t3` | — |

## 탱크 업그레이드

4축과 12개 스킬을 공용 퍽으로 가져왔다. 상자 관련 효과는 고철과 전투 보상에 반영한다. [업그레이드 자료](https://shellshocklive.fandom.com/wiki/Upgrades)

| 원본 | 공용 퍽 | 효과 |
| --- | --- | --- |
| Chassis | 보강 장갑 (`reinforced-armor`) | 최대 실드 +10 |
| Heavy Plating | 복원 장갑 (`recover-armor`) | 최대 실드 +6, 매 턴 실드 +2 |
| Advanced Internals | 내부 정비 (`internal-care`) | 턴 시작 체력 +2 |
| Adaptive Electronics | 적응형 회로 (`adaptive-system`) | 턴 시작 체력 +2, 실드 +2, 최대 실드 +5 |
| Track | 경사 구동계 (`slope-drive`) | 최대 등판 경사 +10° |
| Expanded Fuel Tank | 보조 연료통 (`fuel-reserve`) | 이동력 +10 |
| Fuel Efficient Engine | 연료 절약 구동계 (`efficient-drive`) | 이동력 +20 |
| Pressurized Fuel Tank | 가압 연료통 (`pressure-tank`) | 이동력 +30 |
| Gun | 정밀 격발기 (`critical-hammer`) | 치명타 확률 +8%p |
| Reinforced Barrel | 내압 포신 (`pressure-bore`) | 치명타 배율 +15%p, 확률 +3%p |
| Anti-Tank Missiles | 관통 뇌관 (`penetrating-fuse`) | 치명타 배율 +22%p, 확률 +5%p |
| Helical Grooves | 나선 강선 (`helical-bore`) | 치명타 배율 +35%p, 확률 +8%p |
| Luck | 선별 감각 (`rare-find`) | 희귀 이상 보상 등장 확률 증가 |
| Hefty Haul | 장갑 회수 (`salvage-shield`) | 최대 실드 +8, 전투 승리 시 고철 +5 |
| Extra Items | 여분 보급 (`extra-supplies`) | 아이템 보상 등장 가중치 +55% |
| Grappling Hook | 회수 도르래 (`salvage-reel`) | 전투 승리 시 고철 +8 |

## 아이템

보급 상자는 보유 무기를 지원한다. [아이템 자료](https://shellshocklive.fandom.com/wiki/Items)

| 원본 | FortRogue 아이템 | 효과 |
| --- | --- | --- |
| Overcharge | 강화 장약 (`boost`) | 다음 발 피해 +25% |
| Fortify | 장갑 고정제 (`brace`) | 다음 적 턴 받는 피해 25% 감소 |
| Teleport | 긴급 도약기 (`warp-kit`) | 무작위 방향으로 위치 이동 |
| Jet Pack | 제트팩 (`jetpack`) | 위치 이동 |
| Supply Drop | 탄약 보급 상자 (`reload-crate`) | 보유 무기에 탄약 1발 보충 또는 재사용 대기 1턴 감소 |
| EMP Blast | 교란 펄스 (`emp-charge`) | 주변 적의 다음 포격 차단 |
| Shield | 장막 장치 (`shield-kit`) | 다음 적 턴 받는 포격 피해 차단 |
| Tracer | 궤적 표시기 (`tracer`) | 다음 발의 예상 탄도를 표시 |

## 공용 퍽의 조합

Three-Ball 계열처럼 퍼지는 탄은 기존 산개 퍽과 조합할 수 있다. One-Bounce와 Bounsplode 계열의 지형 반사는 도탄, 탄성 가속, 반사 증식으로 확장할 수 있다. Napalm 계열의 잔불과 Kiss 계열의 흡수 효과는 불이야!, 긴 신관, 드라큘라로 여러 무기에 붙일 수 있다.
