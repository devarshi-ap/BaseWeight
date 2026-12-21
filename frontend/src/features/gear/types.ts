// matches the backend GearRequest record
export interface GearInput {
    slotId: number;
    name: string;
    unitWeightG: number;
    quantity: number;
}

// matches the backend GearResponse record (what create and update return)
export interface GearResponse {
    id: string;
    slotId: number;
    name: string;
    unitWeightG: number;
    totalWeightG: number;
    quantity: number;
    photoUrl: string | null;
}