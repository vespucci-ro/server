import { Chat } from "@/chat";
import { Core } from "@/core";
import { Account } from "@/database/models/Accounts";
import { Op } from 'sequelize';

interface Ticket {
    id: string;
    creatorRemoteId: number;
    creatorName: string;
    dbId: number;
    reason: string;
    description: string;
    timestamp: number;
    dimension: number;
    position: Vector3;
}

class TicketSystem {
    private tickets: Ticket[] = [];
    private ticketCounter = 0;

    constructor() {
        this.initCommands();
        this.initEvents();
        console.log("[TicketSystem] Initialized");
    }

    private initCommands() {
        // User command to open creation modal
        Chat.RegisterCommand('ticket', async (player: PlayerMp) => {
            console.log(`[TicketSystem] Player ${player.name} (${player.id}) executed /ticket`);
            const playerData = await Core.GetPlayerData(player);
            if (playerData && playerData.admin > 0) {
                return Chat.SendMessageToPlayer(player, "Administratorii nu pot crea tichete!", "error");
            }
            player.call('tickets:openCreator');
        }, 0);

        // Admin command to see ticket list
        Chat.RegisterCommand('tklist', async (player: PlayerMp) => {
            console.log(`[TicketSystem] Admin ${player.name} (${player.id}) executed /tklist`);
            const playerData = await Core.GetPlayerData(player);
            if (playerData.admin < 1) {
                console.log(`[TicketSystem] Admin access denied for ${player.name} (Admin Level: ${playerData.admin})`);
                return Chat.SendMessageToPlayer(player, "Nu ai acces la aceasta comanda!", "error");
            }
            this.sendListToAdmin(player);
        }, 1);

        // Admin command to take oldest ticket
        Chat.RegisterCommand('tk', async (player: PlayerMp) => {
            console.log(`[TicketSystem] Admin ${player.name} (${player.id}) executed /tk`);
            const playerData = await Core.GetPlayerData(player);
            if (playerData.admin < 1) {
                return Chat.SendMessageToPlayer(player, "Nu ai acces la aceasta comanda!", "error");
            }

            if (this.tickets.length === 0) {
                console.log(`[TicketSystem] /tk failed: No active tickets.`);
                return Chat.SendMessageToPlayer(player, "Nu exista tichete active!", "info");
            }

            const oldestTicket = this.tickets[0];
            console.log(`[TicketSystem] /tk taking oldest ticket: ${oldestTicket.id} from ${oldestTicket.creatorName}`);
            this.handleAccept(player, oldestTicket.id);
        }, 1);

        // /raport command for level 5+ admins
        Chat.RegisterCommand('raport', async (player: PlayerMp, args: string[]) => {
            const myData = await Core.GetPlayerData(player);
            if (myData.admin < 5) {
                return Chat.SendMessageToPlayer(player, "Nu ai acces la aceasta comanda!", "error");
            }

            const [targetIdStr] = args;

            if (targetIdStr) {
                // Individual report for a specific admin DBID
                const targetId = parseInt(targetIdStr);
                if (isNaN(targetId)) return Chat.SendMessageToPlayer(player, "ID invalid!", "error");

                // Using the exported model to avoid require issues if possible, but let's be safe
                const account = await Account.findByPk(targetId) as any;

                if (!account) {
                    return Chat.SendMessageToPlayer(player, "Adminul cu acest DBID nu a fost gasit!", "error");
                }

                if (account.admin < 1) {
                    return Chat.SendMessageToPlayer(player, "Acest utilizator nu este administrator!", "error");
                }

                Chat.SendMessageToPlayer(player, `--- Raport Admin: ${account.name} (DBID: ${account.id}) ---`, "info");
                Chat.SendMessageToPlayer(player, `Admin Level: ${account.admin}`, "info");
                Chat.SendMessageToPlayer(player, `Tichete Rezolvate: ${account.ticketsHelped}`, "success");
            } else {
                // Open UI for all admins summary
                const admins = await Account.findAll({
                    where: {
                        admin: { [Op.gt]: 0 }
                    },
                    attributes: ['id', 'name', 'admin', 'ticketsHelped'],
                    order: [['ticketsHelped', 'DESC']]
                });

                const adminData = admins.map((a: any) => ({
                    id: a.id,
                    name: a.name,
                    level: a.admin,
                    tickets: a.ticketsHelped
                }));

                player.call('tickets:cef:openRaport', [JSON.stringify(adminData)]);
            }
        }, 5);

        // Admin command to set dimension
        Chat.RegisterCommand('setdimension', async (player: PlayerMp, args: string[]) => {
            console.log(`[TicketSystem] Admin ${player.name} executed /setdimension with args: ${args.join(', ')}`);
            const playerData = await Core.GetPlayerData(player);
            if (playerData.admin < 1) {
                return Chat.SendMessageToPlayer(player, "Nu ai acces la aceasta comanda!", "error");
            }

            if (args.length < 2) {
                return Chat.SendMessageToPlayer(player, "Utilizare: /setdimension [db_id] [dimension]", "info");
            }

            const targetDbId = parseInt(args[0]);
            const dimension = parseInt(args[1]);

            if (isNaN(targetDbId) || isNaN(dimension)) {
                return Chat.SendMessageToPlayer(player, "Argumente invalide!", "error");
            }

            const targetPlayer = Core.GetPlayerById(targetDbId);
            if (!targetPlayer) {
                console.log(`[TicketSystem] /setdimension failed: Target player (DBID: ${targetDbId}) not found.`);
                return Chat.SendMessageToPlayer(player, "Jucatorul nu este online!", "error");
            }

            targetPlayer.dimension = dimension;
            console.log(`[TicketSystem] Dimension matched: ${targetPlayer.name} is now in dimension ${dimension}`);
            Chat.SendMessageToPlayer(player, `Ai setat dimensiunea lui ${targetPlayer.name} la ${dimension}.`, "success");
            Chat.SendMessageToPlayer(targetPlayer, `Adminul ${player.name} ti-a setat dimensiunea la ${dimension}.`, "info");
        }, 1);
    }

    private initEvents() {
        mp.events.add('tickets:client:submit', async (player: PlayerMp, formJson: string) => {
            console.log(`[TicketSystem] Received 'tickets:client:submit' from ${player.name}`);
            const playerData = await Core.GetPlayerData(player);
            if (!playerData) {
                console.log(`[TicketSystem] Submit failed: Could not get player data for ${player.name}`);
                return;
            }

            if (playerData.admin > 0) {
                return Chat.SendMessageToPlayer(player, "Administratorii nu pot crea tichete!", "error");
            }

            try {
                const form = JSON.parse(formJson);
                this.ticketCounter++;
                const ticket: Ticket = {
                    id: `T-${this.ticketCounter}`,
                    creatorRemoteId: player.id,
                    creatorName: player.name,
                    dbId: playerData.id,
                    reason: form.reason,
                    description: form.description,
                    timestamp: Date.now(),
                    dimension: player.dimension,
                    position: player.position
                };

                this.tickets.push(ticket);
                console.log(`[TicketSystem] New Ticket Created: ID=${ticket.id}, Reason=${ticket.reason}, Creator=${ticket.creatorName}`);

                Chat.SendMessageToPlayer(player, "Tichetul tau a fost trimis cu succes! Un admin il va prelua in curand.", "success");
                this.notifyAdmins(`[TICKET] Un nou tichet a fost creat de ${player.name} (${playerData.id}): ${form.reason}`);
                this.updateAllAdminsLists();
            } catch (e) {
                console.error("[TicketSystem] Error parsing ticket form:", e);
            }
        });

        mp.events.add('tickets:client:accept', async (player: PlayerMp, ticketId: string) => {
            console.log(`[TicketSystem] Admin ${player.name} clicked accept for ticket ${ticketId}`);
            this.handleAccept(player, ticketId);
        });

        mp.events.add('tickets:client:delete', async (player: PlayerMp, ticketId: string) => {
            console.log(`[TicketSystem] Admin ${player.name} clicked delete for ticket ${ticketId}`);
            const playerData = await Core.GetPlayerData(player);
            if (playerData.admin < 1) return;

            const index = this.tickets.findIndex(t => t.id === ticketId);
            if (index !== -1) {
                const ticket = this.tickets[index];
                this.tickets.splice(index, 1);
                console.log(`[TicketSystem] Ticket ${ticketId} deleted by ${player.name}`);
                Chat.SendMessageToPlayer(player, `Ai sters tichetul lui ${ticket.creatorName}.`, "info");
                this.updateAllAdminsLists();
            }
        });
    }

    private async handleAccept(admin: PlayerMp, ticketId: string) {
        const adminData = await Core.GetPlayerData(admin);
        if (adminData.admin < 1) return;

        const index = this.tickets.findIndex(t => t.id === ticketId);
        if (index === -1) {
            console.log(`[TicketSystem] HandleAccept failed: Ticket ${ticketId} no longer exists.`);
            return Chat.SendMessageToPlayer(admin, "Tichetul nu mai exista!", "error");
        }

        const ticket = this.tickets[index];
        const targetPlayer = mp.players.at(ticket.creatorRemoteId);

        if (!targetPlayer || !mp.players.exists(targetPlayer)) {
            console.log(`[TicketSystem] HandleAccept failed: Creator ${ticket.creatorName} is offline.`);
            Chat.SendMessageToPlayer(admin, "Jucatorul care a creat tichetul nu mai este online! Sterg tichetul...", "warning");
            this.tickets.splice(index, 1);
            this.updateAllAdminsLists();
            return;
        }

        // Teleport admin to player and match dimension
        admin.dimension = targetPlayer.dimension;
        admin.position = targetPlayer.position;
        console.log(`[TicketSystem] Admin ${admin.name} accepted ticket ${ticketId}. Teleported to ${targetPlayer.name} (Dim: ${targetPlayer.dimension})`);

        Chat.SendMessageToPlayer(admin, `Ai acceptat tichetul lui ${ticket.creatorName}. Te-ai teleportat la el.`, "success");
        Chat.SendMessageToPlayer(targetPlayer, `Adminul ${admin.name} ti-a acceptat tichetul si a sosit la tine.`, "success");

        // Increment admin ticket counter
        adminData.ticketsHelped = (adminData.ticketsHelped || 0) + 1;
        await Core.SavePlayer(admin, adminData);
        // Also save to DB immediately to ensure persistence for reports
        await Core.SavePlayerToDatabase(admin);

        // Remove ticket after accepting
        this.tickets.splice(index, 1);
        this.updateAllAdminsLists();
    }

    private async notifyAdmins(message: string) {
        mp.players.forEach(async (p) => {
            const data = await Core.GetPlayerData(p);
            if (data && data.admin >= 1) {
                Chat.SendMessageToPlayer(p, message, "info");
                p.call('Notifications:Show', ['information', 'Tichet Nou', message]);
            }
        });
    }

    private sendListToAdmin(player: PlayerMp) {
        const uiTickets = this.tickets.map(t => ({
            id: t.id,
            creatorId: t.creatorRemoteId,
            creatorName: t.creatorName,
            dbId: t.dbId,
            reason: t.reason,
            description: t.description,
            timestamp: t.timestamp
        }));
        console.log(`[TicketSystem] Sending list (${uiTickets.length} tickets) to Admin ${player.name}`);
        player.call('tickets:openAdmin', [JSON.stringify(uiTickets)]);
    }

    private async updateAllAdminsLists() {
        const uiTickets = this.tickets.map(t => ({
            id: t.id,
            creatorId: t.creatorRemoteId,
            creatorName: t.creatorName,
            dbId: t.dbId,
            reason: t.reason,
            description: t.description,
            timestamp: t.timestamp
        }));
        const json = JSON.stringify(uiTickets);
        console.log(`[TicketSystem] Updating ticket list for all online admins. Count: ${uiTickets.length}`);

        mp.players.forEach(async (p) => {
            const data = await Core.GetPlayerData(p);
            if (data && data.admin >= 1) {
                p.call('tickets:updateList', [json]);
            }
        });
    }
}

new TicketSystem();
