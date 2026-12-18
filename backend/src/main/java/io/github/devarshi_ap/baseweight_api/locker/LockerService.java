package io.github.devarshi_ap.baseweight_api.locker;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import io.github.devarshi_ap.baseweight_api.catalog.CatalogService;
import io.github.devarshi_ap.baseweight_api.catalog.Slot;
import io.github.devarshi_ap.baseweight_api.catalog.SystemEntity;
import io.github.devarshi_ap.baseweight_api.gear.GearItem;
import io.github.devarshi_ap.baseweight_api.gear.GearService;
import io.github.devarshi_ap.baseweight_api.locker.LockerResponse.LockerSystem;
import io.github.devarshi_ap.baseweight_api.locker.LockerResponse.LockerSystem.LockerSlot;
import io.github.devarshi_ap.baseweight_api.locker.LockerResponse.LockerSystem.LockerSlot.LockerItem;

@Service 
public class LockerService {
    private final CatalogService catalogService;
    private final GearService gearService;

    LockerService(CatalogService catalogService, GearService gearService) {
        this.catalogService = catalogService;
        this.gearService = gearService;
    }

    @Transactional(readOnly = true)
    public LockerResponse getLocker(UUID userId) {
        // 1. Fetch the three inputs
        // = [get 11 systems] + [get user-visible slots] + [list their gear]
        List<SystemEntity> systems = catalogService.getSystems(); // [Pack (id 1, order 1) ... Extras (id 11, order 11)]
        List<Slot> slots = catalogService.getSlotsVisibleTo(userId); // [Backpack (id 1, system Pack) ... Bear spray (id 43, system Extras) ... <User's custom-made slots>]
        List<GearItem> gearItems = gearService.listGear(userId).stream() // [Osprey 55L (slotId 1, unitWeightG 2209, quantity 1), Tent stakes (slotId 3, unitWeightG 45, quantity 8)]
            .sorted(Comparator.comparing(GearItem::getName, String.CASE_INSENSITIVE_ORDER))
            .toList();

        // 2. Group lookups: slotId -> gear, systemId -> slots
        Map<Long, List<GearItem>> gearItemsGroupingBySlotId = gearItems.stream() // maps slotId -> gearItem in that slot: {slotId 1-> gearItem[Osprey 55L], 3->[Tent stakes]}
                .collect(Collectors.groupingBy(GearItem::getSlotId));

        Map<Long, List<Slot>> slotsGroupingBySystemId = slots.stream() // maps systemId -> slots in that system: {systemId 1-> [ Backpack, Pack liner, Rain cover, Stuff sack ] ... 11-> [Trekking Poles, Multi-tool Repair kit, Bear spray] } 
                .collect(Collectors.groupingBy(slot -> slot.getSystem().getId()));
        
        // 3. Build each system in packing order, looping over Systems (nested building: build LockerSystems[] -> build LockerSlots[] for each sys -> build LockerItems[] for each slot)
        List<LockerSystem> lockerSystems = buildLockerSystems(systems, slotsGroupingBySystemId, gearItemsGroupingBySlotId);

        // 4. Totals for the whole locker & return the LockerResponse dto
        int totalItems = lockerSystems.stream()
                .mapToInt(LockerSystem::itemCount)
                .sum(); // sum of each system's itemCount
        int totalWeightG = lockerSystems.stream()
                .mapToInt(LockerSystem::totalWeightG)
                .sum(); // sum of each system's totalWeightG

        return new LockerResponse(totalItems, totalWeightG, lockerSystems);
    }
    
    private List<LockerSystem> buildLockerSystems(List<SystemEntity> systems, Map<Long, List<Slot>> slotsGroupingBySystemId, Map<Long, List<GearItem>> gearItemsGroupingBySlotId) {
        List<LockerSystem> lockerSystems = new ArrayList<>();
        for (SystemEntity system : systems) {
            List<Slot> systemSlots = slotsGroupingBySystemId.getOrDefault(system.getId(), List.of());
            List<LockerSlot> lockerSlots = buildLockerSlots(systemSlots, gearItemsGroupingBySlotId);

            int sysItemCount = lockerSlots.stream()
                    .mapToInt(slot -> slot.items().size())
                    .sum(); // sum of each system.slot's # gearItems
            int sysTotalWeightG = lockerSlots.stream()
                    .flatMap(slot -> slot.items().stream())
                    .mapToInt(LockerItem::totalWeightG)
                    .sum(); // sum of each system.slot's gearItem' totalWeightG's

            lockerSystems.add(new LockerSystem(system.getId(), system.getName(), system.getPackingOrder(), sysItemCount, sysTotalWeightG, lockerSlots));
        }
        return lockerSystems;
    }

    private List<LockerSlot> buildLockerSlots(List<Slot> systemSlots, Map<Long, List<GearItem>> gearItemsGroupingBySlotId) {
        List<LockerSlot> lockerSlots = new ArrayList<>();
        for (Slot slot : systemSlots) {
            List<GearItem> slotGearItems = gearItemsGroupingBySlotId.getOrDefault(slot.getId(), List.of());
            List<LockerItem> lockerItems = buildLockerItems(slotGearItems);
            lockerSlots.add(new LockerSlot(slot.getId(), slot.getName(), slot.getIsCore(), slot.getUserId() != null, lockerItems));
        }
        return lockerSlots;
    }

    private List<LockerItem> buildLockerItems(List<GearItem> slotGearItems) {
        List<LockerItem> lockerItems = new ArrayList<>();
        for (GearItem gearItem : slotGearItems) {
            lockerItems.add(new LockerItem(gearItem.getId(), gearItem.getName(), gearItem.getUnitWeightG(), gearItem.getQuantity(), gearItem.getTotalWeightG()));
        }
        return lockerItems;
    }
}
