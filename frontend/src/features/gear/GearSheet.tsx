import { useCallback, useEffect, useRef, useState } from "react";
import type { GearResponse } from "./types";
import { useLocker } from "../locker/useLocker";
import { useCreateGear, useDeleteGear, useUpdateGear } from "./useGearHooks";


interface GearSheetProps {
    mode: 'add' | 'edit';
    gear?: GearResponse;          // only in edit mode
    presetSlotId?: number;        // set when opened from a slot row
    onClose: () => void;
}

export default function GearSheet({ mode, gear, presetSlotId, onClose }: GearSheetProps) {
    // React ref to directly access the sheet's div for manipulation
    const sheetRef = useRef<HTMLDivElement>(null);
    
    // Slot options come from the Locker data already fetched
    const locker = useLocker(); 

    // whether the user has tapped Delete once and needs to confirm
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    // Form state (start with gear in edit mode)
    const [slotId, setSlotId] = useState<number | ''>(gear?.slotId ?? presetSlotId ?? '');
    const [name, setName] = useState(gear?.name ?? '');
    const [unitWeightG, setUnitWeightG] = useState<number | ''>(gear?.unitWeightG ?? '');
    const [quantity, setQuantity] = useState<number>(gear?.quantity ?? 1);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Gear Mutations
    const createGear = useCreateGear();
    const updateGear = useUpdateGear();
    const deleteGear = useDeleteGear();
    const saving = createGear.isPending || updateGear.isPending || deleteGear.isPending;

    // Form input data validation helper
    function validate(): Record<string, string> {
        const e: Record<string, string> = {};
        if (!name.trim() || name.length > 50) e.name = 'Name is required (max 50 characters)';
        if (slotId === '') e.slotId = 'Please select a slot';
        if (unitWeightG === '' || !Number.isInteger(unitWeightG) || unitWeightG < 1 || unitWeightG > 99_999) e.unitWeightG = 'Weight must be whole number in grams between 1g and 99,999g (just under 100 kg)';
        if (quantity < 1 || quantity > 99) e.quantity = 'Quantity must be between 1 and 99';
        return e;
    }
    
    // form submit event handler
    function handleSubmit(event: React.SubmitEvent) {
        event.preventDefault();
        const foundErrors = validate();
        setErrors(foundErrors);
        if (Object.keys(foundErrors).length > 0) return; // if any error found during data validation, abort

        const input = { slotId: slotId as number, name: name.trim(), unitWeightG: unitWeightG as number, quantity };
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


    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setName(e.target.value);
    };

    const handleSlotIdChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        setSlotId(val === '' ? '' : Number(val));
    };

    const handleUnitWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setUnitWeightG(val === '' ? '' : Number(val));
    }

    const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuantity(Number(e.target.value));
    }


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

    return (
        // BACKDROP (clicking it closes the sheet)
        <div onClick={handleClose} className="backdrop">
            {/* SHEET */}
            <div ref={sheetRef} role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabIndex={-1} onClick={(e) => e.stopPropagation()} className="sheet">
                <header>
                    <h2 id="sheet-title">{title}</h2>
                    <button type="button" onClick={handleClose} aria-label="Close">X</button>
                </header>

                <div className="scrollable-body">
                    {/* FORM FIELDS */}
                    <form id="gear-form" onSubmit={handleSubmit}>
                        {/* Name */}
                        <div>
                            <label htmlFor="gear-name">Name</label>
                            <input id="gear-name" name="name" type="text" value={name} onChange={handleNameChange}/>
                            {errors.name && <p className="error">{errors.name}</p>}
                        </div>

                        {/* Slot <select> grouped by system */}
                        <div>
                            <label htmlFor="gear-slot">Slot</label>
                            <select id="gear-slot" name="slotId" value={slotId} onChange={handleSlotIdChange}>
                                <option value="">Select a slot...</option>
                                {locker.data?.systems.map((system) => (
                                    <optgroup key={system.id} label={system.name}>
                                    {system.slots.map((slot) => (
                                        <option key={slot.id} value={slot.id}>
                                        {slot.name}
                                        </option>
                                    ))}
                                    </optgroup>
                                ))}
                            </select>
                            {errors.slotId && <p className="error">{errors.slotId}</p>}
                        </div>

                        {/* Unit weight in grams */}
                        <div>
                            <label htmlFor="gear-weight">Unit Weight (g)</label>
                            <input id="gear-weight" name="unitWeightG" type="number" min="1" step="1" max="99999" value={unitWeightG} onChange={handleUnitWeightChange}/>
                            {errors.unitWeightG && <p className="error">{errors.unitWeightG}</p>}
                        </div>

                        {/* Quantity (1-999)*/}
                        <div>
                            <label htmlFor="gear-quantity">Quantity</label>
                            <input id="gear-quantity" name="quantity" type="number" min="1" step="1" max="99" value={quantity} onChange={handleQuantityChange}/>
                            {errors.quantity && <p className="error">{errors.quantity}</p>}
                        </div>
                    </form>
                </div>

                <footer className="sticky-footer">
                    {/* SAVE: submits the form above by its id (disabled while saving) */}
                    <button type="submit" form="gear-form" disabled={saving}>
                        {saving ? 'Saving...' : 'Save'}
                    </button>

                    {/* CANCEL (closes the sheet, disabled while saving) */}
                    <button type="button" onClick={handleClose} disabled={saving}>Cancel</button>
                    
                    {/* DELETE (edit mode only) */}
                    {mode === 'edit' && (
                        confirmingDelete ? (
                            // 2nd tap: call the mutation, closing the sheet on success
                            <button type="button" onClick={() => deleteGear.mutate( gear!.id , { onSuccess: onClose })} disabled={saving}>
                                Confirm delete
                            </button>
                        ) : (
                            // 1st tap: only switch to the confirm state
                            <button type="button" onClick={() => setConfirmingDelete(true)} disabled={saving}>Delete</button>
                        )
                    )}

                    {/* Mutation error */}
                    {(createGear.error || updateGear.error || deleteGear.error) && (
                        <p className="error">
                            {createGear.error?.message ?? updateGear.error?.message ?? deleteGear.error?.message}
                        </p>
                    )}
                </footer>
            </div>
        </div>
    )

}

