package com.example.mdm_assignment.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Runs ONCE per HTTP request (before Spring Security checks anything).
 * Looks for a JWT in the Authorization header, validates it,
 * and if valid, tells Spring Security "this user is authenticated".
 */
@Component
public class JwtFilter extends OncePerRequestFilter {

    @Autowired private JwtUtil jwtUtil;
    @Autowired private UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain)
            throws ServletException, IOException {

        // 1. Read the Authorization header
        //    Expecting format: "Bearer eyJhbGciOiJIUzI1NiJ9..."
        String authHeader = request.getHeader("Authorization");

        // 2. If the header is missing or doesn't start with "Bearer ", skip
        //    Spring Security will later reject the request if the route is protected
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }

        // 3. Slice off the "Bearer " prefix (7 characters) to get just the token
        String token = authHeader.substring(7);

        // 4. Try to extract the username from the token
        String username = null;
        try {
            username = jwtUtil.extractUsername(token);
        } catch (Exception e) {
            // Malformed token — just continue without setting authentication
            chain.doFilter(request, response);
            return;
        }

        // 5. If we got a username AND this request isn't already authenticated
        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {

            // 6. Load the full user details from the database
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            // 7. Validate the token against those user details
            if (jwtUtil.isTokenValid(token)) {

                // 8. Build a Spring Security authentication object
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,                          // credentials (not needed after auth)
                                userDetails.getAuthorities()   // roles e.g. ROLE_ADMIN
                        );

                // 9. Attach request details (IP address, session ID, etc.)
                authToken.setDetails(
                        new WebAuthenticationDetailsSource().buildDetails(request)
                );

                // 10. Register this authentication in the current request's security context
                //     From this point, Spring Security considers the user logged in
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }

        // 11. Pass the request along to the next filter / controller
        chain.doFilter(request, response);
    }
}