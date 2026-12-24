import type { Me } from "../auth/useMe";
import ItemRow from "./ItemRow";
import type { LockerItem, LockerSlot } from "./types";

interface SlotRowProps {
    slot: LockerSlot;
    unitPref: Me['unitPref'] | undefined;
    onAddGear: (slotId: number) => void;
    onEditGear: (item: LockerItem, slotId: number) => void;
}

export default function SlotRow({ slot, unitPref, onAddGear, onEditGear }: SlotRowProps) {
    return (
        <>
            {/* Backpack [Core] [Custom] */}
            <span>{slot.name}</span>
            {slot.core && <span>Core</span>}
            {slot.custom && <span>Custom</span>}

            <ul>
                {/* b. if slot.items.length === 0 → show "Empty" otherwise → a list of slot.items */}
                {slot.items.length === 0 
                    ? (<li>Empty</li>) 
                    : slot.items.map(item => (
                        <li key={item.id}>
                            <ItemRow item={item} unitPref={unitPref} slotId={slot.id} onEditGear={onEditGear}/>
                        </li>
                    ))
                }
            </ul>

            {/* Same add gear button as in LockerPage, but preselected with the slot */}
            <button type="button" onClick={() => onAddGear(slot.id)} aria-label={`Add gear to ${slot.name}`}>+</button>
        </>
    )
}