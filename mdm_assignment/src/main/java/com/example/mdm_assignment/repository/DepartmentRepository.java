package com.example.mdm_assignment.repository;

import com.example.mdm_assignment.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {
    // Spring auto-generates: SELECT * FROM departments WHERE code = ?
    // Useful for checking duplicates before saving
    Optional<Department> findByCode(String code);
}