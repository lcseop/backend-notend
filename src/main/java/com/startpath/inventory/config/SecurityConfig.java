package com.startpath.inventory.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import java.nio.charset.StandardCharsets;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/index.html", "/app.css", "/app.js", "/favicon.svg", "/assets/**", "/actuator/health").permitAll()
                .anyRequest().authenticated())
            .oauth2Login(login -> login.defaultSuccessUrl("/", true))
            .exceptionHandling(exceptions -> exceptions.defaultAuthenticationEntryPointFor(
                (request, response, exception) -> {
                    response.setStatus(401);
                    response.setCharacterEncoding(StandardCharsets.UTF_8.name());
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    response.getWriter().write("{\"message\":\"OAuth 로그인이 필요합니다.\"}");
                },
                request -> request.getRequestURI().startsWith("/api/")))
            .logout(logout -> logout
                .logoutRequestMatcher(request -> "GET".equals(request.getMethod()) && "/logout".equals(request.getRequestURI()))
                .logoutSuccessUrl("/"))
            .csrf(csrf -> csrf.ignoringRequestMatchers("/api/**"));
        return http.build();
    }
}
