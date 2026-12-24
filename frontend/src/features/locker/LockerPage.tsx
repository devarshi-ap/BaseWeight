import { useState } from "react";
import { useMe } from "../auth/useMe";
import { useLocker } from "./useLocker";
import type { LockerItem, LockerSystem } from "./types";
import { formatWeight } from "./formatWeight";
import GearSheet from "../gear/GearSheet";
import { type GearResponse } from "../gear/types";
import SystemRow from "./SystemRow";


type SheetState = 
    | null 
    | { mode: 'add'; presetSlotId?: number }
    | { mode: 'edit'; gear: GearResponse };


export default function LockerPage() {
    const me = useMe();
    const locker = useLocker();
    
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

    const handleAddGear = (slotId: number) => {
        setSheet({ mode: "add", presetSlotId: slotId });
    }

    const handleEditGear = (item: LockerItem, slotId: number) => {
        setSheet({
            mode: 'edit',
            gear: {
                id: item.id,
                slotId: slotId,           // the slot this item is inside
                name: item.name,
                unitWeightG: item.unitWeightG,
                totalWeightG: item.totalWeightG,
                quantity: item.quantity,
                photoUrl: null,         // null for now
            }
        });
    }

    return (
        <section>
            {/* Summary header: data.totalItems and formatWeight(data.totalWeightG, unit) */}
            <span>{data.totalItems}</span>
            <span>{formatWeight(data.totalWeightG, unitPref)}</span>

            {/* Map over data.systems, one block per system */}
            {data.systems.map((system: LockerSystem) => (
                <div key={system.id}>
                    <SystemRow system={system} unitPref={unitPref} onAddGear={handleAddGear} onEditGear={handleEditGear}/>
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