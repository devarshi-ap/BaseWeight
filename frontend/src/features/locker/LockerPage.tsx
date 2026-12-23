import { useState } from "react";
import { useMe } from "../auth/useMe";
import { useLocker } from "./useLocker";
import type { LockerSystem } from "./types";
import { formatWeight } from "./formatWeight";
import GearSheet from "../gear/GearSheet";
import { type GearResponse } from "../gear/types";


type SheetState = 
    | null 
    | { mode: 'add'; presetSlotId?: number }
    | { mode: 'edit'; gear: GearResponse };


export default function LockerPage() {
    const me = useMe();
    const locker = useLocker();
    
    // which systems are expanded; start empty so everything is collapsed
    const [expanded, setExpanded] = useState<Set<number>>(new Set());
    // Gear Sheet state
    const [sheet, setSheet] = useState<SheetState>(null);
    
    // Loading / error message checker
    if (locker.isPending) {
        return <p>Loading...</p>;
    }
    
    if (locker.isError) {
        return <p>Error: {locker.error.message}</p>;
    }

    // Pull out the data (LockerResponse) and unit preference
    const data = locker.data;
    const unitPref = me.data?.unitPref;

    // Toggle a system open or closed by id
    function toggleId(systemId: number) {
        setExpanded((prev) => {
            const next = new Set(prev);
            if (next.has(systemId)) {
                next.delete(systemId);
            } else {
                next.add(systemId);
            }
            return next;
        })
    }



    return (
        <section>
            {/* Summary header: data.totalItems and formatWeight(data.totalWeightG, unit) */}
            <span>{data.totalItems}</span>
            <span>{formatWeight(data.totalWeightG, unitPref)}</span>

            {/* Map over data.systems, one block per system */}
            {data.systems.map((system: LockerSystem) => (
                <div key={system.id}>
                    <button
                        type="button"
                        aria-expanded={expanded.has(system.id)}
                        onClick={() => toggleId(system.id)}
                    >
                        {/* system name, itemCount, formatWeight(system.totalWeightG, unit) */}
                        <span>{system.name}</span>
                        <span>{system.itemCount} {system.itemCount === 1 ? 'item' : 'items'}</span>
                        <span>{formatWeight(system.totalWeightG, unitPref)}</span>
                    </button>

                    {/* Only when expanded: map system.slots -> slot blocks */}
                    {expanded.has(system.id) && 
                        <ul>
                            {system.slots.map(slot => (
                                <li key={slot.id}>
                                    {/* a. slot name, then a Core badge if slot.core, a Custom badge if slot.custom */}
                                    <span>{slot.name}</span>
                                    {slot.core && <span>Core</span>}
                                    {slot.custom && <span>Custom</span>}

                                    <ul>
                                        {/* b. if slot.items.length === 0 → show "Empty" otherwise → a list of slot.items */}
                                        {slot.items.length === 0 ? (<li>Empty</li>) : 
                                            slot.items.map(item => (
                                                /* c. each item: name, formatWeight(item.totalWeightG, unit), and "×{item.quantity}" only when quantity > 1 */
                                                <li key={item.id}>
                                                    <button type="button"
                                                        onClick={() => setSheet({
                                                            mode: 'edit',
                                                            gear: {
                                                                id: item.id,
                                                                slotId: slot.id,           // the slot this item is inside
                                                                name: item.name,
                                                                unitWeightG: item.unitWeightG,
                                                                totalWeightG: item.totalWeightG,
                                                                quantity: item.quantity,
                                                                photoUrl: null,         // null for now
                                                            },
                                                        })}
                                                    >
                                                        <span>{item.name}</span>
                                                        {item.quantity > 1 && <span>x{item.quantity}</span>}
                                                        <span> — {formatWeight(item.totalWeightG, unitPref)}</span>
                                                    </button>
                                                </li>
                                            ))
                                        }
                                    </ul>

                                    {/* Same add gear button as below, but preselected with the slot */}
                                    <button type="button" onClick={() => setSheet({ mode: "add", presetSlotId: slot.id })} aria-label={`Add gear to ${slot.name}`}>+</button>
                                </li>
                            ))}
                        </ul>}
                    

                </div>
            ))}

            {/* add gear button --> opens add mode with no preset slot */}
            <button type="button" onClick={() => setSheet({ mode: "add" })}>Add Gear</button>

            {/* render the sheet only while the state isn't null */}
            {sheet && (
                <GearSheet
                    mode={sheet.mode}
                    gear={sheet.mode === 'edit' ? sheet.gear : undefined}
                    presetSlotId={sheet.mode === 'add' ? sheet.presetSlotId : undefined}
                    onClose={() => setSheet(null)}
                />
            )}



        </section>
    );
}