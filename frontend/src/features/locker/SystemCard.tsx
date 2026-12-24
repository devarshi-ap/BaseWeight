import { useState } from "react";
import type { Me } from "../auth/useMe";
import type { LockerItem, LockerSystem } from "./types";
import { formatWeight } from "./formatWeight";
import SlotRow from "./SlotRow";
import { Backpack, ChevronDown, Compass, Cross, Droplets, Flashlight, Moon, Shirt, Sparkles, Tent, Utensils, Wrench } from "lucide-react";

interface SystemCardProps {
    system: LockerSystem;
    unitPref: Me['unitPref'] | undefined;
    expanded: boolean;
    onToggle: () => void;
    onAddGear: (slotId: number) => void;
    onEditGear: (item: LockerItem, slotId: number) => void;
}

// Mapper-Fx for System Name -> Icon
function SystemIcon({ name }: { name: string }) {
    // maps lowercase names
    const systemName = name.toLowerCase();
    const baseIconClass = 'w-[18px] h-[18px]';

    // In order of Packing_order
    if (systemName.includes('pack')) {
        return (
            // 1. PACK = Backpack
            <span className="w-8 h-8 rounded-full bg-nook-mint-soft text-nook-mint-ink flex items-center justify-center shrink-0">
                <Backpack className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('shelter')) {
        return (
            // 2. SHELTER = Tent
            <span className="w-8 h-8 rounded-full bg-nook-mint-soft text-nook-mint-ink flex items-center justify-center shrink-0">
                <Tent className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('sleep')) {
        return (
            // 3. SLEEP = Moon
            <span className="w-8 h-8 rounded-full bg-nook-mint-soft text-nook-mint-ink flex items-center justify-center shrink-0">
                <Moon className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('kitchen') || systemName.includes('cook')) {
        return (
            // 4. KITCHEN = Cook
            <span className="w-8 h-8 rounded-full bg-nook-mint-soft text-nook-mint-ink flex items-center justify-center shrink-0">
                <Utensils className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('water')) {
        return (
            // 5. WATER = water droplet
            <span className="w-8 h-8 rounded-full bg-nook-sky-soft text-nook-sky-ink flex items-center justify-center shrink-0">
                <Droplets className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('clothing')) {
        return (
            // 6. CLOTHING = Shirt
            <span className="w-8 h-8 rounded-full bg-nook-mint-soft text-nook-mint-ink flex items-center justify-center shrink-0">
                <Shirt className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('navigation')) {
        return (
            // 7. NAV = Compass
            <span className="w-8 h-8 rounded-full bg-nook-sky-soft text-nook-sky-ink flex items-center justify-center shrink-0">
                <Compass className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('light') || systemName.includes('power')) {
        return (
            // 8. LIGHTING & POWER = Flashlight
            <span className="w-8 h-8 rounded-full bg-nook-sand text-nook-ink flex items-center justify-center shrink-0">
                <Flashlight className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('hygiene')) {
        return (
            // 9. Hygiene = Cleanliness Sparkle
            <span className="w-8 h-8 rounded-full bg-nook-sky-soft text-nook-sky-ink flex items-center justify-center shrink-0">
                <Sparkles className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    } else if (systemName.includes('first aid') || systemName.includes('safety')) {
        // 10. FIRST AID & SAFETY = [Red] Cross
        return (
            <span className="w-8 h-8 rounded-full bg-nook-mint-soft text-nook-mint-ink flex items-center justify-center shrink-0">
                <Cross className={baseIconClass} strokeWidth={2.4} aria-hidden="true" />
            </span>
        );
    } else {
        // 11. EXTRAS = Wrench
        return (
            <span className="w-8 h-8 rounded-full bg-nook-sand text-nook-ink flex items-center justify-center shrink-0">
                <Wrench className={baseIconClass} strokeWidth={2.2} aria-hidden="true" />
            </span>
        );
    }
}

export default function SystemCard({ system, unitPref, expanded, onToggle, onAddGear, onEditGear }: SystemCardProps) {
    // build system's div's id
    const bodyId = `system-${system.id}-body`;

    return (
        <article className="rounded-3xl bg-nook-card border-2 border-nook-border overflow-hidden">
            {/* System Card's Expandable Button */}
            <button type="button" aria-expanded={expanded} aria-controls={bodyId} onClick={onToggle} className="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-nook-sand/40 transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nook-leaf min-h-[58px]">
                {/* Button's LHS: ICON + NAME + #ITEMS */}
                <div className="flex items-center gap-2.5 min-w-0">
                    <SystemIcon name={system.name} />
                    <h2 className="font-display text-[17px] leading-snug font-semibold text-nook-ink truncate">
                        {system.name}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-nook-sand font-mono text-[12px] font-semibold text-nook-muted tabular-nums shrink-0">
                        {system.itemCount}
                    </span>
                </div>

                {/* Button's RHS: TOTAL SYSTEM WEIGHT + EXPANDABLE TOGGLE-CHEVRON */}
                <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-mono text-[13px] font-semibold text-nook-leaf tabular-nums">
                        {formatWeight(system.totalWeightG, unitPref)}
                    </span>
                    <ChevronDown
                        aria-hidden="true"
                        strokeWidth={2.2}
                        className={`w-5 h-5 text-nook-muted transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                    />
                </div>
            </button>

            {/* EXPANDED SYSTEM */}
            {expanded && (
                <div id={bodyId} className="border-t-2 border-dashed border-nook-border divide-y divide-nook-sand">
                    {system.slots.map((slot) => (
                        <SlotRow
                            key={slot.id}
                            slot={slot}
                            unitPref={unitPref}
                            onAddGear={onAddGear}
                            onEditGear={onEditGear}
                        />
                    ))}
                </div>
            )}
        </article>
    )
}