import { Core } from "../core";
import { getActiveVip, getTempJobBoost } from "../utils/vip-utils";
import fs from 'fs';
import path from 'path';

// ------------------------------------------------------------------
// Job Hours Requirements Config
// ------------------------------------------------------------------
/** Minimum hours played to unlock each job. 0 = available from the start. */
export const JOB_HOURS_REQUIRED: Record<string, number> = {
    // Early (beginner tier)
    'Pompier': 20,
    'Servicii de curatenie': 80,
    // Mid game
    'Electrician': 35,
    'Taxi Cab Co': 55,
    // High tier
    'Tirist': 130,
    'Transporturi Forestiere': 170,
    'Lacatus mecanic': 200,
    // End game
    'Petrolist': 250,
};

// ------------------------------------------------------------------
// Job Configuration Interfaces
// ------------------------------------------------------------------

/**
 * Represents a specific feature or perk of the job, displayed in the UI grid.
 */
interface JobFeature {
    /**
     * The display title of the feature (e.g., "Earnings", "Vehicle").
     */
    name: string;
    /**
     * FontAwesome icon class (e.g., "fas fa-dollar-sign").
     */
    icon: string;
    /**
     * Tailwind CSS color class for the background/icon hover effect (e.g., "lime-400", "cyan-400").
     * Do not include 'bg-', just the color name and shade.
     */
    color: string;
    /**
     * Short description or value text displayed in the tooltip when hovering the feature.
     */
    value: string;
}

/**
 * Configuration for the job's map blip.
 */
interface JobBlip {
    /**
     * The sprite ID for the blip (e.g., 436 for Fireman).
     * @see https://wiki.rage.mp/index.php?title=Blips
     */
    sprite: number;
    /**
     * The color ID for the blip.
     * @see https://wiki.rage.mp/index.php?title=Blip::color
     */
    color: number;
    /**
     * Scale of the blip (default is usually 1.0).
     */
    scale: number;
    /**
     * If true, the blip is only visible on the minimap when close.
     * If false (default), it is visible on the main map anywhere.
     */
    shortRange?: boolean;
    /**
     * Optional override for the blip name on the map.
     * If omitted, uses the job's `name`.
     */
    name?: string;
}

/**
 * Comprehensive configuration object for registering a new job.
 * This defines how the job appears in the UI, on the map, and its core properties.
 */
export interface JobConfig {
    /**
     * A unique identifier for the job (e.g., "Pompier", "Police").
     * This name is used for database tracking and UI display.
     */
    name: string;

    /**
     * A detailed description of the job duties, displayed in the main Job UI.
     * Can be a long string.
     */
    description: string;

    /**
     * Array of features to highlight in the UI (e.g., salary info, vehicle provided).
     * Recommended 3-4 features for best layout.
     */
    features: JobFeature[];

    /**
     * Tailwind CSS class for the job title color in the UI (e.g., "text-red-400").
     * This colors the job name in the header.
     */
    color: string;

    /**
     * The configuration for the map blip.
     */
    blip: JobBlip;

    /**
     * The primary 3D world position for the job.
     * - This is where the Blip will be created.
     * - This is where the 3D Text interaction will appear.
     * - This is where players must be to start the job.
    */
    position: Vector3;

    /**
     * Optional minimum hours a player must have to start this job.
     * Defaults to 0 (no requirement).
     */
    requiredHours?: number;

    /**
     * Optional callback when player starts the job.
     */
    onStart?: (player: PlayerMp) => void;

    /**
     * Optional callback when player stops the job.
     */
    onStop?: (player: PlayerMp) => void;
}

interface JobPlayerStats {
    jobName: string;
    earned: number;
    vehicle?: VehicleMp;
    startTime: number;
}

export class Job {
    private static activePlayers: Map<number, JobPlayerStats> = new Map();
    private static registeredJobs: Map<string, JobConfig> = new Map();
    private static readonly START_PROXIMITY_THRESHOLD = 6.0;

    private static distanceBetween(a: Vector3, b: Vector3): number {
        const dx = Number(a.x || 0) - Number(b.x || 0);
        const dy = Number(a.y || 0) - Number(b.y || 0);
        const dz = Number(a.z || 0) - Number(b.z || 0);
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    private static getNearestJobName(player: PlayerMp, maxDistance: number): string | null {
        const pos = player.position;
        let nearestName: string | null = null;
        let nearestDistance = Number.MAX_SAFE_INTEGER;

        for (const [name, config] of this.registeredJobs.entries()) {
            if (!config.position) continue;
            const dist = this.distanceBetween(pos, config.position);
            if (dist <= maxDistance && dist < nearestDistance) {
                nearestDistance = dist;
                nearestName = name;
            }
        }

        return nearestName;
    }

    private static resolveRequestedJobName(player: PlayerMp, requestedJobName: string): string {
        const requestedConfig = this.registeredJobs.get(requestedJobName);

        if (!requestedConfig) {
            const nearest = this.getNearestJobName(player, this.START_PROXIMITY_THRESHOLD);
            if (nearest) {
                console.warn(`[JOB] Unknown job '${requestedJobName}' from ${player.name}; using nearest '${nearest}'.`);
                return nearest;
            }
            return requestedJobName;
        }

        const requestedDistance = this.distanceBetween(player.position, requestedConfig.position);
        if (requestedDistance <= this.START_PROXIMITY_THRESHOLD) {
            return requestedJobName;
        }

        const nearest = this.getNearestJobName(player, this.START_PROXIMITY_THRESHOLD);
        if (nearest && nearest !== requestedJobName) {
            console.warn(`[JOB] Start override for ${player.name}: requested '${requestedJobName}', nearest '${nearest}'.`);
            return nearest;
        }

        return requestedJobName;
    }

    /**
     * Register a new job configuration with the framework.
     * This makes the job available to players, creates the blip on clients, and sets up the UI data.
     *
     * @param config The full job configuration object.
     * @example
     * Job.Register({
     *     name: "Fireman",
     *     description: "Put out fires!",
     *     color: "text-red-400",
     *     position: new mp.Vector3(100, 200, 30),
     *     blip: { sprite: 436, color: 1, scale: 1.0 },
     *     features: [ ... ]
     * });
     */
    static Register(config: JobConfig) {
        if (this.registeredJobs.has(config.name)) {
            console.warn(`[JOB] Overwriting existing job registration: ${config.name}`);
        }
        this.registeredJobs.set(config.name, config);
        console.log(`[JOB] Registered job: ${config.name}`);
    }

    /**
     * Get configuration for a specific job.
     * @param name Job name.
     */
    static GetJob(name: string): JobConfig | undefined {
        return this.registeredJobs.get(name);
    }

    /**
     * Get all registered jobs.
     */
    static GetAllJobs(): JobConfig[] {
        return Array.from(this.registeredJobs.values());
    }
    static GetJobVehicle(player: PlayerMp): VehicleMp | null {
        return this.activePlayers.get(player.id)?.vehicle || null;
    }
    /**
     * Start a job for a player.
     * @param player The player starting the job.
     * @param jobName The unique name of the job.
     * @returns true if started, false if already in a job.
     */
    static async Start(player: PlayerMp, jobName: string): Promise<boolean> {
        const resolvedJobName = this.resolveRequestedJobName(player, jobName);

        // Validate job exists (optional but recommended)
        if (!this.registeredJobs.has(resolvedJobName)) {
            console.warn(`[JOB] Player ${player.name} tried to start unregistered job: ${resolvedJobName}`);
        }

        if (this.activePlayers.has(player.id)) {
            return false; // Already has an active job
        }

        // --- Hours Requirement Check ---
        const requiredHours =
            this.registeredJobs.get(resolvedJobName)?.requiredHours ??
            JOB_HOURS_REQUIRED[resolvedJobName] ??
            0;

        if (requiredHours > 0) {
            try {
                const playerData = await Core.GetPlayerData(player);
                const playerHours = Math.floor(playerData?.hours ?? 0);
                if (playerHours < requiredHours) {
                    player.call('Notifications:Show', [
                        'error',
                        'Job blocat',
                        `Ai nevoie de cel puțin ${requiredHours} ore jucate pentru acest job. (Ai: ${playerHours} ore)`,
                        6000
                    ]);
                    return false;
                }
            } catch (e) {
                console.error(`[JOB] Error checking hours for ${player.name}:`, e);
                return false;
            }
        }

        console.log(`[JOB] Player ${player.name} starting job: ${resolvedJobName}`);

        this.activePlayers.set(player.id, {
            jobName: resolvedJobName,
            earned: 0,
            startTime: Date.now()
        });

        // Notify client
        player.call('job:started', [resolvedJobName]);

        const config = this.registeredJobs.get(resolvedJobName);
        if (config && config.onStart) {
            try {
                config.onStart(player);
            } catch (e) {
                console.error(`[JOB] Error in onStart for ${resolvedJobName}:`, e);
            }
        }

        return true;
    }

    /**
     * Stop the current job for a player.
     * Cleans up job vehicle if it exists.
     * @param player The player stopping the job.
     * @returns true if stopped, false if no job active.
     */
    static async Stop(player: PlayerMp): Promise<boolean> {
        const stats = this.activePlayers.get(player.id);
        if (!stats) return false;

        console.log(`[JOB] Player ${player.name} stopping job: ${stats.jobName}. Total Earned: ${stats.earned}`);

        const config = this.registeredJobs.get(stats.jobName);
        if (config && config.onStop) {
            try {
                config.onStop(player);
            } catch (e) {
                console.error(`[JOB] Error in onStop for ${stats.jobName}:`, e);
            }
        }

        // Cleanup vehicle
        if (stats.vehicle && mp.vehicles.exists(stats.vehicle)) {
            stats.vehicle.destroy();
        }

        this.activePlayers.delete(player.id);

        // Notify client
        player.call('job:stopped');
        return true;
    }

    /**
     * Assign a vehicle to the current job session.
     * It will be automatically destroyed when the job stops.
     */
    static SetJobVehicle(player: PlayerMp, vehicle: VehicleMp) {
        const stats = this.activePlayers.get(player.id);
        if (stats) {
            stats.vehicle = vehicle;
            // Mark vehicle as a job vehicle for security bypass
            vehicle.setVariable('engine', true)
            vehicle.setVariable('isJobVehicle', true);
        }
    }

    /**
     * Reward a player with money and track earnings.
     * @param player The player to reward.
     * @param amount Amount of money to give.
     * @returns true on success.
     */
    static async RewardPlayer(player: PlayerMp, amount: number): Promise<boolean> {
        if (!this.activePlayers.has(player.id)) return false;

        try {
            const data = await Core.GetPlayerData(player);
            if (!data) return false;

            if (!data.money) data.money = { cash: 0, bank: 0 };

            // Apply VIP job bonus
            const vipConfig = getActiveVip(data);
            if (vipConfig && vipConfig.jobBonus > 0) {
                amount = amount * (1 + vipConfig.jobBonus);
            }

            // Apply Temp Job Boost (from referral)
            const tempBoost = getTempJobBoost(data);
            if (tempBoost > 0) {
                amount = amount * (1 + tempBoost);
            }

            amount = Math.floor(amount);

            data.money.cash += amount;

            // Update stats
            const stats = this.activePlayers.get(player.id);
            if (stats) stats.earned += amount;

            await Core.SavePlayer(player, data);

            // Notify specific client about earnings update if needed
            // The UI might poll GetPlayers or listen to an event
            return true;
        } catch (e) {
            console.error(`[JOB] Error rewarding player ${player.name}:`, e);
            return false;
        }
    }

    /**
     * Spawn a vehicle for the job.
     * Handles cleanup of previous job vehicle.
     * @param player Player requesting the vehicle.
     * @param model Vehicle model name/hash.
     * @param pos Position to spawn.
     * @param heading Heading (default 0).
     * @returns The spawned VehicleMp entity or null.
     */
    static SpawnCar(player: PlayerMp, model: string | number, pos: Vector3, heading: number = 0): VehicleMp | null {
        if (!this.activePlayers.has(player.id)) return null;

        // --- CHECK FOR OBSTRUCTIONS ---
        const minDistance = 3.0; // Minimum clearance radius in meters
        let nearbyEntities = false;

        // Check for vehicles in the same dimension
        mp.vehicles.forEach((veh) => {
            if (nearbyEntities) return;
            if (veh.dimension === player.dimension && veh.dist(pos) < minDistance) {
                // If the obstruction is the player's old job vehicle, we ignore it
                // because it will be deleted in the cleanup step below.
                const stats = this.activePlayers.get(player.id);
                if (stats && stats.vehicle === veh) return;

                nearbyEntities = true;
            }
        });

        // Check for other players in the same dimension
        mp.players.forEach((p) => {
            if (nearbyEntities) return;
            if (p.dimension === player.dimension && p.id !== player.id && p.dist(pos) < minDistance) {
                nearbyEntities = true;
            }
        });

        if (nearbyEntities) {
            console.log(`[JOB] Spawn blocked for ${player.name} at ${pos.x}, ${pos.y}, ${pos.z}`);
            player.call('Notifications:Show', ['error', 'Zona blocată', 'Zona de spawn este ocupată. Mută vehiculele sau persoanele din zonă.']);
            return null; // Blocked
        }

        const stats = this.activePlayers.get(player.id);

        // Cleanup existing job vehicle
        if (stats && stats.vehicle && mp.vehicles.exists(stats.vehicle)) {
            stats.vehicle.destroy();
        }

        const modelHash = typeof model === 'string' ? mp.joaat(model) : model;
        // Basic validation for model
        if (!modelHash) return null;

        const veh = mp.vehicles.new(modelHash, pos, {
            heading: heading,
            color: [[255, 255], [255, 255]],
            numberPlate: "JOB",
            dimension: player.dimension
        });
        veh.controller = player;
        veh.setVariable('engine', true);
        veh.setVariable('isJobVehicle', true);

        if (stats) stats.vehicle = veh;

        // Put player in driver seat
        player.putIntoVehicle(veh, 0);

        return veh;
    }

    static GetPlayers(jobName: string): { name: string, earned: number }[] {
        const result: { name: string, earned: number }[] = [];
        this.activePlayers.forEach((stats, playerId) => {
            if (stats.jobName === jobName) {
                const p = mp.players.at(playerId);
                if (p && mp.players.exists(p)) {
                    result.push({ name: p.name, earned: stats.earned });
                }
            }
        });
        return result;
    }

    /**
     * Check if a player has an active job.
     * @param player The player to check.
     */
    static HasJob(player: PlayerMp): boolean {
        return this.activePlayers.has(player.id);
    }

    /**
     * Handle vehicle destruction.
     * If the vehicle belongs to an active job, stop the job.
     * @param vehicle The destroyed vehicle.
     */
    static HandleVehicleDeath(vehicle: VehicleMp) {
        // Iterate active players to find if this vehicle belongs to one
        for (const [playerId, stats] of this.activePlayers.entries()) {
            if (stats.vehicle === vehicle) {
                const p = mp.players.at(playerId);
                if (p && mp.players.exists(p)) {
                    p.outputChatBox("!{orange}[JOB]!{white} Job failed! Your vehicle was destroyed.");
                    this.Stop(p);
                } else {
                    // Player disconnected or invalid, clean up entry

                    this.activePlayers.delete(playerId);
                }
                break; // One vehicle belongs to one job
            }
        }
    }
}


// ------------------------------------------------------------------
// Remote Procedure Calls (Exposed to Client)
// ------------------------------------------------------------------

mp.events.addProc('job:start', (player: PlayerMp, jobName: string) => {
    return Job.Start(player, jobName);
});

mp.events.addProc('job:stop', (player: PlayerMp) => {
    return Job.Stop(player);
});


// Also handle as regular remote events (for callRemote from client)
mp.events.add('job:start', async (player: PlayerMp, jobName: string) => {
    const result = await Job.Start(player, jobName);
    if (result) {
        player.outputChatBox(`!{green}[JOB] !{white}Ai inceput jobul: ${jobName}`);
    } else {
        player.outputChatBox(`!{red}[JOB] !{white}Nu ai putut incepe jobul.`);
    }
});

mp.events.add('job:stop', async (player: PlayerMp) => {
    const result = await Job.Stop(player);
    if (result) {
        player.outputChatBox(`!{orange}[JOB] !{white}Ai oprit jobul.`);
    }
});


mp.events.addProc('job:spawnCar', (player: PlayerMp, model: string) => {
    const veh = Job.SpawnCar(player, model, player.position, player.heading);
    return veh ? veh.id : null; // Return vehicle remote ID/handle
});
// ------------------------------------------------------------------
// Job Loader
// ------------------------------------------------------------------

/**
 * Automatically load all job definition files in this directory.
 * This should be called once from the main server entry point.
 */
export function LoadAllJobs() {
    console.log(`[JOB] Scanning for job definition files...`);
    const jobsDir = __dirname;

    try {
        const files = fs.readdirSync(jobsDir);
        for (const file of files) {
            // Skip index files, declarations, maps, and non-script
            if (
                (file.endsWith('.ts') || file.endsWith('.js')) &&
                !file.startsWith('index') &&
                !file.endsWith('.d.ts') &&
                !file.endsWith('.map')
            ) {
                try {
                    require(path.join(jobsDir, file));
                    console.log(`[JOB] Loaded file: ${file}`);
                } catch (err) {
                    console.error(`[JOB] Failed to load ${file}:`, err);
                }
            }
        }
    } catch (e) {
        console.error(`[JOB] Error reading jobs directory:`, e);
    }
}
mp.events.addProc('job:getPlayers', (_player: PlayerMp, jobName: string) => {
    return Job.GetPlayers(jobName);
});

mp.events.addProc('job:reward', (player: PlayerMp, amount: number) => {
    // WARNING: Exposing raw reward via proc is risky without validation.
    // Assuming this is for rapid development/modularity as requested.
    return Job.RewardPlayer(player, amount);
});

mp.events.addProc('job:getAllJobs', (_player: PlayerMp) => {
    return Job.GetAllJobs();
});

mp.events.addProc('job:getJob', (_player: PlayerMp, jobName: string) => {
    return Job.GetJob(jobName);
});

// ------------------------------------------------------------------
// Event Handling & Cleanup
// ------------------------------------------------------------------

mp.events.add('playerQuit', (player: PlayerMp) => {
    if (Job.HasJob(player)) {
        Job.Stop(player);
    }
});

mp.events.add('playerDeath', (player: PlayerMp) => {
    if (Job.HasJob(player)) {
        player.outputChatBox("!{orange}[JOB]!{white} Job ended due to incapacitation.");
        Job.Stop(player);
    }
});

mp.events.add('vehicleDeath', (vehicle: VehicleMp) => {
    Job.HandleVehicleDeath(vehicle);
});
