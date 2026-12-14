/*
Inject the Slot/System repository into this @Service class using constructor injection to perform database operations
*/

package io.github.devarshi_ap.baseweight_api.catalog;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Public entry point for the catalog feature: other features read systems and slots through here instead of using the repositories directly.
@Service
public class CatalogService {
    private final SystemRepository systemRepository;
    private final SlotRepository slotRepository;

    // constructor injection
    public CatalogService(SystemRepository systemRepository, SlotRepository slotRepository) {
        this.systemRepository = systemRepository;
        this.slotRepository = slotRepository;
    }

    // All 11 systems, in packing order (Pack first, Extras last)
    @Transactional(readOnly=true)
    public List<SystemEntity> getSystems() {
        return systemRepository.findAllByOrderByPackingOrderAsc();
    }

    // Seeded slots plus this user's own custom slots, active only, ordered by system packing order and then seed order
    @Transactional(readOnly=true)
    public List<Slot> getSlotsVisibleTo(UUID userId) {
        return slotRepository.findVisibleToUser(userId);
    }

    // True if this user may put gear in this slot: it must be active and
    // either seeded or one of their own custom slots
    @Transactional(readOnly=true)
    public boolean canUseSlot(UUID userId, Long slotId) {
        return slotRepository.isVisibleToUser(slotId, userId);
    }
}