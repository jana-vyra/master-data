package com.example.mdm_assignment.dto;

import lombok.Data;

/**
 * DTO (Data Transfer Object) — represents the JSON body of a login request.
 * React sends: { "username": "admin", "password": "admin123" }
 * Spring maps that JSON to this class automatically via @RequestBody.
 */
@Data
public class LoginRequest {
    private String username;
    private String password;
}