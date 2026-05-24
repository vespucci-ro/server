# Vespucci Roleplay — Documentație Completă

> **Platformă**: RAGE:MP (GTA V Multiplayer)  
> **Limbaj**: TypeScript (Client + Server)  
> **Frontend**: Astro.js 6 + Vue 3 + Pinia (CEF)  
> **Bază de Date**: PostgreSQL + Redis (cache)  
> **ORM**: Sequelize  
> **Server backend**: Node.js (HTTP pe port 22011)

---

## Cuprins

1. [Arhitectura Generală](#1-arhitectura-generală)
2. [Server-Side Modules](#2-server-side-modules)
3. [Client-Side Modules](#3-client-side-modules)
4. [CEF Frontend](#4-cef-frontend)
5. [Shared Configuration](#5-shared-configuration)
6. [Database Schema](#6-database-schema)
7. [Fluxuri de Date Esențiale](#7-fluxuri-de-date-esențiale)

---

## 1. Arhitectura Generală

```
┌─────────────────────────────────────────────────────────────────┐
│                          RAGE:MP Server                          │
│  PostgreSQL (Sequelize ORM) ◄── Redis Cache ──► Server (TS)     │
│        ▲                            │                            │
│        │                            ▼                            │
│        │                    Remote Events/Procs                   │
│        │                            │                            │
│        └────────────────────────────┼────────────────────────────┘
│                                     │                            │
│        ┌────────────────────────────┼────────────────────────────┐
│        │                  Player Client (TS)                     │
│        │                     NUI Bridge                          │
│        │                            │                            │
│        │                            ▼                            │
│        │                  CEF Browser (Vue 3)                    │
│        │ ┌──────────────────────────────────────────────────┐    │
│        │ │  Layout.vue (God Component)                     │    │
│        │ │  ├── HUD, Chat, Inventory                        │    │
│        │ │  ├── Phone (25+ apps)                            │    │
│        │ │  ├── Admin Tools (MapObject, AnimSeq, etc.)      │    │
│        │ │  ├── Shops, Banking, MDT, Arena, Battlepass       │    │
│        │ │  └── 150+ componente condiționale                │    │
│        │ └──────────────────────────────────────────────────┘    │
│        └─────────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────────────┘
```

### Tehnologii Cheie

| Componentă | Tehnologie |
|---|---|
| **Server** | TypeScript, Node.js |
| **Client** | TypeScript, RAGE:MP Natives |
| **UI (CEF)** | Astro.js, Vue 3 (Composition API), Pinia, Tailwind CSS |
| **Bază de date** | PostgreSQL 15+, Redis (cache) |
| **ORM** | Sequelize 6 |
| **Backend CEF** | Node.js HTTP (port 22011) + Stripe |
| **Discord** | Webhook-uri pentru loguri (admin, join, plăți, etc.) |
| **Cache** | Redis (ioredis) transparent pe toate query-urile Sequelize |

---

## 2. Server-Side Modules

### 2.1 Core Systems

#### `src/server/index.ts` — Entry Point
- Orchestrator al tuturor modulelor server
- Importă secvențial: setup, discord, players, chat, inventory, admin, weather, vehicles, weapons, jobs, factions, phone, police, MDT, etc.
- **Error handling**: Unhandled rejection/catchaught exception cu deduplicare (15s cooldown)
- **Event loop monitor**: Avertizează când event loop e blocat >100ms
- **Discord integration**: Trimite notificări `incomingConnection` pe webhook

#### `src/server/setup.ts` — Configurare Inițială
- Conectare PostgreSQL (sequelize cu connection pooling: max 50, min 10)
- Conectare Redis (cache transparent, fallback la PG dacă Redis e indisponibil)
- Sincronizare modele Sequelize (`sync({ alter: true })`)
- Patch-uri manuale pentru tabele care nu pot fi definite prin Sequelize (ex: `phone_sim_cards`, renaming tabele)

#### `src/server/core/auth.ts` — Autentificare
- La `playerReady`: ascunde playerul, caută contul în DB
- Dacă are parolă → login mode; dacă nu → register mode
- Suportă Discord OAuth verification cu anti-replay attack
- Flow: `playerReady` → `Account.findOne` → `player.call('Auth:Show')`

### 2.2 Players System

#### `src/server/players/join.ts` — Join/Leave
- `playerJoin`: Creează sau găsește `Account` după `rgscId` (fallback serial)
- Salvează snapshot în Redis
- `playerReady`: Trimite base URL-ul CEF-ului

#### `src/server/players/livecache.ts` — Cache în Memorie
- Menține `Map<rgscId, PlayerData>` pentru acces rapid
- Sincronizat cu `playerJoin`, `playerQuit`

#### `src/server/players/save-queue.ts` — Salvare Asincronă
- Queue Redis pentru salvări periodice în DB
- Previne thrashing-ul bazei de date

#### `src/server/players/periodic-save.ts` — Salvare Periodică
- Salvează automat jucătorii la interval regulat

#### `src/server/players/afk.ts` — AFK Detection
- Configurabil: default 120min, VIP bronze 240min → diamond 1440min
- Trigger după 600s de inactivitate
- Challenge anti-bot la 90s de AFK, cu 35s să răspundă

#### **Alte module players**:
- `needs.ts`: Sisteme de foame/sete (valori 0-100)
- `creation.ts`: Creare caracter (nume, prenume, vârstă, înălțime, greutate, aspect)
- `animation.ts`: Animații jucător
- `handsup.ts`: Mâinile sus
- `tackle.ts`: Sistem de placare
- `fingerpointing.ts`: Arătare cu degetul
- `hostage.ts`: Sistem de ostatici
- `voice.ts`: Voice chat (RAGE:MP voice)
- `wheel.ts`: Roata norocului
- `referral.ts`: Sistem de referral

### 2.3 Inventory System

#### `src/server/inventory/index.ts` — Sistem de Inventar
- Cleanup startup: recuperează iteme neclothing din sloturi de clothing, șterge sloturi duplicate, șterge iteme cu definiții inexistente
- Exportă: `InventoryManager`, `getItemDefinition`, `createItem`, `getAllItems`

**Sub-module**:
- `events.ts`: Handlere pentru deschis/închis inventar, folosit iteme
- `commands.ts`: Comenzi /inventory, /item, etc.
- `usables.ts`: Definiții iteme folosibile (mâncare, băutură, truse medicale, etc.)
- `radio.ts`: Sistem radio (frecvențe, sloturi)
- `chest-manager.ts`: Storage global (lăzi, seifuri)
- `ground-drops.ts`: Iteme aruncate pe jos (cu expiry)
- `trunk-access.ts`: Acces portbagaj

### 2.4 Banking System

#### `src/server/banking/index.ts` — Sistem Bancar
- Depunere/retragere (3% taxă, except Diamond VIP)
- Transferuri între jucători (prin număr de telefon)
- Operații atomice cu `sequelize.transaction` și row-level locking
- Log toate tranzacțiile în `BankingTransaction` + Discord webhook
- **Key procs**: `server:banking:withdraw`, `server:banking:deposit`, `phone:banking:transfer`
- **Cryptocurrency**: `crypto.ts` — Portofolii crypto

### 2.5 Vehicle System

#### `src/server/vehicles/garages.ts` — Garaje
- Spawn/despawn vehicule, remote parking
- Cost parcare remote: $35/km, min $150
- VIP slot boosts, blip-uri pentru vehiculele proprii
- Suportă garaje pe apă (bărci)

#### `src/server/vehicles/fuel.ts` — Combustibil
- Cumpărare benzină la stații
- Validare proprietar (vehicle non-owned primește 100% gratis)
- Plată cash/bank
- Integrare cu business-uri (stații deținute de jucători)

#### `src/server/vehicles/tuning.ts` — Tuning
- Multi-category (Body, Wheels, Performance, Paint, etc.)
- Durată instalare per categorie: 8-60s
- Bill-uri cu expirare 5 minute
- Broadcast stare workshop la jucătorii din apropiere
- Sunete networked de reparare

#### `src/server/vehicles/vehicleshop.ts` — Showroom
- Cumpărare vehicule (include stock limitat)
- Spawn în showroom cu test drive

#### **Alte module vehicles**:
- `mechanic.ts`: Reparații
- `drift.ts`: Sistem drift (împreună cu `speedometer.ts` pe client, care are ESP/ABS/launch control)
- `security.ts`: Sisteme de securitate, alarma
- `impound.ts`: Sechestru poliție
- `carwash.ts`: Spălătorie
- `airride.ts`: Suspensii pneumatice
- `trailer_sync.ts`: Sincronizare remorci
- `flatbed_tow.ts`: Tractare cu platformă
- `speedcams.ts`: Camere de viteză
- `scoalasoferi.ts': Școală de șoferi (permise A, B, C)
- `tuning_parts_shop.ts`: Magazin piese tuning
- `oilwells.ts`: Sonde petrol
- `petrolist.ts`: Angajați benzinării

### 2.6 Jobs System

#### `src/server/jobs/index.ts` — Configurare Joburi
- Min hours requirement per job
- Block duty pentru membri de facțiune
- VIP boosts + battlepass rewards

#### Lista completă joburi:

| Job | Fișier | Descriere |
|---|---|---|
| **Pompier** | `jobs/fireman.ts` | Stins incendii, salvare |
| **Electrician** | `jobs/electrician.ts` | Reparații electrice |
| **Taxi** | `jobs/taxi.ts` | Transport pasageri |
| **Tirist** | `jobs/trucking.ts` | Transport marfă (14 template-uri, 4 licențe) |
| **Transport Forestier** | `jobs/transportforestier.ts` | Transport lemne |
| **Miner** | `jobs/miner.ts` | Minerit |
| **Curier** | `jobs/curier.ts` | Livrări pachete |
| **Pilot** | `jobs/pilot.ts` | Rute cargo (light/medium/heavy) |
| **Vânător** | `jobs/vanator.ts` | Vânătoare (5 animale, 4 zone, permise) |
| **Pescar** | `jobs/pescar.ts` | Pește de apă dulce + marin |
| **Gunoier** | `jobs/gunoier.ts` | Colectat gunoi |
| **Șudor** | `jobs/sudor.ts` | Sudură |
| **Curățenie** | `jobs/cleaner.ts` | Curățenie |
| **Autobuz** | `jobs/busdriver.ts` | Transport public |
| **Pomicultor** | `jobs/oilwell.ts` | Sondă petrol |
| **Angajat benzinărie** | `jobs/petrolist.ts` | Vânzare benzină |

**Joburi ilegale** (sub `jobs/ilegale/`):
- `tobacco_processing.ts`, `tobacco_delivery.ts`: Prelucrare livrare tutun
- `weed_delivery.ts`, `marijuana_processing.ts`, `marijuana_tables_admin.ts`: Weed/marijuana
- `plants_farming.ts`: Cultivare plante

### 2.7 Factions System

#### `src/server/factions/index.ts` — Facțiuni
- **Facțiuni**: `Politia Romana`, `Spital`
- Membership și duty tracking
- Daily on-duty minutes (cu rollover)
- Acces uși facțiune
- Restricții outfit (blochează componente față/păr)
- Garaje sincronizate per facțiune
- Ranguri, seif, vehicule de facțiune
- Log-uri audit

### 2.8 Police System

#### `src/server/police/fines.ts` — Amenzi
- Ofițerii pot da amenzi jucătorilor din apropiere (max 10m)
- Sumă maximă: $1,000,000
- Se deduce cash prima, apoi bank

#### `src/server/police/impound.ts` — Sechestru
- Poliția poate sechestra vehicule
- Setează `impounded`, `locked` pe vehicle entity
- Despawn automat după 5 minute

#### **Alte module police**:
- `arrest.ts`: Arestare cu perechi de animații (left/right)
- `cuff.ts`: Cătușe cu animații paired
- `radar.ts`: Radar poliție (client-side)
- `codes.ts`: Coduri polițienești (10-7, 10-8, etc.)

### 2.9 MDT System (Mobile Data Terminal)

#### `src/server/mdt/index.ts` — Sistem MDT
- Aggregator pentru 18+ sub-module
- **Module**: records, incidents, fines, vehicles, reports, complaints, logs, roster, dashboard, backup, positions, vehicle tracking
- **Module medicale**: records, incidents, reports, logs, roster, dashboard, passive, talon
- **Key procs**: `mdt:*` pentru interogări și actualizări

### 2.10 Phone System

#### `src/server/phone/` — Telefon
- **Bazat pe SIM cards** (sistem de cartele cu număr de telefon)
- **Apps**: Contacts, Settings, Calls, Messages, Maps, Calendar, Camera, Gallery, Banking, Garage, Auctions, Vaymo (Uber-like), Emergency, Appstore, CNN, Fotogram (Instagram-like)
- **Fotogram**: Social media in-game — profiluri, postări, like-uri, comentarii, stories, DM
- **Calls**: Istoric apeluri (50 recente)
- **Messages**: SMS cu suport pentru poze, locație, muzică, plăți
- **SIM plans**: minute, SMS, date MB

### 2.11 Admin System

#### `src/server/admin/commands.ts` — Admin
- Path recording workflow (`/recordpath`, `/stoprecordpath`, `/saverecordedpath`)
- **Sub-module**: debug, noclip, jail, moderation, advanced-moderation, spectate, account-management
- **Admin levels**: Bazat pe `account.admin` (integer)

### 2.12 Gameplay Features

#### `src/server/features/`
| Feature | Descriere |
|---|---|
| `dicegame.ts` | Zaruri |
| `blackjack.ts` | Blackjack |
| `gym.ts` | Sală (4 exerciții, abonamente, VIP bonus) |
| `fishing.ts` | Pescuilt |
| `hunting.ts` | Vânătoare |
| `slots.ts` | Păcănele |
| `roulette.ts` | Ruletă |
| `amanet.ts` | Amanet |
| `robbablePeds.ts` | NPC-uri jefuibile |
| `sounds.ts` | Sunete 3D |
| `soundSpots.ts` | Zone audio 3D |

### 2.13 Black Market & Economy

#### `src/server/blackmarket.ts`
- **3 magazine**: `blackmarket_main` (10 iteme), `blackmarket_tobbaco` (semințe), `blackmarket_ballas_weapons` (armament) — faction-gated
- **Case opening**: `src/server/caseopening.ts` — Lootbox system
- **Smelting**: `src/server/smelting.ts` — Topire minereuri (4 rețete)
- **Markets**: `src/server/markets.ts` — 25+ magazine

### 2.14 World & Map

#### `src/server/world/weather.ts` — Vreme
- Sincronizare vreme și timp
- Tranziții line (1.5s)
- Suport zăpadă
- Timezone: București (EET/EEST)

#### `src/server/mapobject/index.ts` — Obiecte Mondiale
- Entități persistente (`MapObject` table — objects + peds)
- `entityCache` in-memory
- Chunked sync (40 entități per event — limitează packetul RAGE:MP de 64KB)
- CRUD complet cu flag-uri, gym offsets, ped scenarios
- **Gym offsets**: offset-uri per-instance pentru exerciții

### 2.15 Business & Apartments

#### `src/server/business/index.ts` — Business-uri
- **Clădiri comerciale** (`business_buildings`): low-end, medium, high-end
- **Level system**: max 4, costs 500k→1.5M
- **Money laundering**: taxă 25%→5%, batch caps, heat/risk system
- **Upgrades**: security, counter-intel
- **Upkeep**: la fiecare 72h, 2% din valoare, min 25k
- **Weed inventory**: procesare iarbă la business

#### `src/server/apartments/index.ts` — Apartamente
- **Clădiri** (`apartment_buildings`): low-end, medium, high-end
- **Interioare**: 24 tipuri (modern→aqua), 8 tieruri cumpărabile (30k→240k)
- **Garage inclus** (opțional)
- **Sistem intercom** pentru acces vizitatori
- **Stash per apartament** (capacitate configurată)

### 2.16 Game Modes

#### `src/server/arena/index.ts` — Arena PvP
- FFA rotation (3 hărți: Airplane Junkyard, Vespucci Parking, Grove Arena)
- Versus (1v1) + Team (2v2, 3v3, 5v5)
- 6 weapon packages (pistols→full_kit)
- 15min FFA rotation, join lock last 3min
- 30 kills to win FFA, max 16 players
- Respawn 5s, 10s spawn protection

#### `src/server/gamemode/contract.ts` — Contracte
- `contract/vehicle_sale.ts`: Contracte vânzare vehicul

### 2.17 Chat & Communication

#### `src/server/chat/commands.ts` — Comenzi Chat
- `/ar` (self/admin revive), `/coords`, `/clearchat`, `/blackjack`, `/slots`, `/limit`
- `/help`, `/report`, `/ad`, etc.

#### `src/server/chat/threedme.ts` — 3DME
- `/me`, `/do`, `/b (`OOC`), `/s (`scream`)
- Distanță: 20m, durată: 5s

### 2.18 Death System

#### `src/server/death/index.ts` — Moarte/Medic
- Combat trauma tracking (health + armor loss în 3 minute)
- Mortal: ≥18 score sau ≥6 hit-uri
- Medic teleport la spital
- Revive costs
- Death time: 300s default (150s cu Smurd)
- Respawn: `(343.83, -1398.78, 32.50)`

### 2.19 Other Server Modules

| Module | Descriere |
|---|---|
| `animseq/index.ts` | Secvențe de animații multi-step (cu props, events, sync) |
| `propattach/index.ts` | Atașare props de jucători (persistent) |
| `vehicleattach/index.ts` | Atașare props de vehicule |
| `doors/index.ts` | Uși interactive |
| `elevators/index.ts` | Lifturi |
| `tickets/index.ts` | Ticket support system |
| `stats/index.ts` | Statistici |
| `weapons/damage.ts` | Durabilitate arme, kevlar armor |
| `weapons/attachments.ts` | Atașamente arme |
| `battlepass/index.ts` | Battlepass (sezoane, recompense, misiuni zilnice) |
| `easter/index.ts` | Evenimente Easter |
| `cnn/index.ts` | Știri in-game (CNN) |
| `discord/index.ts` | Bot Discord RPC |
| `handling/index.ts` | Handling personalizat vehicule |
| `keybinds/index.ts` | Keybinds configurabile |
| `miscs/attachments.ts` | Atașări obiecte (client-side) |
| `miscs/polyzones.ts` | Zone poligonale |
| `farming/plants.ts` | Cultivare plante (sistem drug) |

---

## 3. Client-Side Modules

### 3.1 Core Systems

#### `src/client/index.ts` — Entry Point
- Orchestrator client
- Importă toate modulele client

#### `src/client/core/index.ts` — Core Utilities
- `Core.SavePlayer(data)`, `Core.GetPlayerData()`
- `Core.Show3DImage(url, scale, position)`
- `Core.Subtitle(text, time)`, `Core.Me(text)`
- **Waymo system**: Sistem taxi autonom — AI driver, route following, pickup/dropoff, stuck detection

#### `src/client/core/auth.ts` — Autentificare
- Flow login/register via UI
- Discord OAuth flow

### 3.2 NUI Bridge

#### `src/client/nui/browser.ts` — Browser CEF
- Instanță unică browser CEF (`http://151.244.72.132:4321/`)
- `NUI.call(event, ...args)`: Trimite eveniment la UI
- `NUI.execute(script)`: Injectează JavaScript
- `NUI.SetFocus(hasCursor, isVisible)`: Toggle cursor/focus
- Suprimă pause menu nativ când NUI e activ

#### `src/client/nui/hud.ts` — HUD
- Trimite payload la NUI la fiecare frame (render event)
- **Payload**: health, armor, hunger, thirst, ID, online players, bank/cash, street names, waypoint, compass, stamina, oxygen
- **Stress effects**: heartbeat sound, camera shake
- **Weapon sway**: bazat pe stress și exhaustion
- **Weapon update**: 10 categorii, 70+ arme (hash, clip ammo, reserve)

#### `src/client/nui/chat.ts` — Chat UI
- Bridge între chat-ul nativ RAGE și CEF
- `Chat.AddMessage(message, type)`, `Chat.Open()`, `Chat.Close()`
- Comenzi client-side înregistrate cu `Chat.RegisterCommand`
- Tasta `T` deschide chat-ul

#### `src/client/nui/notifications.ts` — Notificări
- Bridge la `Notifications.vue`
- Suportă: `success`, `error`, `warning`, `info`
- Layout: `standard`, `progress`, `action`

### 3.3 Interaction Systems

#### `src/client/eye/index.ts` — Eye Menu
- Meniu contextual când privești o entitate sau poziție
- **Target types**: position, entity, prop model (raycast)
- Opțiuni: `maxDistance`, `marginDegrees`, `isTargetVisible`, `blockAttackNearby`
- Callback-uri: `onSelect`, `isEnabled`, `isVisible`

#### `src/client/keybinds/index.ts` — Keybinds
- Sistem centralizat de keybinding cu persistare
- `Keybinds.register(action, isDown, callback, defaultKey, ...)`
- Suportă remapare, resetare, salvare
- Importante (rămân vizibile chiar și când nu ai focus)

### 3.4 Vehicle Systems (Client)

#### `src/client/vehicles/speedometer.ts` — Vitezometru + Asistenți
- **ESP** (traction control): Detectează drift, wheel spin, dezactivează throttle
- **ABS**: Modulează franarea, pulsează stopuri
- **Launch control**: Grace period 2s de la standstill
- **Drift detection**: Bazat pe lateral velocity, RPM, colliziuni
- Comenzi `/esp`, `/abs`

#### `src/client/vehicles/garages.ts` — Garaje
- `GarageManagerClient`: blip-uri vehicule proprii, interacțiune garaj
- Suport bărci (spawn pe apă)
- Admin UI pentru configurare garaje

#### **Alte module vehicule client**:
- `engine.ts`: Pornire/oprire motor
- `seatbelt.ts`: Centură
- `fuel.ts`: Combustibil UI
- `nos.ts`: NOS
- `limiter.ts`: Limitator viteză
- `tuning.ts`: Tuning UI
- `police_radar.ts`, `police_codes.ts`: Poliție
- `ghost_collision.ts`: Coliziune fantomă
- `offroad.ts`: Offroad physics
- `vehicleDamage.ts`: Daune vehicul
- `airride.ts`: Suspensii pneumatice
- `drift.ts`: Sistem drift
- `flatbed_tow.ts`: Platformă tractare
- `trailer_sync.ts`: Remorci
- `speedcams.ts`: Camere viteză
- `scoalasoferi.ts`: Școală șoferi
- `plate.ts`: Numere înmatriculare

### 3.5 Inventory Client

#### `src/client/inventory/index.ts` — Inventar UI
- Deschide/închide inventarul
- Request date de la server
- Suportă trunchi vehicule, chest-uri, ground-drops
- Debounce 250ms, dead-player check
- `hasItemLocally(itemName, quantity)`: Verifică cache local

Sub-module:
- `chest.ts`: Lăzi
- `crafting.ts`: Meșteșugărit
- `ground-drops.ts`: Iteme pe jos

### 3.6 Weapon Systems (Client)

#### `src/client/weapons/recoil.ts` — Recul
- Camera shake la fiecare foc
- 40+ arme mapate cu intensitate
- Cooldown: 120ms auto, 300ms semi-auto

#### `src/client/weapons/damage.ts` — Daune
- Durabilitate arme (per-shot loss)
- Kevlar armor sync (slot 203/45)
- Deduplication 60ms per player

### 3.7 World & Environment

#### `src/client/world/weather.ts` — Vreme
- Sincronizare vreme + timp cu serverul
- Tranziții smooth (1.5s)
- Suport zăpadă
- Timezone București
- Override locale pentru admini

#### `src/client/mapobject/index.ts` — Obiecte Mondiale
- Spawn/destroy/sync obiecte și peds persistente
- Preview system (single + multi-select)
- Gimbal tool (manipulare 3D)
- Chunked sync

### 3.8 UI Components (Client Bridge)

| Fiișier | Descriere |
|---|---|
| `ui/drawtext.ts` | Text 3D world-space (render frame) |
| `miscs/progressbar.ts` | Progress bar (crafting, reparații) |
| `miscs/animation.ts` | Animații helper |
| `miscs/sounds.ts` | Sunete |
| `miscs/attachments.ts` | Atașări obiecte (Client:AttachObjectToVehicle) |
| `miscs/polyzones.ts` | Zone poligonale |
| `miscs/blipmanager.ts` | Manager blip-uri |

---

## 4. CEF Frontend

### 4.1 Arhitectură

```
cef/
├── src/
│   ├── pages/index.astro          # SPA shell
│   ├── components/
│   │   ├── Layout.vue              # GOD COMPONENT (~1900 lines)
│   │   ├── Phone/                  # Telefon (25+ apps)
│   │   ├── shops/                  # Clothing, Mask, Hair, Tattoo
│   │   ├── new/                    # UI-uri refăcute (Banking, JobUI, etc.)
│   │   ├── AnimSeq/                # Editor secvențe animații
│   │   ├── MapObject/              # Editor obiecte map
│   │   ├── PropAttach/             # Editor atașare props
│   │   ├── VehicleAttach/          # Editor atașare vehicule
│   │   ├── Garage/                 # Editor garaje
│   │   ├── GymCreator/             # Editor săli
│   │   ├── Handling/               # Editor handling
│   │   ├── SoundPlacer/            # Plasare sunete
│   │   ├── Workbench/              # Workbench
│   │   ├── Farmer/                 # Farming UI
│   │   ├── Arena/                  # Arena PvP
│   │   ├── Battlepass/             # Battlepass
│   │   ├── CaseOpening/            # Lootbox
│   │   ├── Easter/                 # Easter event
│   │   ├── Pilot/                  # Pilot route placer
│   │   ├── test-uis/               # Test interfaces
│   │   └── experimental/           # UI-uri experimentale
│   ├── stores/
│   │   ├── phoneStore.ts           # Stare telefon (Pinia)
│   │   ├── notificationStore.js    # Notificări (reactive)
│   │   ├── mapObjectStore.ts       # Editor obiecte (Pinia)
│   │   ├── animSeqStore.ts         # Editor animații (Pinia)
│   │   ├── propAttachStore.ts      # Editor props (Pinia)
│   │   ├── vehicleAttachStore.ts   # Editor atașări vehicule (Pinia)
│   │   └── farmerStore.ts          # Farming (Pinia)
│   ├── config/
│   │   ├── apps.js                 # Definiții app-uri telefon
│   │   ├── backendApi.ts           # URL-uri API
│   │   ├── easterRewards.js        # Recompense Easter
│   │   └── tattoosList.json        # Tatuaje
│   ├── types/
│   │   ├── window.d.ts            # Tipuri mp
│   │   ├── animseq.ts             # Tipuri animații
│   │   ├── mapobject.ts           # Tipuri obiecte
│   │   ├── propattach.ts          # Tipuri props
│   │   └── vehicleattach.ts       # Tipuri atașări vehicule
│   └── utils/
│       ├── backendImages.ts        # Proxy imagini
│       ├── backendMedia.ts         # Proxy media
│       ├── formatMoney.js          # Formatare sume
│       └── safeStorage.js          # localStorage safe
└── backend/
    └── server.mjs                  # Server Node.js (port 22011)
```

### 4.2 Layout.vue — God Component

Layout.vue este inima întregului UI. Conține:

- **`uiState`**: ~60+ boolean flags pentru vizibilitatea fiecărui overlay
- **`uiPayload`**: Stochează date pentru fiecare component
- **~100+ event listeners** în `onMounted` (șterse în `onUnmounted`)
- Toate componentele sunt montate simultan în DOM, controlate prin `v-if`

### 4.3 Phone System (iOS-style)

- 14 aplicații preinstalate (Messages, Camera, Contacts, Garage, Photos, Maps, Weather, Banking, Calculator, Notes, Settings, Marketplace, FotoGram)
- Suportă notificări, Dynamic Island, call handling, baterie
- App drawer cu grid și dock
- App Store pentru instalat apps

### 4.4 State Management

| Store | Tip | Scop |
|---|---|---|
| `phoneStore` | Pinia | Stare telefon complet (lock/unlock, apps, notificări, apeluri) |
| `notificationStore` | reactive | Queue notificări |
| `mapObjectStore` | Pinia | CRUD editor obiecte |
| `animSeqStore` | Pinia | CRUD editor animații |
| `propAttachStore` | Pinia | CRUD atașări props |
| `vehicleAttachStore` | Pinia | CRUD atașări vehicule |
| `farmerStore` | Pinia | Stare farming job |

### 4.5 Backend CEF

- Port 22011
- Servește fișiere statice din `dist/`, `backend/public/`, `backend/assets/`
- Image proxy: `/api/image?src=...`
- Stripe server pentru plăți reale

---

## 5. Shared Configuration

### 5.1 Config Central (`shared/config.ts`)

| Categorie | Valori Cheie |
|---|---|
| **InitialSpawn** | `(198.01, -653.77, 43.14)` |
| **Payday** | default $1,000; Poliție $8,000; Spital $7,000 |
| **Medical** | Bandage 20HP, Medkit 50HP |
| **Taxe** | vehicle 0.01, quick sell 0.40 |
| **Arrest** | paired animations (left/right) |
| **AFK** | default 120min, VIP până la 1440min (diamond) |
| **VIP** | 4 tieruri (Bronze→Diamond): bonus garage slots 1→10, payday bonus $250→$15,000, job bonus 5%→50% |
| **Wheel of Fortune** | spin $180k cash / 5 VC; prizes: cash, VC, vehicle (0.05%), tuning tickets |

### 5.2 Discord Webhooks

| Webhook | URL env |
|---|---|
| Admin Logs | Ban/kick/mute |
| Ban Attempts | Jucători banați încearcă să intre |
| Player Join | Join/leave |
| Transactions | Tranzacții bănești |
| Vehicle Shop | Cumpărări vehicule |
| Punishments | Pedepse |

### 5.3 Shared Configs by Module

| Fișier | Conținut |
|---|---|
| `events.ts` | Blindfold mechanics (shared events) |
| `constants.ts` | Constante globale |
| `apartmentInteriors.ts` | 24 interior types, 8 tieruri, anchor points |
| `weaponList.ts` | ~100 weapon IDs (categorized) |
| `banking_config.ts` | 8 bank locations |
| `blackmarket_config.ts` | 3 shops, faction-gated items |
| `smelting_config.ts` | 4 recipes (iron, copper, gold, silver) |
| `markets_config.ts` | 25+ locations, 5+ categories |
| `hunting_config.ts` | 5 animals, 4 zones, permits, 12 loot items |
| `fishing_config.ts` | 7 freshwater + 5 marine fish, permits, rods |
| `death_config.ts` | Death time 300s, respawn coords |
| `gas_stations_coords.ts` | ~24 stations, individual pump positions |
| `gym.ts` | 4 exercises, 5 membership plans |
| `arena_config.ts` | 3 maps, 6 weapon packages, economy |
| `flatbed_tow.ts` | Tow truck sync mechanics |
| `robbery/stores.ts` | 17 robbable stores (2min, 1h cooldown) |
| `trucking/config.ts` | 14 freight templates, 4 licenses, 12 market vehicles |
| `farmer/` | Plant types, XP, tasks |
| `plants/` | Drug cultivation (growth stages, fields, treatments) |
| `pilot/config.ts` | 3 route types, segments |
| `propattach/types.ts` | 25 bones, attachment definitions |
| `vehicleattach/types.ts` | 250+ vehicle bones |
| `workbench/types.ts` | Workbench definitions |

---

## 6. Database Schema

### 6.1 Tehnologie

- **DB**: PostgreSQL
- **ORM**: Sequelize 6 (sync cu `alter: true`)
- **Cache**: Redis (ioredis) — transparent, invalidare automată
- **Connection Pool**: max 50, min 10, acquire 60s, idle 10s

### 6.2 Tabele Principale

#### `accounts` — Jucători (~40 coloane)
- `rgscid` (UNIQUE), `serial` (UNIQUE), `name`, `password`
- `money` (JSONB: `{cash, bank}`), `vc` (premium currency)
- `character` (JSONB: nume, prenume, vârstă, gender, aspect, tatuaje)
- `admin` (level), `hours`, `vip`, `licenses`
- `position`, `isDead`, `cuffed`, `jailed`, `policejail`, `muted`
- `stress`, `gymData`, `wheelData`, `easterData`
- `jobStats`, `shopGarageSlots`, `referredBy`

#### `inventories` — Inventar
- 1:1 cu `accounts` pe `rgscid`
- `items` (JSONB), `fastSlots`, `maxWeight`

#### `items` — Catalog Iteme
- `name` (UNIQUE), `label`, `weight`, `stackable`, `usable`
- `durability`, `type`, `foodReward`, `drinkReward`
- `drawable`, `textureid`, `componentid` (clothing)

#### `owned_vehicles` — Vehicule Jucători (~25 coloane)
- `ownerRgscId` (FK), `model`, `plate` (UNIQUE), `tuning` (JSONB)
- `type`, `fuel`, `parked`, `engine_data`
- `chassisNumber` (UNIQUE, VIN), `isImpounded`, `expireTimestamp`

#### `banking_transactions` — Tranzacții
- `sender_rgscId`, `type` (withdraw/deposit/transfer), `amount`

#### `factions` — Facțiuni
- `name` (UNIQUE), `hq_pos`, `blip`, `ranks`, `members` (JSONB)
- `garages`, `chests`, `vehicles`, `money`, `logs`

#### `business_buildings` + `businesses` — Business-uri
- Tier system, level system (max 4), money laundering
- Interioare, garaje, weed processing

#### `apartment_buildings` + `apartments` — Apartamente
- Tier system, interioare (24 tipuri), garage option
- Intercom, stash, access settings

#### `phone_*` — Sistem Telefon
- `phone_settings` (1:1), `phone_sim_cards`, `phone_messages`, `phone_calls`, `phone_contacts`
- `camera_photos`, `camera_videos`, `calendar_events`

#### `fotogram_*` — Social Media
- `fotogram_profiles`, `fotogram_posts`, `fotogram_likes`, `fotogram_comments`
- `fotogram_stories`, `fotogram_story_views`, `fotogram_follows`
- `fotogram_dm_threads`, `fotogram_dm_messages`

#### `police_*` + `medical_*` — MDT
- `police_records`, `police_incidents`, `police_fines`, `police_vehicles`
- `police_reports`, `police_complaints`, `police_logs`
- `medical_records`, `medical_incidents`, `medical_reports`, `medical_logs`

#### `map_objects` — Obiecte Mondiale
- `type` (object/ped), `model`, poziție, rotație
- Flags (frozen, dynamic, collision, alpha, lodDist)
- Ped-specific (scenario, health, armour, invincible)
- `gymOffsets` — offset-uri per-instance

#### Plants & Farming
- `plants`: Drug cultivation (growth stages, watering, fertilizing)
- `farmer_plants`: Farming job (tomato, cabbage, pumpkin)
- `tobacco_plants`: Tobacco
- `marijuana_table`: Weed processing

#### Battlepass
- `battlepass_seasons`, `battlepass_rewards`, `battlepass_mission_templates`
- `player_battlepass_progress`, `player_battlepass_daily_missions`

#### Auxiliary
- `chests`, `ground_drops`, `crafting_tables`, `crafting_recipes`
- `doors`, `elevators`, `poly_zones`, `sound_spots`
- `garages`, `garage_configs`, `vehicle_shops`
- `outfits`, `prop_attachments`, `vehicle_attachments`
- `trucking_companies`, `trucking_vehicles`, `trucking_jobs`
- `pilot_routes`, `arena_rooms`, `arena_stats`
- `crypto_portfolios`, `case_inventories`
- `bans`, `server_settings`, `keybinds`

---

## 7. Fluxuri de Date Esențiale

### 7.1 Autentificare Jucător

```
playerReady
  → Account.findOne(rgscId/serial)
    → există cont?
      → DA: login mode (verifică parola)
      → NU: register mode (crează cont nou)
    → verifică bans (serial, rgscId, IP)
    → trimite UI Auth
    → jucătorul introduce credentiale
    → server:verifyAuth → login/register
    → Core.LoadPlayerData
    → syncAllAtmRopeStates (după 1500ms)
```

### 7.2 Cumpărare Vehicul

```
Client selectează vehicul în showroom
  → server:buyVehicle
    → verifică bani (cash/bank)
    → OwnedVehicle.create()
    → scade banii
    → trimite în garaj
    → Discord webhook (vehicle shop)
    → notificare client
```

### 7.3 Tranzacție Bancară

```
Client → server:banking:withdraw/deposit
  → validează suma (max, taxă VIP)
  → update money (cash + bank)
  → Core.SavePlayer()
  → BankingTransaction.create()
  → Discord log
  → client notification + balance sync
```

### 7.4 Transfer Telefonic

```
Phone → phone:banking:transfer
  → găsește destinatarul după număr telefon
  → sequelize.transaction cu row-level locking
  → Account.findOne(..., { lock: true }) pe ambele conturi
  → transferă suma
  → Core.SavePlayer() ambii
  → returnează success/error
```

### 7.5 Jaf ATM (Rope Robbery)

```
Player apasă E lângă ATM
  → startATMRopeCarry(atmHandle)
    → ATM:Rope:Begin (remote proc) → server: active=true, creează obiect networked
    → broadcast stare la toți jucătorii
    → animație leagă sfoară de ATM (10s progress bar)
  → Player merge la portbagaj, apasă E
    → finishATMRopeToVehicle(vehicle)
    → creează frânghie (addRope + attachEntitiesToRope)
    → ATM:Rope:AttachVehicle (remote) → server: ropeAttached=true
    → broadcast stare
  → Player trage cu mașina (ESP detectează)
    → monitorActiveATMRope: calcul tracțiune, progres smulgere
    → după 4.5s de tracțiune → detachATMFromVehicle
    → ATM:Rope:Detached → server: detached=true, obiect dinamica
    → broadcast stare
  → Player apasă E la ATM-ul smuls
    → takeCashFromDetachedATM
    → ATM:Rope:TakeCash (remote proc) → cooldown 30min
    → broadcast stare finală
```

### 7.6 Inventory Flow

```
Client deschide inventar
  → Inventory:GetInventory (remote proc)
  → server returnează items + weight + fastSlots
  → UI afișează inventarul
  → Drag & drop, folosire iteme
  → server:inventory:useItem / :moveItem / :dropItem
  → update DB + client cache
```

### 7.7 CEF Communication Flow

```
Game Client (RAGE:MP TS)
  │
  │ mp.events.call('NUI:eventName', data)    
  │      sau
  │ NUI.call('eventName', ...args)
  ▼
NUI Bridge (nui/browser.ts)
  │
  │ window.mp.trigger('eventName', data)
  ▼
CEF Browser (Vue 3)
  │
  │ Layout.vue ascultă: mp.events.add('eventName', handler)
  │ handler → uiState[eventName] = true
  │ handler → uiPayload[eventName] = data
  │
  ▼
Componenta Vue se afișează (v-if="uiState.xxx")
  │
  │ Utilizatorul interacționează
  │ window.mp.trigger('server:action', data)
  ▼
Game Client → Server (remote event/proc)
```

---

> **Notă**: Această documentație acoperă arhitectura și toate modulele majore ale serverului Vespucci Roleplay. Pentru detalii specifice despre un anumit sistem, vezi fișierele sursă corespunzătoare din `src/server/`, `src/client/`, `src/shared/` și `cef/src/`.
