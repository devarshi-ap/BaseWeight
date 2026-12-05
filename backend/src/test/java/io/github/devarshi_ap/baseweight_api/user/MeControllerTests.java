package io.github.devarshi_ap.baseweight_api.user;
import io.github.devarshi_ap.baseweight_api.TestcontainersConfiguration;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class MeControllerTests {
    @Autowired
    private MockMvc mockMvc;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private UserService userService;

    @BeforeEach
    void setUp() {
        // empty table needed before for every test
        userRepository.deleteAll();
    }

    @Test
    void returnsCurrentUser() throws Exception {
        
        userService.signInOrRegister("test-stub-1", "steve.jobs@example.com", "Steve Jobs");

        mockMvc.perform(get("/api/me")
                .with(oidcLogin()
                    .idToken(token -> token.subject("test-stub-1"))
                ))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("steve.jobs@example.com"))
            .andExpect(jsonPath("$.name").value("Steve Jobs"))
            .andExpect(jsonPath("$.unitPref").value("imperial"));
    }

    @Test
    void rejectsAnonymousUser() throws Exception {
        mockMvc.perform(get("/api/me"))
            .andExpect(status().isUnauthorized());
    }
}
