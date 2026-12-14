package io.github.devarshi_ap.baseweight_api.gear;

import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.github.devarshi_ap.baseweight_api.TestcontainersConfiguration;
import io.github.devarshi_ap.baseweight_api.catalog.CatalogService;
import io.github.devarshi_ap.baseweight_api.user.User;
import io.github.devarshi_ap.baseweight_api.user.UserService;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class GearServiceTests {
    
    // Autowired dependencies
    @Autowired private JdbcClient jdbcClient;
    @Autowired private UserService userService;
    @Autowired private CatalogService catalogService;
    @Autowired private GearService gearService;
    @Autowired private GearItemRepository gearItemRepository;

    // BeforeEach - Clean up with DELETE FROM users (which also deletes gear through the cascade).
    @BeforeEach
    void clearUsers() {
        jdbcClient.sql("DELETE FROM users;").update();
    }

    // Helper fx's
    private User createUser(String sub) {
        return userService.signInOrRegister(sub, "example1@gmail.com", "Steve Jobs");
    }

    // Any seeded slot this user can use
    private Long seededSlotId(UUID userId) {
        return catalogService.getSlotsVisibleTo(userId).get(0).getId();
    }

    // create a random gear request instance for an Osprey Pack
    private GearRequest request(Long slotId, String name) {
        return new GearRequest(slotId, name, 2_209, 1);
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


    // Tests

    // Creating gear in a seeded slot → it's saved, and listGear returns it.
    @Test
    void createsGearInSeededSlot() {
        User user = createUser("sub-a");
        UUID userId = user.getId();
        GearItem created = gearService.createGear(userId, request(seededSlotId(userId), "Osprey Aether 55L"));

        assertThat(created.getId()).isNotNull();
        assertThat(gearService.listGear(userId)).hasSize(1);
    }


    // Creating gear in another user's custom slot → throws InvalidSlotException.
    @Test
    void rejectsGearInOtherUsersCustomSlot() {
        User a = createUser("sub-a");
        User b = createUser("sub-b");
        Long bSlot = customSlotFor(b.getId());

        assertThatThrownBy(() -> gearService.createGear(
                a.getId(), request(bSlot, "Osprey Aether 55L")))
                .isInstanceOf(InvalidSlotException.class);
    }


    // User A updates user B's item → throws GearNotFoundException, and B's item is unchanged.
    @Test 
    void cannotUpdateOtherUsersGear() {
        User a = createUser("sub-a");
        User b = createUser("sub-b");
        GearItem bItem = gearService.createGear(b.getId(), request(seededSlotId(b.getId()), "B's tent"));

        assertThatThrownBy(() -> gearService.updateGear(
                a.getId(), bItem.getId(), request(seededSlotId(a.getId()), "Hacked")))
                .isInstanceOf(GearNotFoundException.class);

        GearItem stored = gearItemRepository.findById(bItem.getId()).orElseThrow();
        assertThat(stored.getName()).isEqualTo("B's tent");
    }


    // User A deletes user B's item → throws, and B's item still exists.
    @Test 
    void cannotDeleteOtherUsersGear() {
        User a = createUser("sub-a");
        User b = createUser("sub-b");
        GearItem bItem = gearService.createGear(b.getId(), request(seededSlotId(b.getId()), "B's tent"));

        assertThatThrownBy(() -> gearService.deleteGear(a.getId(), bItem.getId()))
                .isInstanceOf(GearNotFoundException.class);

        assertThat(gearItemRepository.existsById(bItem.getId())).isTrue();
    }
    

    // listGear only returns your own gear, even when other users have gear.
    @Test 
    void listsOnlyOwnGear() {
        User a = createUser("sub-a");
        User b = createUser("sub-b");
        gearService.createGear(a.getId(), request(seededSlotId(a.getId()), "A's tent"));
        gearService.createGear(b.getId(), request(seededSlotId(b.getId()), "B's tent"));

        assertThat(gearService.listGear(a.getId()))
                .extracting(GearItem::getName)
                .containsExactly("A's tent");
    }
}
