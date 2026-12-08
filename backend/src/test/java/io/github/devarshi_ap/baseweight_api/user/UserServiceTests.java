package io.github.devarshi_ap.baseweight_api.user;
import io.github.devarshi_ap.baseweight_api.TestcontainersConfiguration;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;


@SpringBootTest
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class UserServiceTests {
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private UserService userService;
    
    @BeforeEach
    void setUp() {
        // empty table needed before for every test
        userRepository.deleteAll();
    }
    
    // create user with signInOrRegister() once → then validate table (count()==1? same email? same name? unit defaulted to IMPERIAL?)
    @Test
    void createsUserOnFirstSignIn() {
        User user = userService.signInOrRegister("test-sub-1", "devarshi.ap@gmail.com", "Dev Patel");
        
        assertThat(userRepository.count()).isEqualTo(1L); // 1L = 1 as long (to match count())
        assertThat(user.getId()).isNotNull();
        assertThat(user.getEmail()).isEqualTo("devarshi.ap@gmail.com");
        assertThat(user.getUnitPref()).isEqualTo(UnitPreference.IMPERIAL);
    }

    // updatesExistingUserOnLaterSignIn(): call it twice with the same sub and different emails → then validate table (count() still 1? updated email?)
    @Test
    void updatesExistingUserOnLaterSignIn() {
        String testGoogleSub = "test-sub-1";
        String oldEmail = "devarshi.ap@gmail.com";
        String newEmail = "dpate778@uwo.ca";

        User user1 = userService.signInOrRegister(testGoogleSub, oldEmail, "Dev Patel");
        User user2 = userService.signInOrRegister(testGoogleSub, newEmail, "Dev Patel");

        assertThat(userRepository.count()).isEqualTo(1L);
        assertThat(user1.getId()).isEqualTo(user2.getId());

        User stored = userRepository.findByGoogleSub(testGoogleSub).orElseThrow();
        assertThat(stored.getEmail()).isEqualTo(newEmail);
    }
}
