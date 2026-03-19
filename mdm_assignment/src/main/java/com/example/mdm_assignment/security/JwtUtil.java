package com.example.mdm_assignment.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    // Must be at least 256 bits (32 chars) for HS256
    private final String SECRET_STRING = "mdm_assignment_super_secret_key_32chars!!";
    private final long EXPIRY_MS = 86_400_000L; // 24 hours

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(SECRET_STRING.getBytes());
    }

    /**
     * Generate a JWT token for a given username.
     * Called after successful login.
     */
    public String generateToken(String username) {
        return Jwts.builder()
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRY_MS))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    /**
     * Extract the username (subject) from a JWT token.
     */
    public String extractUsername(String token) {
        return parseClaims(token).getSubject();
    }

    /**
     * Returns true if the token is signed correctly and not expired.
     */
    public boolean isTokenValid(String token) {
        try {
            parseClaims(token); // throws if invalid or expired
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}