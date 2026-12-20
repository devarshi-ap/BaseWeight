// Shared TS types for the four backend records (LockerResponse, LockerSystem, LockerSlot, LockerItem)

export interface LockerResponse {
    totalItems: number;
    totalWeightG: number;
    systems: LockerSystem[];
}

export interface LockerSystem {
    id: number;
    name: string;
    packingOrder: number;
    itemCount: number; // number of gear entries (not sum of quantities)
    totalWeightG: number;
    slots: LockerSlot[];
}

export interface LockerSlot {
    id: number;
    name: string;
    core: boolean;
    custom: boolean;
    items: LockerItem[];
}

export interface LockerItem {
    id: string; // no UUID, so use string
    name: string;
    unitWeightG: number;
    quantity: number;
    totalWeightG: number;
}