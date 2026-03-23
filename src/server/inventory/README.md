# Inventory System

A complete inventory management system for RageMP with player-related features.

## Features

- **Full Inventory Management**: 42 slot inventory with weight system
- **Fast Slots**: 4 quick access slots (keys 1-4)
- **Item Actions**:
  - Use items
  - Drop items
  - Give items to nearby players
  - Split stackable items
  - Drag and drop items
- **Search Functionality**: Filter items by name
- **Context Menu**: Right-click for item actions
- **Database Persistence**: All inventory data saved to PostgreSQL

## Structure

```
src/
├── server/
│   ├── database/
│   │   └── models/
│   │       └── Inventory.ts          # Database model
│   └── inventory/
│       ├── items.ts                  # Item definitions
│       ├── manager.ts                # Core inventory logic
│       ├── events.ts                 # Event handlers
│       ├── commands.ts               # Admin commands
│       └── index.ts                  # Module exports
├── client/
│   └── inventory/
│       └── index.ts                  # Client-side handlers
└── cef/
    └── src/
        └── components/
            └── Inventar.vue          # UI component
```

## Usage

### Opening Inventory
- Press `I` key to toggle inventory
- Use `/inv` command

### Item Actions
- **Right-click** on an item to open context menu
- **Drag and drop** to move items
- **Use**: Consume or equip the item
- **Drop**: Drop item on the ground
- **Give**: Give item to nearby player (within 3m)
- **Split**: Split stackable items into separate stacks

### Fast Slots
- Drag items to fast slots (1-4)
- Press number keys (1-4) to use items in fast slots

### Admin Commands
- `/giveitem <itemName> [quantity]` - Give yourself an item
- `/clearinv` - Clear your inventory
- `/inv` - Toggle inventory

## Available Items

Items are stored in the database. Default items are automatically seeded on server start:
- `water` - Water Bottle
- `bread` - Bread
- `phone` - Mobile Phone
- `money` - Cash
- `weapon_pistol` - Pistol
- `ammo_pistol` - Pistol Ammo
- `bandage` - Bandage
- `medkit` - Medical Kit
- `lockpick` - Lockpick
- `rope` - Rope

## Adding New Items

Items are stored in the database. To add new items, insert them into the `items` table:

```sql
INSERT INTO items (name, label, weight, stackable, usable, max_stack, description)
VALUES ('your_item', 'Your Item Name', 1.0, true, true, 50, 'Item description');
```

**Note**: The `image` field is automatically generated in the Vue component based on the item name. Images should be placed at:
```
https://cdn.vespucci.ro/images/items/{item_name}.png
```

Alternatively, you can add items programmatically using the Item model:

```typescript
import { Item } from '@/database/models/Items';

await Item.create({
    name: 'your_item',
    label: 'Your Item Name',
    weight: 1.0,
    stackable: true,
    usable: true,
    maxStack: 50,
    description: 'Item description'
});
```

## Events

### Server-side
- `Inventory:OnUseItem` - Triggered when player uses an item
- `Inventory:OnDropItem` - Triggered when player drops an item

### Client-side
- `Inventory:Toggle` - Toggle inventory visibility
- `Inventory:Update` - Update inventory data

## Database Schema

```sql
CREATE TABLE inventories (
    id SERIAL PRIMARY KEY,
    rgscid INTEGER NOT NULL,
    items JSON NOT NULL DEFAULT '[]',
    fastSlots JSON NOT NULL DEFAULT '{}',
    maxWeight FLOAT NOT NULL DEFAULT 50.0,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

## Configuration

Weight limits and inventory size can be configured in:
- `src/server/database/models/Inventory.ts` - Default max weight
- `cef/src/components/Inventar.vue` - Inventory grid size (currently 42 slots)
