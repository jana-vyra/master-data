package com.example.mdm_assignment.repository;

import com.example.mdm_assignment.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    // Spring auto-generates: SELECT * FROM users WHERE username = ?
    Optional<User> findByUsername(String username);
}