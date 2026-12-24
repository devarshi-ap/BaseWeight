import { Plus } from "lucide-react";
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
        // <>
        //     {/* Backpack [Core] [Custom] */}
        //     <span>{slot.name}</span>
        //     {slot.core && <span>Core</span>}
        //     {slot.custom && <span>Custom</span>}

        //     <ul>
        //         {/* b. if slot.items.length === 0 → show "Empty" otherwise → a list of slot.items */}
        //         {slot.items.length === 0 
        //             ? (<li>Empty</li>) 
        //             : slot.items.map(item => (
        //                 <li key={item.id}>
        //                     <ItemRow item={item} unitPref={unitPref} slotId={slot.id} onEditGear={onEditGear}/>
        //                 </li>
        //             ))
        //         }
        //     </ul>

        //     {/* Same add gear button as in LockerPage, but preselected with the slot */}
        //     <button type="button" onClick={() => onAddGear(slot.id)} aria-label={`Add gear to ${slot.name}`}>+</button>
        // </>

        <div className="px-4 py-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
                {/* SLOT-NAME [Core] [Custom] */}
                <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[14px] font-bold text-nook-ink truncate">{slot.name}</span>
                    {slot.core && (<span className="px-2.5 py-0.5 rounded-full bg-nook-mint-soft text-nook-mint-ink text-[12px] font-bold shrink-0 whitespace-nowrap">Core</span>)}
                    {slot.custom && (<span className="px-2.5 py-0.5 rounded-full bg-nook-sky-soft text-nook-sky-ink text-[12px] font-bold shrink-0 whitespace-nowrap">Custom</span>)}
                </div>

                {/* ADD GEAR BUTTON (preselected slot info) */}
                <button
                    type="button"
                    onClick={() => onAddGear(slot.id)}
                    aria-label={`Add gear to ${slot.name}`}
                    className="w-8 h-8 rounded-full bg-nook-sun text-nook-sun-ink flex items-center justify-center shrink-0 transition-all duration-150 hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nook-leaf"
                >
                    <Plus className="w-[18px] h-[18px]" strokeWidth={2.5} aria-hidden="true" />
                </button>

                {slot.items.length === 0 
                    // EMPTY SLOT -> AddGear Btn + "Empty"
                    ? (<button
                        type="button"
                        onClick={() => onAddGear(slot.id)}
                        className="w-full text-left bg-nook-cream/60 rounded-2xl px-3.5 py-2.5 border border-dashed border-nook-border transition-colors duration-150 hover:bg-nook-sand/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nook-leaf min-h-[42px]"
                        >
                            <span className="text-[13px] font-semibold text-nook-muted italic">Empty</span>
                        </button>) 

                    // NON-EMPTY SLOT -> Render Slot's Item's
                    : (<ul className="flex flex-col gap-1.5">
                        {slot.items.map((item) => (
                            <li key={item.id}>
                                <ItemRow
                                    item={item}
                                    unitPref={unitPref}
                                    slotId={slot.id}
                                    onEditGear={onEditGear}
                                />
                            </li>
                        ))}
                        </ul>
                )}
            </div>
        </div>
    )
}