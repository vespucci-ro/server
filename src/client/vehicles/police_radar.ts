import { NUI } from "@/nui/browser";
import { Chat } from "@/nui/chat";
import { PlayerData } from "@/players/data";

const RADAR_SCAN_INTERVAL_MS = 100;
const RADAR_HEARTBEAT_MS = 400;
const RADAR_MAX_DISTANCE = 120;
const RADAR_MIN_DOT = 0.55;
const RADAR_MAX_LATERAL = 8;
const RADAR_TOGGLE_DEBOUNCE_MS = 400;

const POLICE_RADAR_MODEL_NAMES = [
    "22m5salnon",
    "wmfenyrcop",
    "sef_pfinderi",
    "rmodgt63police",
    "policeinsurgent",
    "policeb2",
    "polbmwm3",
    "lspdunm",
    "jp",
    "polsvr",
    "polchiron",
    "g63amg6x6cop"
] as const;

const ALLOWED_POLICE_RADAR_MODELS = new Set<number>(
    POLICE_RADAR_MODEL_NAMES.map((name) => mp.game.joaat(name))
);

const EXCLUDED_RADAR_MODELS = new Set<number>([
    mp.game.joaat("polmav2i")
]);

type RadarTargetPayload = {
    hasTarget: boolean;
    hasFrontTarget: boolean;
    hasRearTarget: boolean;
    frontSpeedKmh: number | null;
    rearSpeedKmh: number | null;
    frontPlate: string | null;
    rearPlate: string | null;
    frontDistanceM: number | null;
    rearDistanceM: number | null;
};

let radarEnabledByUser = false;
let radarVisible = false;
let lastScanAt = 0;
let lastHeartbeatAt = 0;
let lastToggleAt = 0;
let lastTargetPayload = "";

const normalizeFactionName = (value: any): string => {
    return String(value || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
};

const hasLocalPoliceHint = (): boolean => {
    const factionCandidates = [
        PlayerData?.factionName,
        PlayerData?.faction,
        PlayerData?.faction_name,
        PlayerData?.job,
        PlayerData?.jobName,
        PlayerData?.department
    ];

    return factionCandidates.some((entry) => normalizeFactionName(entry).includes("politia romana"));
};

let cachedPoliceStatus = false;
let cachedPoliceStatusUntil = 0;

const canUsePoliceRadar = async (): Promise<boolean> => {
    if (hasLocalPoliceHint()) {
        cachedPoliceStatus = true;
        cachedPoliceStatusUntil = Date.now() + 3000;
        return true;
    }

    if (Date.now() < cachedPoliceStatusUntil) {
        return cachedPoliceStatus;
    }

    try {
        const raw = await mp.events.callRemoteProc("inventory:isPoliceOfficer");
        const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
        cachedPoliceStatus = Boolean(parsed?.isPolice);
    } catch {
        cachedPoliceStatus = false;
    }

    cachedPoliceStatusUntil = Date.now() + 3000;
    return cachedPoliceStatus;
};

function canUseRadarInCurrentVehicle(): VehicleMp | null {
    const player = mp.players.local;
    const vehicle = player.vehicle;

    if (!vehicle || !vehicle.handle) {
        return null;
    }

    if (vehicle.getPedInSeat(-1) !== player.handle) {
        return null;
    }

    const model = Number(vehicle.model);
    if (EXCLUDED_RADAR_MODELS.has(model)) {
        return null;
    }

    if (!ALLOWED_POLICE_RADAR_MODELS.has(model)) {
        return null;
    }

    return vehicle;
}

function setRadarVisible(nextVisible: boolean): void {
    if (radarVisible === nextVisible) {
        return;
    }

    radarVisible = nextVisible;
    NUI.call("PoliceRadar:State", JSON.stringify({
        enabled: radarEnabledByUser,
        visible: radarVisible
    }));

    if (!radarVisible) {
        NUI.call("PoliceRadar:Hide");
    }
}

function clearRadarTarget(): void {
    if (lastTargetPayload === "") {
        return;
    }

    lastTargetPayload = "";
    NUI.call("PoliceRadar:Update", JSON.stringify({
        hasTarget: false,
        hasFrontTarget: false,
        hasRearTarget: false,
        frontSpeedKmh: null,
        rearSpeedKmh: null,
        frontPlate: null,
        rearPlate: null,
        frontDistanceM: null,
        rearDistanceM: null
    }));
}

function updateRadarTarget(payload: RadarTargetPayload, force = false): void {
    const serialized = JSON.stringify(payload);
    if (!force && serialized === lastTargetPayload) {
        return;
    }

    lastTargetPayload = serialized;
    NUI.call("PoliceRadar:Update", serialized);
}

function getVehicleInDirection(
    radarVehicle: VehicleMp,
    direction: "front" | "rear"
): { vehicle: VehicleMp; distanceM: number } | null {
    const sourcePosition = radarVehicle.position;
    const sourceForward = radarVehicle.getForwardVector();
    const directionMultiplier = direction === "front" ? 1 : -1;

    const maxDistanceSq = RADAR_MAX_DISTANCE * RADAR_MAX_DISTANCE;
    let bestVehicle: VehicleMp | null = null;
    let bestVehiclePosition: { x: number; y: number; z: number } | null = null;
    let bestDistanceSq = Number.MAX_SAFE_INTEGER;

    mp.vehicles.forEachInStreamRange((candidate) => {
        if (!candidate || !candidate.handle) {
            return;
        }

        if (candidate.handle === radarVehicle.handle) {
            return;
        }

        const candidatePosition: any = candidate.position;
        const targetPosition = {
            x: Number(candidatePosition?.x || 0),
            y: Number(candidatePosition?.y || 0),
            z: Number(candidatePosition?.z || 0)
        };
        const dx = targetPosition.x - sourcePosition.x;
        const dy = targetPosition.y - sourcePosition.y;
        const dz = targetPosition.z - sourcePosition.z;

        const distanceSq = dx * dx + dy * dy + dz * dz;
        if (distanceSq > maxDistanceSq || distanceSq < 4) {
            return;
        }

        const distance = Math.sqrt(distanceSq);
        const dot = (((dx * sourceForward.x) + (dy * sourceForward.y) + (dz * sourceForward.z)) * directionMultiplier) / distance;
        if (dot < RADAR_MIN_DOT) {
            return;
        }

        const lateralSq = Math.max(0, distanceSq * (1 - (dot * dot)));
        const lateralDistance = Math.sqrt(lateralSq);
        if (lateralDistance > RADAR_MAX_LATERAL) {
            return;
        }

        if (distanceSq >= bestDistanceSq) {
            return;
        }

        bestDistanceSq = distanceSq;
        bestVehicle = candidate;
        bestVehiclePosition = targetPosition;
    });

    if (!bestVehicle || !bestVehiclePosition) {
        return null;
    }

    const selectedVehicle = bestVehicle as VehicleMp;
    const selectedPosition = bestVehiclePosition as { x: number; y: number; z: number };

    const rayStart = direction === "front"
        ? radarVehicle.getOffsetFromInWorldCoords(0, 2.7, 0.6)
        : radarVehicle.getOffsetFromInWorldCoords(0, -2.7, 0.6);
    const rayEnd = new mp.Vector3(selectedPosition.x, selectedPosition.y, selectedPosition.z + 0.6);
    const rayResult = mp.raycasting.testPointToPoint(
        rayStart,
        rayEnd,
        [radarVehicle.handle, mp.players.local.handle],
        17
    );

    if (rayResult?.entity) {
        const hitEntity: any = rayResult.entity;
        const hitHandle = typeof hitEntity === "number" ? hitEntity : hitEntity?.handle;
        if (hitHandle && hitHandle !== selectedVehicle.handle) {
            return null;
        }
    }

    return {
        vehicle: selectedVehicle,
        distanceM: Math.round(Math.sqrt(bestDistanceSq))
    };
}

function scanRadarTarget(radarVehicle: VehicleMp): void {
    const frontVehicle = getVehicleInDirection(radarVehicle, "front");
    const rearVehicle = getVehicleInDirection(radarVehicle, "rear");

    if (!frontVehicle && !rearVehicle) {
        clearRadarTarget();
        return;
    }

    const frontSpeedKmh = frontVehicle ? Math.max(0, Math.round(frontVehicle.vehicle.getSpeed() * 3.6)) : null;
    const rearSpeedKmh = rearVehicle ? Math.max(0, Math.round(rearVehicle.vehicle.getSpeed() * 3.6)) : null;
    const frontRawPlate = frontVehicle ? frontVehicle.vehicle.getNumberPlateText() : "";
    const rearRawPlate = rearVehicle ? rearVehicle.vehicle.getNumberPlateText() : "";
    const frontPlate = String(frontRawPlate || "").trim();
    const rearPlate = String(rearRawPlate || "").trim();

    updateRadarTarget({
        hasTarget: true,
        hasFrontTarget: Boolean(frontVehicle),
        hasRearTarget: Boolean(rearVehicle),
        frontSpeedKmh,
        rearSpeedKmh,
        frontPlate: frontVehicle ? (frontPlate.length ? frontPlate : "N/A") : null,
        rearPlate: rearVehicle ? (rearPlate.length ? rearPlate : "N/A") : null,
        frontDistanceM: frontVehicle ? frontVehicle.distanceM : null,
        rearDistanceM: rearVehicle ? rearVehicle.distanceM : null
    });
}

function toggleRadarFromCommand(): void {
    const now = Date.now();
    if (now - lastToggleAt < RADAR_TOGGLE_DEBOUNCE_MS) {
        return;
    }

    lastToggleAt = now;
    radarEnabledByUser = !radarEnabledByUser;

    if (!radarEnabledByUser) {
        setRadarVisible(false);
        clearRadarTarget();
        Chat.AddMessage("Radar oprit.", "info");
        return;
    }

    Chat.AddMessage("Radar pornit.", "success");
    const activeVehicle = canUseRadarInCurrentVehicle();
    setRadarVisible(Boolean(activeVehicle));
    if (!activeVehicle) {
        clearRadarTarget();
    }
}

Chat.RegisterCommand("radar", async () => {
    const allowed = await canUsePoliceRadar();
    if (!allowed) {
        Chat.AddMessage("Comanda disponibila doar pentru Politia Romana.", "error");
        return;
    }

    toggleRadarFromCommand();
}, 0);

mp.events.add("render", () => {
    const now = Date.now();
    if (now - lastScanAt < RADAR_SCAN_INTERVAL_MS) {
        return;
    }

    lastScanAt = now;

    if (!radarEnabledByUser) {
        setRadarVisible(false);
        clearRadarTarget();
        return;
    }

    const activeVehicle = canUseRadarInCurrentVehicle();
    if (!activeVehicle) {
        setRadarVisible(false);
        clearRadarTarget();
        return;
    }

    setRadarVisible(true);
    scanRadarTarget(activeVehicle);

    if (now - lastHeartbeatAt >= RADAR_HEARTBEAT_MS) {
        lastHeartbeatAt = now;
        NUI.call("PoliceRadar:State", JSON.stringify({
            enabled: radarEnabledByUser,
            visible: radarVisible
        }));
    }
});

mp.events.add("playerLeaveVehicle", (_vehicle: VehicleMp, seat: number) => {
    if (seat !== -1) {
        return;
    }

    setRadarVisible(false);
    clearRadarTarget();
});
