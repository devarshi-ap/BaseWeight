import type { Me } from "../auth/useMe";
import { formatWeight } from "./formatWeight";
import type { LockerItem } from "./types";

interface ItemRowProps {
    item: LockerItem;
    unitPref: Me['unitPref'] | undefined;
    slotId: number;
    onEditGear: (item: LockerItem, slotId: number) => void;
}

export default function ItemRow({ item, unitPref, slotId, onEditGear}: ItemRowProps) {
    return (
        <button type="button" onClick={() => onEditGear(item, slotId)}>
            {/* Osprey Aether 55L (1) - 5lbs */}
            <span>{item.name}</span>
            {item.quantity > 1 && <span>x{item.quantity}</span>}
            <span> — {formatWeight(item.totalWeightG, unitPref)}</span>
        </button>
    )
}