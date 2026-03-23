import { Chat } from "@/chat";
import { VehicleShop } from "../database/models/VehicleShops";
import { VipVehicleShop } from "../database/models/VipVehicleShops";

type RestockMode = "all" | "category" | "vehicle";

interface ParsedRestockArgs {
    mode: RestockMode;
    selector: string;
    amount: number;
}

interface RestockCounters {
    shopsChanged: number;
    vehiclesUpdated: number;
}

const DEFAULT_STOCK = 20;

const normalize = (value: any): string => String(value || "").trim().toLowerCase();

const isPositiveInteger = (value: string): boolean => /^\d+$/.test(value) && Number(value) > 0;

const parseCurrentStock = (value: any): number => {
    const parsed = parseInt(String(value), 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_STOCK;
};

const getUsage = (): string => {
    return "Folosire: /restock all [amount] | /restock category <nume> [amount] | /restock vehicle <model|name> [amount]";
};

const parseArgs = (args: string[]): ParsedRestockArgs | null => {
    if (!args.length) return null;

    const mode = normalize(args[0]) as RestockMode;
    if (!["all", "category", "vehicle"].includes(mode)) return null;

    if (mode === "all") {
        if (args.length === 1) {
            return { mode, selector: "", amount: 1 };
        }

        if (args.length === 2 && isPositiveInteger(args[1])) {
            return { mode, selector: "", amount: parseInt(args[1], 10) };
        }

        return null;
    }

    if (args.length < 2) return null;

    let amount = 1;
    let selectorTokens = args.slice(1);

    if (selectorTokens.length > 1) {
        const lastToken = selectorTokens[selectorTokens.length - 1];
        if (isPositiveInteger(lastToken)) {
            amount = parseInt(lastToken, 10);
            selectorTokens = selectorTokens.slice(0, -1);
        }
    }

    const selector = selectorTokens.join(" ").trim();
    if (!selector.length) return null;

    return {
        mode,
        selector: normalize(selector),
        amount,
    };
};

const matchesVehicle = (vehicle: any, mode: RestockMode, selector: string): boolean => {
    if (mode === "all") return true;

    if (!vehicle || typeof vehicle !== "object") return false;

    if (mode === "category") {
        return normalize(vehicle.category) === selector;
    }

    const model = normalize(vehicle.model);
    const name = normalize(vehicle.name);
    return model === selector || name === selector;
};

const restockModelShops = async (
    shops: any[],
    mode: RestockMode,
    selector: string,
    amount: number,
): Promise<RestockCounters> => {
    const counters: RestockCounters = {
        shopsChanged: 0,
        vehiclesUpdated: 0,
    };

    for (const shop of shops) {
        const vehicles = Array.isArray((shop as any).get("vehicles"))
            ? [...(shop as any).get("vehicles")]
            : Array.isArray((shop as any).vehicles)
                ? [...(shop as any).vehicles]
                : [];

        if (!vehicles.length) continue;

        let shopChanged = false;

        for (let i = 0; i < vehicles.length; i++) {
            const veh = vehicles[i];
            if (!matchesVehicle(veh, mode, selector)) continue;

            const currentStock = parseCurrentStock(veh?.stock);
            const nextStock = currentStock + amount;
            vehicles[i] = {
                ...veh,
                stock: nextStock,
            };

            counters.vehiclesUpdated += 1;
            shopChanged = true;
        }

        if (!shopChanged) continue;

        (shop as any).set("vehicles", vehicles);
        (shop as any).changed("vehicles", true);
        await (shop as any).save();
        counters.shopsChanged += 1;
    }

    return counters;
};

Chat.RegisterCommand("restock", async (player: PlayerMp, args: string[]) => {
    const parsed = parseArgs(args);
    if (!parsed) {
        Chat.SendMessageToPlayer(player, getUsage(), "error");
        return;
    }

    const normalShops = await VehicleShop.findAll();
    const vipShops = await VipVehicleShop.findAll();

    const normalCounters = await restockModelShops(normalShops as any[], parsed.mode, parsed.selector, parsed.amount);
    const vipCounters = await restockModelShops(vipShops as any[], parsed.mode, parsed.selector, parsed.amount);

    const totalUpdated = normalCounters.vehiclesUpdated + vipCounters.vehiclesUpdated;
    if (totalUpdated === 0) {
        Chat.SendMessageToPlayer(player, "Nu au fost gasite vehicule pentru criteriul selectat.", "warning");
        return;
    }

    mp.events.call("VehicleShop:ServerRefresh");
    mp.events.call("VipVehicleShop:ServerRefresh");

    const selectorLabel = parsed.mode === "all" ? "all" : parsed.selector;
    Chat.SendMessageToPlayer(
        player,
        `Restock aplicat: mode=${parsed.mode}, selector=${selectorLabel}, amount=+${parsed.amount}, updated=${totalUpdated}, normalShops=${normalCounters.shopsChanged}, vipShops=${vipCounters.shopsChanged}`,
        "success",
    );
}, 5);
