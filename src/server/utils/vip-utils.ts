import { Config } from '../../shared/config';

export function getActiveVip(playerData: any) {
    const vip = playerData?.vip;
    if (!vip || !vip.vipType) return null;
    if (vip.vipDuration && vip.vipDuration > 0 && vip.vipDuration < Date.now()) return null;
    const vipConfig = (Config.VIP as any)[vip.vipType];
    return vipConfig || null;
}

export function getActiveVipType(playerData: any): string | null {
    const vip = playerData?.vip;
    if (!vip || !vip.vipType) return null;
    if (vip.vipDuration && vip.vipDuration > 0 && vip.vipDuration < Date.now()) return null;
    return vip.vipType;
}

export function getMaxGarageSlots(playerData: any, type: string = 'car'): number {
    const vipConfig = getActiveVip(playerData);
    const baseSlots = (Config.Tax.defaultGarageSlots as any)[type] || Config.Tax.defaultGarageSlots.car || 5;
    const shopSlotsByType = playerData?.shopGarageSlots;
    const shopSlots = shopSlotsByType && typeof shopSlotsByType === 'object'
        ? Number(shopSlotsByType[type] || 0)
        : 0;

    return baseSlots + (vipConfig?.addonGarageSlots || 0) + (Number.isFinite(shopSlots) ? Math.max(0, Math.floor(shopSlots)) : 0);
}

export function getTempJobBoost(playerData: any): number {
    if (!playerData) return 0;
    const expire = Number(playerData.tempJobBoostExpire || 0);
    if (expire > 0 && expire > Date.now()) {
        return Number(playerData.tempJobBoostPercentage || 0);
    }
    return 0;
}
