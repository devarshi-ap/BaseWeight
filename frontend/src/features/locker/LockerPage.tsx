import { useMemo, useState } from "react";
import { useMe } from "../auth/useMe";
import { useLocker } from "./useLocker";
import type { LockerItem, LockerSystem } from "./types";
import { formatWeight } from "./formatWeight";
import GearSheet from "../gear/GearSheet";
import { type GearResponse } from "../gear/types";
import SystemCard from "./SystemCard";
import { useUpdateUnitPref } from "../profile/useUnitPref";
import { Leaf, Plus } from "lucide-react";


type SheetState =
    | null
    | { mode: 'add'; presetSlotId?: number }
    | { mode: 'edit'; gear: GearResponse };

// only Backpack expanded on initial view
const DEFAULT_EXPANDED_SYSTEM_IDS = [1];

export default function LockerPage() {
    // call hooks
    const me = useMe();
    const locker = useLocker();
    const updateUnitPref = useUpdateUnitPref();

    // define initial states
    const [sheet, setSheet] = useState<SheetState>(null);
    const [expandedIds, setExpandedIds] = useState<Set<number>>(
        () => new Set(DEFAULT_EXPANDED_SYSTEM_IDS),
    );
    
    // pull out unitPref from data hook (imperial default)
    const unitPref = me.data?.unitPref ?? 'imperial';

    // extract array of all system IDs from locker.data & cache it across re-renders so it's only recalculated when locker.data changes (systems themselves change)
    const allSystemIds = useMemo(
        () => locker.data?.systems.map((s) => s.id) ?? [],
        [locker.data],
    );

    // get all expended systems
    const allExpanded = allSystemIds.length > 0 && allSystemIds.every((id) => expandedIds.has(id));

    // toggle expand for a system given its ID
    const toggleSystem = (id: number) => {
        setExpandedIds((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id); // toggle
            return next;
        });
    };

    const toggleAllSystems = () => {
        allExpanded ? setExpandedIds(new Set()) : setExpandedIds(new Set(allSystemIds));
    };

    const handleToggleUnit = () => {
        if (updateUnitPref.isPending) return;
        updateUnitPref.mutate(unitPref === 'imperial' ? 'metric' : 'imperial');
    };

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

    // Loading / error message checker
    if (locker.isPending) {
        return (
            <div className="px-5 pt-6 flex flex-col gap-4">
                <div className="h-10 w-40 rounded-2xl bg-nook-sand animate-pulse" />
                <div className="grid grid-cols-2 gap-3">
                    <div className="h-20 rounded-3xl bg-nook-card border-2 border-nook-border animate-pulse" />
                    <div className="h-20 rounded-3xl bg-nook-leaf/80 animate-pulse" />
                </div>
                <div className="h-44 rounded-3xl bg-nook-card border-2 border-nook-border animate-pulse" />
                <div className="h-24 rounded-3xl bg-nook-card border-2 border-nook-border animate-pulse" />
            </div>
        );
    }

    if (locker.isError) {
        return (
            <div className="px-5 pt-8">
                <div className="rounded-3xl bg-nook-card border-2 border-nook-border p-5 flex flex-col items-start gap-3">
                    <h2 className="font-display text-[18px] font-bold text-nook-ink">
                        Couldn&apos;t load your locker
                    </h2>
                    <p className="text-[14px] font-semibold text-nook-muted">
                        {locker.error.message}
                    </p>
                    <button
                        type="button"
                        onClick={() => locker.refetch()}
                        className="px-4 py-2 rounded-full bg-nook-leaf text-nook-card font-display text-[14px] font-semibold"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    // Pull out the data (LockerResponse) and unit preference
    const data = locker.data;

    return (
        // <section>
        //     {/* Summary header: data.totalItems and formatWeight(data.totalWeightG, unit) */}
        //     <span>{data.totalItems}</span>
        //     <span>{formatWeight(data.totalWeightG, unitPref)}</span>

        //     {/* Map over data.systems, one block per system */}
        //     {data.systems.map((system: LockerSystem) => (
        //         <div key={system.id}>
        //             <SystemCard system={system} unitPref={unitPref} onAddGear={handleAddGear} onEditGear={handleEditGear} />
        //         </div>
        //     ))}

        //     {/* add gear button --> opens add mode with no preset slot */}
        //     <button type="button" onClick={() => setSheet({ mode: "add" })}>Add Gear</button>

        //     {/* render the sheet only while the state isn't null */}
        //     {sheet && (
        //         <GearSheet
        //             mode={sheet.mode}
        //             gear={sheet.mode === 'edit' ? sheet.gear : undefined}
        //             presetSlotId={sheet.mode === 'add' ? sheet.presetSlotId : undefined}
        //             onClose={() => setSheet(null)}
        //         />
        //     )}
        // </section>

        <div className="w-full flex flex-col">
            {/* AnimalCrossing-inspired Summary Header with: TOTAL_ITEMS & TOTAL_WEIGHT */}
            <header className="px-5 pt-6 pb-5">
                {/* 1. Leaf_Logo + Locker (Top Left) */}
                <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                        {/* Leaf Logo */}
                        <div className="w-9 h-9 rounded-2xl bg-nook-leaf text-nook-card flex items-center justify-center shadow-sm shrink-0">
                            <Leaf className="w-5 h-5" fill="currentColor" strokeWidth={1.8} aria-hidden="true" />
                        </div>
                        {/* Logo Title */}
                        <h1 className="font-display text-[26px] md:text-[30px] leading-tight font-bold text-nook-ink">
                            Locker
                        </h1>
                    </div>

                    {/* Toggle Unit Button (Top Right) */}
                    <button
                        type="button"
                        onClick={handleToggleUnit}
                        disabled={updateUnitPref.isPending}
                        title="Switch weight units"
                        aria-label={`Switch weight units (currently ${unitPref === 'imperial' ? 'lb / oz' : 'g / kg'})`}
                        className="px-3.5 py-1.5 rounded-full bg-nook-sand border border-nook-border font-mono text-[12px] font-semibold text-nook-muted tabular-nums hover:text-nook-ink hover:border-nook-ink/30 transition-colors whitespace-nowrap shrink-0"
                    >
                        {unitPref === 'imperial' ? 'lb / oz' : 'g / kg'}
                    </button>
                </div>
                
                {/* 2. Actual Summary Header Boxes (Two: items, weight) */}
                <div className="grid grid-cols-2 gap-3">
                    {/* Total Items box */}
                    <div className="rounded-3xl bg-nook-card border-2 border-nook-border px-4 py-3.5 flex flex-col gap-0.5">
                        <span className="text-[12px] font-bold text-nook-muted">
                            Total items
                        </span>
                        <span className="font-display text-[24px] leading-tight font-bold text-nook-ink tabular-nums">
                            {data.totalItems}
                        </span>
                    </div>

                    {/* Total Weight box (formatted based on current unitPref toggle) */}
                    <div className="rounded-3xl bg-nook-leaf border-2 border-nook-leaf px-4 py-3.5 flex flex-col gap-0.5 text-nook-card">
                        <span className="text-[12px] font-bold text-nook-mint-soft">
                            Total weight
                        </span>
                        <span className="font-display text-[22px] sm:text-[24px] leading-tight font-bold text-nook-card tabular-nums">
                            {formatWeight(data.totalWeightG, unitPref)}
                        </span>
                    </div>
                </div>

                {/* Utility row: [Expand/Collapse all] & [Add gear CTA] */}
                <div className="mt-4 flex items-center justify-between gap-3">
                    {/* [Expand/Collapse all systems] button */}
                    <button
                        type="button"
                        onClick={toggleAllSystems}
                        className="text-[13px] font-bold text-nook-muted hover:text-nook-ink underline underline-offset-4 decoration-nook-border hover:decoration-nook-ink transition-colors whitespace-nowrap shrink-0"
                    >
                        {allExpanded ? 'Collapse all' : 'Expand all systems'}
                    </button>

                    {/* [Add gear CTA] */}
                    <button
                        type="button"
                        onClick={() => setSheet({ mode: 'add' })}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-nook-sun text-nook-sun-ink font-display text-[14px] font-semibold transition-all duration-150 hover:opacity-90 active:scale-95 whitespace-nowrap shrink-0 min-h-[40px]"
                    >
                        <Plus className="w-4 h-4" strokeWidth={2.6} aria-hidden="true" />
                        <span>Add gear</span>
                    </button>
                </div>
            </header>

            {/* Expandable SystemCards (single column mobile, 2-column grid on desktop) */}
            <section className="px-5 flex flex-col gap-3.5 md:grid md:grid-cols-2 md:gap-4 md:items-start">
                {data.systems.map((system: LockerSystem) => (
                <SystemCard
                    key={system.id}
                    system={system}
                    unitPref={unitPref}
                    expanded={expandedIds.has(system.id)}
                    onToggle={() => toggleSystem(system.id)}
                    onAddGear={handleAddGear}
                    onEditGear={handleEditGear}
                />
                ))}
            </section>
            
            {/* Gear Sheet (Add/Edit) */}
            {sheet && (
                <GearSheet
                    mode={sheet.mode}
                    gear={sheet.mode === 'edit' ? sheet.gear : undefined}
                    presetSlotId={sheet.mode === 'add' ? sheet.presetSlotId : undefined}
                    onClose={() => setSheet(null)}
                />
            )}
        </div>
    );
}