import { NUI } from '@/nui/browser';

let isWizardOpen = false;

mp.events.add('PlantingWizard:Show', (payload: string) => {
    NUI.ToggleHud(false);
    NUI.SetFocus(true, true);
    NUI.call('PlantingWizard:Open', payload);
    isWizardOpen = true;
});

mp.events.add('PlantingWizard:Reloaded', (payload: string) => {
    if (!isWizardOpen) return;
    NUI.call('PlantingWizard:Reloaded', payload);
});

mp.events.add('PlantingWizard:FieldSnippet', (snippet: string) => {
    if (!isWizardOpen) return;
    NUI.call('PlantingWizard:FieldSnippet', snippet);
});

mp.events.add('PlantingWizard:Close', () => {
    NUI.SetFocus(false, false);
    NUI.ToggleHud(true);
    isWizardOpen = false;
});

mp.events.add('PlantingWizard:GenerateFieldSnippet', (payload: string) => {
    mp.events.callRemote('PlantingWizard:GenerateFieldSnippet', payload);
});

mp.events.add('PlantingWizard:ReloadRequest', () => {
    mp.events.callRemote('PlantingWizard:ReloadRequest');
});
