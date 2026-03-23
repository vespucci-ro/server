import { Core } from "@/core";
import { isMemberOfFaction, getMembers } from "@/factions";
import { Chat } from "@/chat";

mp.events.add('idcard:getData', async (player: PlayerMp, cardType: string) => {
    const playerData = await Core.GetPlayerData(player);
    if (!playerData) return;

    let cardData: any = {
        type: cardType,
        name: playerData.character.name || '',
        surname: playerData.character.surname || '',
        id: playerData.id.toString(),
        gender: playerData.character.gender || 'Unknown',
        created_at: playerData.createdAt || Date.now(),
        // Add player remote ID to allow clients to take mugshot locally
        targetId: player.id
    };

    // Card-specific data
    if (cardType === 'buletin') {
        cardData.title = 'Carte de identitate';
        cardData.age = playerData.character.age || 0;
        cardData.showAge = true;
    } else if (cardType === 'politie') {
        // Check if player is in faction
        const factionCheck = await isMemberOfFaction('Politia Romana', playerData.id);
        if (!factionCheck.isMember) {
            Chat.SendMessageToPlayer(player, "You are not a member of Politia Romana!", 'error');
            return;
        }

        cardData.title = 'Legitimatie Politia Los Santos';
        cardData.showAge = false;
        cardData.showRank = true;

        // Get actual rank name from members list
        const members = await getMembers('Politia Romana');
        const member = members.find(m => m.id === playerData.id);
        if (member && member.rank && member.rank.name) {
            cardData.rank = member.rank.name;
        } else {
            cardData.rank = 'Officer';
        }
    } else if (cardType === 'medici') {
        // Check if player is in faction
        const factionCheck = await isMemberOfFaction('Medici', playerData.id);
        if (!factionCheck.isMember) {
            Chat.SendMessageToPlayer(player, "You are not a member of Medici!", 'error');
            return;
        }

        cardData.title = 'Legitimatie Servicii Medicale';
        cardData.showAge = false;
        cardData.showRank = true;

        // Get actual rank name from members list
        const members = await getMembers('Medici');
        const member = members.find(m => m.id === playerData.id);
        if (member && member.rank && member.rank.name) {
            cardData.rank = member.rank.name;
        } else {
            cardData.rank = 'Medic';
        }
    } else if (cardType === 'driver_license') {
        cardData.title = 'Permis de conducere';
        cardData.showAge = false;
        cardData.showLicenses = true;

        // Get licenses
        const licenses = playerData.licenses || { A: false, B: false, C: false };
        const activeLicenses = [];
        if (licenses.A) activeLicenses.push('A');
        if (licenses.B) activeLicenses.push('B');
        if (licenses.C) activeLicenses.push('C');

        cardData.licenses = activeLicenses.join(', ') || 'None';
    }

    // OPTIMIZATION: Use forEachInRange instead of filtering full player list
    mp.players.forEachInRange(player.position, 3.0, (p) => {
        p.call('idcard:display', [JSON.stringify(cardData)]);
    });
});
