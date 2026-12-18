package io.github.devarshi_ap.baseweight_api.locker;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import io.github.devarshi_ap.baseweight_api.TestcontainersConfiguration;
import io.github.devarshi_ap.baseweight_api.user.UserService;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

@SpringBootTest 
@AutoConfigureMockMvc 
@Import (TestcontainersConfiguration.class)
@ActiveProfiles ("test")
class LockerControllerTests {

    // dependencies
    private static final String SUB = "sub-a";

    @Autowired MockMvc mockMvc;
    @Autowired JdbcClient jdbcClient;
    @Autowired private UserService userService;


    @BeforeEach 
    void cleanUp() {
        jdbcClient.sql("DELETE FROM users").update();
        userService.signInOrRegister(SUB, "example1@gmail.com", "Steve Jobs");
    }

    // Anonymous GET /api/locker → 401.
    @Test 
    void anonymousUserGets401() throws Exception {
        mockMvc.perform(get("/api/locker"))
                .andExpect(status().isUnauthorized());
    }

    // Authorized User's GET /api/locker -> LockerResponse with 11 systems (first being "Pack")
    @Test
    void loggedInUserGetsLockerWithElevenSystems() throws Exception {
        mockMvc.perform(get("/api/locker")
                        .with(oidcLogin().idToken(token -> token.subject(SUB))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.systems.length()").value(11))
                .andExpect(jsonPath("$.systems[0].name").value("Pack"));
    }
}