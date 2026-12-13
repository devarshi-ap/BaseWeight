package io.github.devarshi_ap.baseweight_api.gear;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

interface GearItemRepository extends JpaRepository<GearItem, UUID> {
    // returns the whole locker
    List<GearItem> findAllByUserId(UUID userId);

    // every single-item lookup goes thru this fx, so user can never load someone else's item
    Optional<GearItem> findByIdAndUserId(UUID id, UUID userId); // returns Optional > List since an ID matches at most 1 item
}