package com.example.mdm_assignment.controller;

import com.example.mdm_assignment.dto.LoginRequest;
import com.example.mdm_assignment.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    /**
     * Constructor injection via AuthenticationConfiguration — NOT @Autowired AuthenticationManager.
     *
     * Why? @Autowired AuthenticationManager creates a circular dependency:
     *   SecurityConfig defines the AuthenticationManager @Bean
     *   → it needs UserDetailsService to build
     *   → SecurityConfig also needs JwtFilter
     *   → JwtFilter needs UserDetailsService
     *   → Spring gets tangled resolving who to build first and fails.
     *
     * AuthenticationConfiguration is a lower-level Spring object that sits
     * OUTSIDE the security filter chain. Pulling the manager from it in a
     * constructor breaks the circle because it resolves lazily after all
     * beans are registered.
     */
    @Autowired
    public AuthController(AuthenticationConfiguration authConfig, JwtUtil jwtUtil)
            throws Exception {
        this.authenticationManager = authConfig.getAuthenticationManager();
        this.jwtUtil = jwtUtil;
    }

    /**
     * POST /api/auth/login
     * Body: { "username": "admin", "password": "admin123" }
     * Returns: { "token": "eyJhbGci..." }
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()
                    )
            );

            String token = jwtUtil.generateToken(authentication.getName());
            return ResponseEntity.ok(Map.of("token", token));

        } catch (BadCredentialsException e) {
            return ResponseEntity
                    .status(401)
                    .body(Map.of("error", "Invalid username or password"));
        }
    }
}