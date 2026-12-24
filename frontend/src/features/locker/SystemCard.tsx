import { useState } from "react";
import type { Me } from "../auth/useMe";
import type { LockerItem, LockerSystem } from "./types";
import { formatWeight } from "./formatWeight";
import SlotRow from "./SlotRow";

interface SystemCardProps {
    system: LockerSystem;
    unitPref: Me['unitPref'] | undefined;
    onAddGear: (slotId: number) => void;
    onEditGear: (item: LockerItem, slotId: number) => void;
}

export default function SystemCard({ system, unitPref, onAddGear, onEditGear }: SystemCardProps) {
    // which systems are expanded; initial false so everything is collapsed
    const [expanded, setExpanded] = useState(false);

    // Toggle a system open or closed
    function toggleExpand() {
        setExpanded(!expanded);
    }

    return (
        <>
            <button type="button" aria-expanded={expanded} onClick={() => toggleExpand()}>
                {/* Pack 3 items 15lbs */}
                <span>{system.name}</span>
                <span>{system.itemCount} {system.itemCount === 1 ? 'item' : 'items'}</span>
                <span>{formatWeight(system.totalWeightG, unitPref)}</span>
            </button>

            {/* Only when expanded: map system.slots -> slot blocks */}
            {expanded &&
                <ul>
                    {system.slots.map(slot => (
                        <li key={slot.id}>
                            <SlotRow slot={slot} unitPref={unitPref} onAddGear={onAddGear} onEditGear={onEditGear} />
                        </li>
                    ))}
                </ul>
            }
        </>
    )
}