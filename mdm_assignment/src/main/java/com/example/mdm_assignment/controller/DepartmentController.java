package com.example.mdm_assignment.controller;

import com.example.mdm_assignment.entity.Department;
import com.example.mdm_assignment.repository.DepartmentRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    @Autowired
    private DepartmentRepository departmentRepository;

    // ─────────────────────────────────────────────
    // GET /api/departments
    // Returns all departments as a JSON array
    // ─────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<List<Department>> getAll() {
        return ResponseEntity.ok(departmentRepository.findAll()); // 200 OK
    }

    // ─────────────────────────────────────────────
    // GET /api/departments/{id}
    // Returns one department, or 404 if not found
    // ─────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<?> getOne(@PathVariable Long id) {
        return departmentRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build()); // 404 Not Found
    }

    // ─────────────────────────────────────────────
    // POST /api/departments
    // Creates a new department
    // Body: { "name": "Engineering", "code": "ENG-01", "description": "..." }
    // ─────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody Department department) {
        // Check for duplicate code before saving
        if (departmentRepository.findByCode(department.getCode()).isPresent()) {
            return ResponseEntity
                    .status(409) // 409 Conflict
                    .body(Map.of("error", "A department with code '" + department.getCode() + "' already exists"));
        }
        Department saved = departmentRepository.save(department);
        return ResponseEntity.status(201).body(saved); // 201 Created
    }

    // ─────────────────────────────────────────────
    // PUT /api/departments/{id}
    // Updates an existing department
    // ─────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id,
                                    @Valid @RequestBody Department incoming) {
        return departmentRepository.findById(id)
                .map(existing -> {
                    // Check if the new code conflicts with another department
                    departmentRepository.findByCode(incoming.getCode())
                            .filter(found -> !found.getId().equals(id)) // allow same dept to keep its code
                            .ifPresent(found -> {
                                throw new RuntimeException("Code already taken by another department");
                            });

                    existing.setName(incoming.getName());
                    existing.setCode(incoming.getCode());
                    existing.setDescription(incoming.getDescription());
                    return ResponseEntity.ok(departmentRepository.save(existing)); // 200 OK
                })
                .orElse(ResponseEntity.notFound().build()); // 404 Not Found
    }

    // ─────────────────────────────────────────────
    // DELETE /api/departments/{id}
    // Deletes a department
    // ─────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        if (!departmentRepository.existsById(id)) {
            return ResponseEntity.notFound().build(); // 404 if it doesn't exist
        }
        departmentRepository.deleteById(id);
        return ResponseEntity.noContent().build(); // 204 No Content
    }
}