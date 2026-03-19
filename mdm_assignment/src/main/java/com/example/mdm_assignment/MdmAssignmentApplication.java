package com.example.mdm_assignment;

import com.example.mdm_assignment.entity.User;
import com.example.mdm_assignment.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class MdmAssignmentApplication {

    public static void main(String[] args) {
        SpringApplication.run(MdmAssignmentApplication.class, args);
    }

    /**
     * Runs once on every startup.
     * If no admin user exists yet, creates one with a properly BCrypt-hashed password.
     * This is safer than hardcoding a hash in SQL — Spring generates it fresh.
     *
     * REMOVE THIS after confirming login works, or keep it — it's idempotent
     * (checks before inserting, so it never creates duplicates).
     */
    @Bean
    public CommandLineRunner seedAdminUser(UserRepository userRepository,
                                           PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByUsername("admin").isEmpty()) {
                User admin = new User();
                admin.setUsername("admin");
                // Spring BCrypt-hashes "admin123" right here — guaranteed to match
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRole("ROLE_ADMIN");
                userRepository.save(admin);
                System.out.println(">>> Admin user created: admin / admin123");
            } else {
                // Admin exists — re-hash the password to make sure it's correct
                User admin = userRepository.findByUsername("admin").get();
                admin.setPassword(passwordEncoder.encode("admin123"));
                userRepository.save(admin);
                System.out.println(">>> Admin password reset to: admin123");
            }
        };
    }
}