/*
- In Spring Boot, a SecurityConfig class is a central Java config file used to define which routes are public, how users log in (Google), and how unauthenticated API calls are answered
- With Spring Security, you have to register a SecurityFilterChain bean (defines the HTTP security rules for incoming requests; BUILDER PATTERN via HttpSecurity builder)

*/
package io.github.devarshi_ap.baseweight_api.auth;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;

import io.github.devarshi_ap.baseweight_api.user.GoogleOidcUserService;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final GoogleOidcUserService googleOidcUserService;

    public SecurityConfig(GoogleOidcUserService googleOidcUserService) {
        this.googleOidcUserService = googleOidcUserService;
    }
    
    // HttpSecurity object = builder class in Spring Security used to configure web-based security for HTTP requests and build a SecurityFilterChain
    // SeucrityFilterChain class = Spring Security interface that defines an list of security filters applied to matching incoming HTTP requests
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                // 1. Public routes (placed first)
                .requestMatchers("/api/health", "/actuator/health", "/actuator/health/**", "/error").permitAll()
                
                // 2. Protected routes (catch-all placed last)
                .anyRequest().authenticated()
            )
            // Google login: always land on the frontend home page afterwards
            .oauth2Login(oauth -> oauth
                .defaultSuccessUrl("/", true)
                .userInfoEndpoint(userInfo -> userInfo
                    .oidcUserService(googleOidcUserService)
                )
            )
            // Stop Spring Security from redirecting API calls to login page and instead return a plain 401 Unauthorized status
            .exceptionHandling(ex -> ex
                .defaultAuthenticationEntryPointFor(
                    new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                    PathPatternRequestMatcher.withDefaults().matcher("/api/**")
                )
            )
            // Logout under /api so the existing proxy rule covers it, with 204 (No Content, request succeeded & server intentionally returned no message body) instead of a redirect
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT))
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID") // TODO: once sessions move to Postgres with Spring Session, the cookie name changes from JSESSIONID to SESSION
            )
            // CSRF protection, set up for a single-page app
            .csrf(csrf -> csrf.spa());

        return http.build();
    }
}
