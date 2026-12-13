package io.github.devarshi_ap.baseweight_api.catalog;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface SlotRepository extends JpaRepository<Slot, Long>{
    // returns active slots that are seeded or belong to this user
    @Query("""
        SELECT s FROM Slot s JOIN FETCH s.system sys
        WHERE s.isActive = true
        AND (s.userId IS NULL OR s.userId = :userId)
        ORDER BY sys.packingOrder, s.isCore DESC, s.name
        """)
    List<Slot> findVisibleToUser(@Param("userId") UUID userId);

    // returns whether the slot is usable by the user
    @Query("""
        SELECT CASE WHEN COUNT(s) > 0 THEN true ELSE false END
        FROM Slot s
        WHERE s.id = :id AND s.isActive = true AND (s.userId IS NULL OR s.userId = :userId)
        """)
    boolean isVisibleToUser(@Param("id") Long id, @Param("userId") UUID userId);
}
