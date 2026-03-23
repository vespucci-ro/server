import { Key } from "@/miscs/enums";
import { NUI } from "./browser";
import { PlayerData } from "@/players/data";

interface Command {
    name: string;
    callback: (args: string[]) => void;
    adminlevel: number;
}

interface Chat {
    commands: Map<string, Command>;
    Open: () => void;
    AddMessage: (message: string, type?: string) => void;
    Clear: () => void;
    Close: () => void;
    RegisterCommand: (name: string, callback: (args: string[]) => void, adminlevel: number) => void;
    DoesCommandExist: (name: string) => boolean;
    IsOpen: boolean;
}

export const Chat = {
    commands: new Map<string, Command>(),
    Open: () => {
        NUI.SetFocus(true, true);
        NUI.call('Chat:Open');
    },
    AddMessage: (message: string, type: string = 'info') => {
        NUI.call('Chat:AddMessage', message, type);
    },
    IsOpen: false,
    Clear: () => {
        NUI.call('Chat:Clear');
    },
    Close: () => {
        NUI.SetFocus(false, false);
        NUI.call('Chat:Close');
    },
    RegisterCommand: (name: string, callback: (args: string[]) => void, adminlevel: number) => {
        const normalized = String(name || '').trim().toLowerCase();
        if (!normalized) return;
        Chat.commands.set(normalized, { name: normalized, callback, adminlevel });
    },
    DoesCommandExist: (name: string) => {
        return Chat.commands.has(String(name || '').trim().toLowerCase());
    }
} as Chat;

mp.keys.bind(Key.T, true, () => {
    if (!NUI.Focus) {
        NUI.SetFocus(true, true);
        NUI.call('Chat:Open');
        Chat.IsOpen = true;
    }
});

mp.events.add('Chat:SendMessage', (message: string) => {
    const normalizedMessage = String(message || '');
    const isCommand = normalizedMessage.startsWith('/');

    if (!isCommand) {
        mp.events.callRemote('Server:Chat:SendMessage', normalizedMessage);
        return;
    }

    const parts = normalizedMessage.slice(1).trim().split(/\s+/).filter(Boolean);
    const command = String(parts[0] || '').toLowerCase();
    const args = parts.slice(1);

    if (!command) {
        return;
    }

    const foundCommand = Chat.commands.get(command);
    if (!foundCommand) {
        mp.events.callRemote('Server:Chat:SendMessage', `/${command}${args.length ? ` ${args.join(' ')}` : ''}`);
        return;
    }

    if (foundCommand.adminlevel > PlayerData.admin) {
        Chat.AddMessage('Nu ai nivelul necesar pentru a folosi aceasta comanda', 'error');
        return;
    }

    foundCommand.callback(args);
});

mp.events.add('Client:Chat:AddMessage', (message: string, type: string) => {
    Chat.AddMessage(message, type)
})

mp.events.add('Client:Chat:AddMessageWithMeta', (message: string, type: string, adminLevel: number, factionName: string, vipType: string) => {
    NUI.call('Chat:AddMessageWithMeta', message, type, adminLevel, factionName, vipType || '')
})

mp.events.add('Client:Chat:Clear', () => {
    Chat.Clear()
})

mp.events.add('Client:Chat:Close', () => {
    Chat.IsOpen = false
})

mp.events.add('payday:showReceipt', (receiptData: string) => {
    NUI.call('payday:showReceipt', receiptData)
})