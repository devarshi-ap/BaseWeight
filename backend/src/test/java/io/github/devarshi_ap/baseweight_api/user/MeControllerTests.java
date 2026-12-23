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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import org.springframework.http.MediaType;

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

    private static final String SUB = "sub-a";

    @BeforeEach
    void setUp() {
        // empty table needed before for every test
        userRepository.deleteAll();
        userService.signInOrRegister(SUB, "example1@example.com", "Steve Jobs");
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


    @Test
    void anonymousPatchGets401() throws Exception {
        mockMvc.perform(patch("/api/me")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"unitPref\":\"metric\"}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void patchChangesUnitPreferenceAndPersists() throws Exception {
        mockMvc.perform(patch("/api/me")
                .with(oidcLogin().idToken(token -> token.subject(SUB)))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"unitPref\":\"metric\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.unitPref").value("metric"));

        mockMvc.perform(get("/api/me")
                .with(oidcLogin().idToken(token -> token.subject(SUB))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.unitPref").value("metric"));
    }

    @Test
    void patchRejectsUnknownUnitPreference() throws Exception {
        mockMvc.perform(patch("/api/me")
                .with(oidcLogin().idToken(token -> token.subject(SUB)))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"unitPref\":\"feet\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void patchRejectsMissingUnitPreference() throws Exception {
        mockMvc.perform(patch("/api/me")
                .with(oidcLogin().idToken(token -> token.subject(SUB)))
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isBadRequest());
    }
}
