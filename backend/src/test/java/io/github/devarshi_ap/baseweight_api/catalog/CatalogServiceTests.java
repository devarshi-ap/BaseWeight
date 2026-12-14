package io.github.devarshi_ap.baseweight_api.catalog;
import io.github.devarshi_ap.baseweight_api.TestcontainersConfiguration;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;

import io.github.devarshi_ap.baseweight_api.user.User;
import io.github.devarshi_ap.baseweight_api.user.UserService;

@SpringBootTest 
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class CatalogServiceTests {
    
    @Autowired private SlotRepository slotRepository;
    @Autowired private CatalogService catalogService;
    @Autowired private UserService userService; // to create test users
    @Autowired private JdbcClient jdbcClient;
    

    @BeforeEach
    void setUp() {
        // empty tables needed before for every test
        jdbcClient.sql("DELETE FROM users").update();
    }

    // User creation helper
    private User createUser(String sub) {
        return userService.signInOrRegister(sub, "example1@gmail.com", "Steve Jobs");
    }

    @Test
    void returnsSystemsInPackingOrder() {
        List<SystemEntity> systems = catalogService.getSystems();

        assertThat(systems).hasSize(11); // 11 systems
        assertThat(systems.get(0).getName()).isEqualTo("Pack"); // system packing-order 1 (index 0)= Pack
        assertThat(systems.getLast().getName()).isEqualTo("Extras"); // system packing-order 11 (index 10)= Extras
    }

    @Test
    void returnsSeededSlotsForNewUser() {
        User user = createUser("sub-a");

        List<Slot> slots = catalogService.getSlotsVisibleTo(user.getId());

        assertThat(slots).hasSize(43); // user should have 43 slots initially (across 11 systems)
        assertThat(slots.get(0).getName()).isEqualTo("Backpack"); // first seeded slot is Pack/Backpack
        assertThat(slots).allMatch(slot -> slot.getUserId() == null); // slot has no owner
    }

    @Test
    void seededSlotIsUsable() {
        User user = createUser("sub-a");
        Long slotId = catalogService.getSlotsVisibleTo(user.getId()).get(0).getId();

        assertThat(catalogService.canUseSlot(user.getId(), slotId)).isTrue();
    }

    @Test
    void nonexistentSlotIsNotUsable() {
        User user = createUser("sub-a");

        assertThat(catalogService.canUseSlot(user.getId(), 999_999L)).isFalse();
    }

    @Test
    void otherUsersCustomSlotIsHidden() {
        User userA = createUser("sub-a");
        User userB = createUser("sub-b");

        SystemEntity anySystem = catalogService.getSystems().get(0);
        Slot bSlot = slotRepository.save(new Slot(anySystem, userB.getId(), "Custom Slot", true));

        assertThat(catalogService.canUseSlot(userA.getId(), bSlot.getId())).isFalse(); // A can't use B's custom slot
        assertThat(catalogService.canUseSlot(userB.getId(), bSlot.getId())).isTrue(); // B obv can
        assertThat(catalogService.getSlotsVisibleTo(userA.getId())).hasSize(43); // A has no custom slots, so base 43
        assertThat(catalogService.getSlotsVisibleTo(userB.getId())).hasSize(44); // B has 1 custom slot, so total 44
    }
}
