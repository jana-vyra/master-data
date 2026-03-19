package com.example.mdm_assignment.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "departments")
@Data
@NoArgsConstructor
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Name is required")
    @Size(max = 100, message = "Name must be 100 characters or less")
    @Column(nullable = false, length = 100)
    private String name;

    @NotBlank(message = "Code is required")
    @Size(max = 20, message = "Code must be 20 characters or less")
    @Column(unique = true, nullable = false, length = 20)
    private String code;

    @Size(max = 255, message = "Description must be 255 characters or less")
    @Column(length = 255)
    private String description;
}