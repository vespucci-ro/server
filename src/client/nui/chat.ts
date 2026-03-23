import { Key } from "@/miscs/enums";
import { NUI } from "./browser";
import { PlayerData } from "@/players/data";

interface Command {
    name: string;
    callback: (args: string[]) => void;
    adminlevel: number;
}

interface Chat {
    commands: Command[];
    Open: () => void;
    AddMessage: (message: string, type?: string) => void;
    Clear: () => void;
    Close: () => void;
    RegisterCommand: (name: string, callback: (args: string[]) => void, adminlevel: number) => void;
    DoesCommandExist: (name: string) => boolean;
    IsOpen: boolean;
}

export const Chat = {
    commands: [],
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
        Chat.commands.push({ name, callback, adminlevel });
    },
    DoesCommandExist: (name: string) => {
        return Chat.commands.some((command) => command.name === name);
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
    let isCommand = message.startsWith('/')
    if (isCommand) {
        let command = message.split(' ')[0].replace('/', '')
        let args = message.split(' ').slice(1)
        if (Chat.DoesCommandExist(command)) {
            let foundCommand = Chat.commands.find((cmd) => cmd.name === command)
            if (foundCommand) {
                if (foundCommand.adminlevel > PlayerData.admin) {
                    Chat.AddMessage('Nu ai nivelul necesar pentru a folosi aceasta comanda', 'error')
                    return
                }
                foundCommand.callback(args)
            }
        } else {
            mp.events.callRemote('Server:Chat:SendMessage', message)
        }
        return
    }
    mp.events.callRemote('Server:Chat:SendMessage', message)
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