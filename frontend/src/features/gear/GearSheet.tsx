import { useCallback, useEffect, useRef, useState } from "react";
import type { GearResponse } from "./types";
import { useLocker } from "../locker/useLocker";
import { useCreateGear, useDeleteGear, useUpdateGear } from "./useGearHooks";
import { useMe } from "../auth/useMe";
import { formatWeight, gramsToOz, ozToGrams } from "../locker/formatWeight";
import { Minus, Plus, Trash2, X } from "lucide-react";


interface GearSheetProps {
    mode: 'add' | 'edit';
    gear?: GearResponse;          // only in edit mode
    presetSlotId?: number;        // set when opened from a slot row
    onClose: () => void;
}

export default function GearSheet({ mode, gear, presetSlotId, onClose }: GearSheetProps) {
    // React ref to directly access the sheet's div for manipulation
    const sheetRef = useRef<HTMLDivElement>(null);

    // Slot options come from the Locker data already fetched (and get Me for unitPref)
    const locker = useLocker();
    const me = useMe();
    const unitPref = me.data?.unitPref ?? 'imperial';

    // Form state (start with gear in edit mode [load up gear details])
    const [confirmingDelete, setConfirmingDelete] = useState(false); // whether the user has tapped Delete once and needs to confirm
    const [slotId, setSlotId] = useState<number | ''>(gear?.slotId ?? presetSlotId ?? '');
    const [name, setName] = useState(gear?.name ?? '');
    const [weightInput, setWeightInput] = useState<string>(() => {
        if (gear?.unitWeightG == null) return '';
        return unitPref === 'imperial'
            ? String(gramsToOz(gear.unitWeightG))
            : String(gear.unitWeightG);
    });
    const [quantity, setQuantity] = useState<number>(gear?.quantity ?? 1);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Gear Mutations
    const createGear = useCreateGear();
    const updateGear = useUpdateGear();
    const deleteGear = useDeleteGear();
    const saving = createGear.isPending || updateGear.isPending || deleteGear.isPending;

    function parseUnitWeightG(): number | null {
        // input -> trim whitespace -> non-empty & finite? -> return formatted based on unitPref
        const trimmed = weightInput.trim();
        if (!trimmed) return null;
        const num = Number(trimmed);
        if (!Number.isFinite(num) || num <= 0) return null;
        if (unitPref === 'imperial') {
            return ozToGrams(num);
        }
        if (!Number.isInteger(num)) return null;
        return num;
    }

    // Form input data validation helper (build error obj along the way if it comes up)
    function validate(): { errors: Record<string, string>; unitWeightG: number | null } {
        const e: Record<string, string> = {};

        if (!name.trim() || name.trim().length > 50) { e.name = 'Name is required (max 50 characters).'; }
        if (slotId === '') e.slotId = 'Please select a slot';
        const parsedG = parseUnitWeightG();
        if (parsedG === null || parsedG < 1 || parsedG > 99_999) {
            e.unitWeight =
                unitPref === 'imperial'
                    ? 'Enter a valid weight in oz (above 0 oz up to 3,527 oz).'     // format weight err message based on unitPref
                    : 'Enter a whole number in grams between 1 g and 99,999 g.';
        }
        if (quantity < 1 || quantity > 99) e.quantity = 'Quantity must be between 1 and 99';

        return { errors: e, unitWeightG: parsedG };
    }

    // form submit event handler
    function handleSubmit(event: React.SubmitEvent) {
        event.preventDefault();
        const { errors: foundErrors, unitWeightG } = validate();
        setErrors(foundErrors);
        if (Object.keys(foundErrors).length > 0 || unitWeightG === null) return; // if any error found during data validation or weight sent back is null, abort

        const input = {
            slotId: slotId as number,
            name: name.trim(),
            unitWeightG,
            quantity,
        };
        const options = { onSuccess: onClose }; // common option for both mutations

        if (mode === "add") {
            // ADD MODE (POST)
            createGear.mutate(input, options);
        } else {
            // EDIT MODE (PUT)
            updateGear.mutate({ id: gear!.id, input }, options)
        }
    }

    const handleClose = useCallback(() => {
        if (saving) return;
        onClose();
    }, [saving, onClose]);

    const stepQty = (delta: number) => {
        setQuantity((prev) => Math.min(99, Math.max(1, prev + delta)));
        if (errors.quantity) setErrors((prev) => ({ ...prev, quantity: '' }));
    };


    // const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     setName(e.target.value);
    // };

    // const handleSlotIdChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    //     const val = e.target.value;
    //     setSlotId(val === '' ? '' : Number(val));
    // };

    // const handleUnitWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     const val = e.target.value;
    //     setWeightInput(val === '' ? '' : Number(val));
    // }

    // const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    //     setQuantity(Number(e.target.value));
    // }

    // Close on Escape: add a keydown listener on mount, remove it on unmount
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') handleClose();
        }
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [handleClose]);


    // Move focus into the sheet when it opens
    useEffect(() => {
        sheetRef.current?.focus({ preventScroll: true });
    }, []);


    // scroll lock runs once on open and restores the original value on close
    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = originalOverflow;
        }
    }, []);

    const title = mode === 'add' ? 'Add Gear' : 'Edit Gear'; // title based on 'mode' prop passed
    const parsedPreviewG = parseUnitWeightG();
    const mutationError = createGear.error ?? updateGear.error ?? deleteGear.error;

    return (
        // BACKDROP (clicking it closes the sheet)
        <div onClick={handleClose} className="fixed inset-0 z-40 flex items-end sm:items-center justify-center sm:p-6 bg-nook-ink/40 animate-scrim-enter">
            {/* SHEET */}
            <section
                ref={sheetRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="sheet-title"
                tabIndex={-1}
                onClick={(e) => e.stopPropagation()}
                className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-3xl bg-nook-card border-t-2 border-x-2 sm:border-2 border-nook-border px-5 pt-3 pb-7 flex flex-col gap-4 outline-none animate-sheet-enter shadow-lg"
            >
                {/* Drag handle (mobile) */}
                <div className="flex justify-center sm:hidden">
                    <span className="w-10 h-1.5 rounded-full bg-nook-border" />
                </div>

                {/* Sheet header: Title (Add/Edit Gear) + X-button (close sheet) */}
                <header className="flex items-center justify-between gap-2">
                    <h2 id="sheet-title" className="font-display text-[22px] leading-tight font-bold text-nook-ink">
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={saving}
                        aria-label="Close sheet"
                        className="w-9 h-9 rounded-full bg-nook-sun text-nook-sun-ink flex items-center justify-center shrink-0 transition-all duration-150 hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nook-leaf"
                    >
                        <X className="w-[18px] h-[18px]" strokeWidth={2.5} aria-hidden="true" />
                    </button>
                </header>

                {/* Form (X input fields) */}
                <form id="gear-form" className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    {/* 1. Name Input [+err msg] */}
                    <label className="flex flex-col gap-1.5">
                        <span className="text-[14px] font-bold text-nook-ink">Name</span>
                        <input
                            id="gear-name"
                            name="name"
                            type="text"
                            maxLength={50}
                            value={name}
                            onChange={(e) => {
                                setName(e.target.value);
                                if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                            }}
                            placeholder="e.g., Gossamer Gear Polycryo"
                            className="w-full rounded-2xl border-2 border-nook-border bg-nook-cream px-3.5 py-2.5 text-[14px] font-semibold text-nook-ink placeholder:text-nook-muted/80 focus:border-nook-leaf focus:outline-none transition-colors"
                        />

                        {errors.name && (
                            <span className="text-[12px] font-semibold text-light-error">
                                {errors.name}
                            </span>
                        )}
                    </label>

                    {/* 2. Slot input (grouped by System) [+err msg]*/}
                    <label className="flex flex-col gap-1.5">
                        <span className="text-[14px] font-bold text-nook-ink">Slot</span>
                        <select
                            id="gear-slot"
                            name="slotId"
                            value={slotId}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSlotId(val === '' ? '' : Number(val));
                                if (errors.slotId) setErrors((prev) => ({ ...prev, slotId: '' }));
                            }}
                            className="w-full rounded-2xl border-2 border-nook-border bg-nook-cream px-3.5 py-2.5 text-[14px] font-semibold text-nook-ink focus:border-nook-leaf focus:outline-none transition-colors"
                        >
                            <option value="">Select a slot...</option>
                            {locker.data?.systems.map((system) => (
                                <optgroup key={system.id} label={system.name}>
                                    {system.slots.map((slot) => (
                                        <option key={slot.id} value={slot.id}>
                                            {slot.name} — {system.name}
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>

                        {errors.slotId && (
                            <span className="text-[12px] font-semibold text-light-error">
                                {errors.slotId}
                            </span>
                        )}
                    </label>

                    {/* 4. Unit weight && 5. Quantity (side by side) */}
                    <div className="grid grid-cols-2 gap-3">
                        {/* 4. Unit weight [+err msg] */}
                        <label className="flex flex-col gap-1.5">
                            <span className="text-[14px] font-bold text-nook-ink">Unit weight</span>
                            <div className="relative flex items-center">
                                <input
                                    id="gear-weight"
                                    name="unitWeight"
                                    type="number"
                                    inputMode="decimal"
                                    min={unitPref === 'imperial' ? '0.1' : '1'}
                                    step={unitPref === 'imperial' ? '0.1' : '1'}
                                    max={unitPref === 'imperial' ? '3527' : '99999'}
                                    value={weightInput}
                                    onChange={(e) => {
                                        setWeightInput(e.target.value);
                                        if (errors.unitWeight) {
                                            setErrors((prev) => ({ ...prev, unitWeight: '' }));
                                        }
                                    }}
                                    placeholder={unitPref === 'imperial' ? '1.6' : '45'}
                                    className="no-spinner w-full rounded-2xl border-2 border-nook-border bg-nook-cream pl-3.5 pr-10 py-2.5 font-mono text-[14px] font-semibold tabular-nums text-nook-ink placeholder:text-nook-muted/70 focus:border-nook-leaf focus:outline-none transition-colors"
                                />
                                <span className="font-mono text-[12px] font-semibold text-nook-muted absolute right-3.5 pointer-events-none">
                                    {unitPref === 'imperial' ? 'oz' : 'g'}
                                </span>
                            </div>

                            {errors.unitWeight && (
                                <span className="text-[12px] font-semibold text-light-error">
                                    {errors.unitWeight}
                                </span>
                            )}
                        </label>

                        {/* 5. Quantity [+err msg] */}
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[14px] font-bold text-nook-ink">Quantity</span>
                            <div className="flex items-center justify-between rounded-2xl border-2 border-nook-border bg-nook-cream px-2 py-1.5 h-[46px]">
                                <button
                                    type="button"
                                    aria-label="Decrease quantity"
                                    onClick={() => stepQty(-1)}
                                    disabled={quantity <= 1}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-nook-muted hover:bg-nook-sand disabled:opacity-40 transition-colors"
                                >
                                    <Minus className="w-[18px] h-[18px]" strokeWidth={2.5} aria-hidden="true" />
                                </button>
                                <span id="qty-value" className="font-mono text-[14px] font-semibold text-nook-ink tabular-nums">
                                    {quantity}
                                </span>
                                <button
                                    type="button"
                                    aria-label="Increase quantity"
                                    onClick={() => stepQty(1)}
                                    disabled={quantity >= 99}
                                    className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-nook-sun text-nook-sun-ink hover:opacity-90 active:scale-95 disabled:opacity-40 transition-all"
                                >
                                    <Plus className="w-[18px] h-[18px]" strokeWidth={2.5} aria-hidden="true" />
                                </button>
                            </div>

                            {errors.quantity && (
                                <span className="text-[12px] font-semibold text-light-error">
                                    {errors.quantity}
                                </span>
                            )}
                        </div>

                        {/* Show Preview Total Weight for X Quantity */}
                        {parsedPreviewG !== null && parsedPreviewG > 0 && quantity > 1 && (
                            <p className="text-[12px] font-semibold text-nook-muted font-mono tabular-nums -mt-1">
                                Total weight for ×{quantity}:{' '}
                                {formatWeight(parsedPreviewG * quantity, unitPref)}
                            </p>
                        )}

                        {mutationError && (
                            <p className="text-[13px] font-semibold text-light-on-error-container bg-light-error-container rounded-2xl px-3.5 py-2.5">
                                {mutationError.message}
                            </p>
                        )}

                        {/* Primary Save button */}
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-nook-leaf text-nook-card font-display text-[15px] font-semibold transition-all duration-150 hover:opacity-95 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nook-leaf disabled:opacity-60 min-h-[48px]"
                        >
                            {saving ? 'Saving...' : mode === 'add' ? 'Save gear' : 'Save changes'}
                        </button>

                        {/* Delete flow in edit mode (two-tap confirmation from BaseWeight) */}
                        {mode === 'edit' && (
                            <div className="flex items-center gap-2 pt-1">
                                {confirmingDelete ? (
                                    // Confirm Delete Btn -> SHOW 2 BTN CTA's (Confirm / Keep)
                                    <>
                                        {/* CONFIRM DELETE Btn */}
                                        <button
                                            type="button"
                                            disabled={saving}
                                            onClick={() =>
                                                deleteGear.mutate(gear!.id, { onSuccess: onClose })
                                            }
                                            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-error text-light-on-error font-display text-[14px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 min-h-[44px]"
                                        >
                                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                                            <span>Confirm delete</span>
                                        </button>

                                        {/* KEEP btn */}
                                        <button
                                            type="button"
                                            disabled={saving}
                                            onClick={() => setConfirmingDelete(false)} // reset confirming delete to false (keeping)
                                            className="px-4 py-2.5 rounded-full bg-nook-sand text-nook-ink font-display text-[14px] font-semibold transition-colors hover:bg-nook-border/60 min-h-[44px]"
                                        >
                                            Keep
                                        </button>
                                    </>
                                ) : (
                                    // Initial Delete Btn
                                    <button
                                        type="button"
                                        disabled={saving}
                                        onClick={() => setConfirmingDelete(true)} // trigger above ternary by setting state
                                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-light-error-container text-light-on-error-container font-display text-[14px] font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 min-h-[44px]"
                                    >
                                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                                        <span>Delete gear</span>
                                    </button>
                                )}
                            </div>
                        )}

                    </div>
                </form>

            </section>
        </div>
    )

}

