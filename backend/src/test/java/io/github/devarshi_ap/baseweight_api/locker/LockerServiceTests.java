package io.github.devarshi_ap.baseweight_api.locker;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;

import io.github.devarshi_ap.baseweight_api.TestcontainersConfiguration;
import io.github.devarshi_ap.baseweight_api.catalog.CatalogService;
import io.github.devarshi_ap.baseweight_api.catalog.Slot;
import io.github.devarshi_ap.baseweight_api.gear.GearRequest;
import io.github.devarshi_ap.baseweight_api.gear.GearService;
import io.github.devarshi_ap.baseweight_api.locker.LockerResponse.LockerSystem;
import io.github.devarshi_ap.baseweight_api.locker.LockerResponse.LockerSystem.LockerSlot;
import io.github.devarshi_ap.baseweight_api.user.User;
import io.github.devarshi_ap.baseweight_api.user.UserService;

@SpringBootTest 
@Import (TestcontainersConfiguration.class)
@ActiveProfiles ("test")
public class LockerServiceTests {

    // Autowired dependencies
    @Autowired private JdbcClient jdbcClient;
    @Autowired private UserService userService;
    @Autowired private LockerService lockerService;
    @Autowired private GearService gearService;
    @Autowired private CatalogService catalogService;

    // BeforeEach - Clean up with DELETE FROM users (which also deletes gear through the cascade).
    @BeforeEach
    void clearUsers() {
        jdbcClient.sql("DELETE FROM users;").update();
    }

    // Helper fx's
    private User createUser(String sub) {
        return userService.signInOrRegister(sub, "example1@gmail.com", "Steve Jobs");
    }

    private Long getSlotIdByName(UUID userId, String slotName) {
        return catalogService.getSlotsVisibleTo(userId).stream()
            .filter(s -> s.getName().equals(slotName))
            .findFirst()
            .map(Slot::getId)
            .orElseThrow();
    }

    // Creates a custom slot owned by the given user (the slot repository is package-private to catalog, so insert with SQL)
    private Long customSlotFor(UUID ownerId) {
        return jdbcClient.sql("""
                INSERT INTO slots (system_id, user_id, name)
                VALUES ((SELECT id FROM systems ORDER BY packing_order LIMIT 1), :ownerId, 'Custom slot')
                RETURNING id
                """)
                .param("ownerId", ownerId)
                .query(Long.class)
                .single();
    }

    private LockerSlot getSlotFromLockerResponse(LockerResponse locker, String sysName, String slotName) {
        LockerSystem lockerSys = locker.systems().stream()
                .filter(s -> s.name().equals(sysName))
                .findFirst()
                .orElseThrow();
        
        return lockerSys.slots().stream()
                .filter(s -> s.name().equals(slotName))
                .findFirst()
                .orElseThrow();
    }


    // A new user sees 11 systems and 43 slots, all empty, with totals of 0.
    @Test 
    void newUserSeesElevenEmptySystems() {
        UUID userId = createUser("sub-a").getId();

        LockerResponse locker = lockerService.getLocker(userId);
        List<LockerSystem> lockerSystems = locker.systems();

        assertThat(lockerSystems.size()).isEqualTo(11); // 11 systems
        assertThat(lockerSystems.stream().mapToInt(lockerSys -> lockerSys.slots().size()).sum()).isEqualTo(43); // 43 slots across systems
        assertThat(locker.totalItems()).isEqualTo(0);
        assertThat(locker.totalWeightG()).isEqualTo(0);
    }

    // Gear with quantity 2 gives totalWeightG = unitWeightG × 2, and totalItems counts entries, not quantities.
    @Test
    void quantityCountsTowardWeightButNotItemCount() {
        UUID userId = createUser("sub-a").getId();
        
        gearService.createGear(userId, new GearRequest(getSlotIdByName(userId, "Backpack"), "Osprey Aether 55L", 2000, 2));
        
        LockerResponse locker = lockerService.getLocker(userId);

        assertThat(locker.totalItems()).isEqualTo(1);
        assertThat(locker.totalWeightG()).isEqualTo(4000);
    }

    // Items land under the right slot and system.
    @Test
    void gearAppearsUnderItsSlotAndSystem() {
        UUID userId = createUser("sub-a").getId();
        
        gearService.createGear(userId, new GearRequest(getSlotIdByName(userId, "Backpack"), "Osprey Aether 55L", 2000, 1));
        
        LockerResponse locker = lockerService.getLocker(userId);

        // Find the system in the response -> then the slot inside that system
        LockerSystem packSystem = locker.systems().stream()
                .filter(s -> s.name().equals("Pack"))
                .findFirst()
                .orElseThrow();
        LockerSlot backpackSlot = getSlotFromLockerResponse(locker, "Pack", "Backpack");
        
        assertThat(packSystem.itemCount()).isEqualTo(1);
        assertThat(backpackSlot.items()).hasSize(1);
    }

    // Items inside a slot come back sorted by name.
    @Test
    void itemsInASlotAreSortedByName() {
        // create two items in the same slot with names out of order
        UUID userId = createUser("sub-a").getId();
        
        gearService.createGear(userId, new GearRequest(getSlotIdByName(userId, "Backpack"), "Osprey Aether 55L", 2000, 1));
        gearService.createGear(userId, new GearRequest(getSlotIdByName(userId, "Backpack"), "Arc'terxy Mantis 26L", 1500, 1));

        LockerResponse locker = lockerService.getLocker(userId);

       // Find the system in the response -> then the slot inside that system
        LockerSlot backpackSlot = getSlotFromLockerResponse(locker, "Pack", "Backpack");

        assertThat(backpackSlot.items().size()).isEqualTo(2);
        assertThat(backpackSlot.items().getFirst().name()).isEqualTo("Arc'terxy Mantis 26L");
        assertThat(backpackSlot.items().getLast().name()).isEqualTo("Osprey Aether 55L");
    }

    // Another user's gear doesn't appear.
    @Test
    void otherUsersGearIsNotShown() {
        // user A adds gear; user B's locker totals are 0 and the slot has no items
        UUID aId = createUser("sub-a").getId();
        gearService.createGear(aId, new GearRequest(getSlotIdByName(aId, "Backpack"), "Osprey Aether 55L", 2000, 1));
        
        UUID bId = createUser("sub-b").getId();
        LockerResponse bLocker = lockerService.getLocker(bId);

        // Find the system in the response -> then the slot inside that system
        LockerSlot bBackpackSlot = getSlotFromLockerResponse(bLocker, "Pack", "Backpack");

        assertThat(bLocker.totalItems()).isEqualTo(0);
        assertThat(bLocker.totalWeightG()).isEqualTo(0);
        assertThat(bBackpackSlot.items().size()).isEqualTo(0);
    }

    // A custom slot shows custom = true for its owner and doesn't show up for anyone else.
    @Test
    void customSlotIsMarkedCustomOnlyForOwner() {
        UUID aId = createUser("sub-a").getId();
        UUID bId = createUser("sub-b").getId();
        
        Long aSlot = customSlotFor(aId);
        LockerResponse aLocker = lockerService.getLocker(aId);
        LockerResponse bLocker = lockerService.getLocker(bId);

        // Find the custom slot in A's response
        LockerSlot aCustom = aLocker.systems().stream()
            .flatMap(s -> s.slots().stream())
            .filter(s -> s.id().equals(aSlot))
            .findFirst()
            .orElseThrow();
        
        // B doesn't see A's custom slot
        boolean bSeesIt = bLocker.systems().stream()
            .flatMap(s -> s.slots().stream())
            .anyMatch(s -> s.id().equals(aSlot));
        
        assertThat(aCustom.custom()).isTrue();
        assertThat(bSeesIt).isFalse();
    }
}
