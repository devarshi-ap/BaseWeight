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
        <button type="button" onClick={() => onEditGear(item, slotId)} className="w-full flex items-center justify-between gap-2 bg-nook-cream rounded-2xl px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-nook-sand/70 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nook-leaf min-h-[44px]">
            {/* Show Item's Name & Quantity */}
            <div className="flex items-center gap-2 min-w-0">
                <span className="text-[14px] font-semibold text-nook-ink truncate">{item.name}</span>
                {item.quantity > 1 && (<span className="px-2 py-0.5 rounded-full bg-nook-sand font-mono text-[12px] font-semibold text-nook-ink tabular-nums shrink-0">×{item.quantity}</span>)}
            </div>

            {/* Item's Total Weight */}
            <span className="font-mono text-[13px] font-semibold text-nook-muted tabular-nums shrink-0">
                {formatWeight(item.totalWeightG, unitPref)}
            </span>
        </button>
    )
}