package com.studentservices.department;

import com.studentservices.common.ConflictException;
import com.studentservices.common.ResourceNotFoundException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    @Transactional(readOnly = true)
    public List<DepartmentDetailsResponse> getDepartments() {
        return departmentRepository.findAllByOrderByNameAsc().stream()
                .map(DepartmentDetailsResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public DepartmentDetailsResponse getDepartment(Long id) {
        return DepartmentDetailsResponse.from(findDepartment(id));
    }

    public DepartmentDetailsResponse create(DepartmentForm form) {
        return save(new Department(), form);
    }

    public DepartmentDetailsResponse update(Long id, DepartmentForm form) {
        return save(findDepartment(id), form);
    }

    private DepartmentDetailsResponse save(Department department, DepartmentForm form) {
        String name = form.name().strip();
        departmentRepository.findFirstByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(department.getId()))
                .ifPresent(existing -> {
                    throw duplicateName();
                });

        department.setName(name);
        department.setDescription(
                form.description() == null || form.description().isBlank() ? null : form.description().strip());
        try {
            return DepartmentDetailsResponse.from(departmentRepository.saveAndFlush(department));
        } catch (DataIntegrityViolationException exception) {
            throw duplicateName();
        }
    }

    private Department findDepartment(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
    }

    private ConflictException duplicateName() {
        return new ConflictException("A department with this name already exists");
    }
}