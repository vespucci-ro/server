declare global {
    interface Window {
        mp: any;
        inventoryApp: {
            openInventory: (data: any) => void;
            closeInventory: () => void;
            updateInventory: (data: any) => void;
        };
    }
}

export { };
