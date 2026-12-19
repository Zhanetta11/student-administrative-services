package com.studentservices.service;

import com.studentservices.common.ConflictException;
import com.studentservices.common.ResourceNotFoundException;
import com.studentservices.department.Department;
import com.studentservices.department.DepartmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class AdministrativeServiceService {

    private final AdministrativeServiceRepository administrativeServiceRepository;
    private final DepartmentRepository departmentRepository;

    public AdministrativeServiceService(
            AdministrativeServiceRepository administrativeServiceRepository,
            DepartmentRepository departmentRepository
    ) {
        this.administrativeServiceRepository = administrativeServiceRepository;
        this.departmentRepository = departmentRepository;
    }

    public List<AdministrativeServiceResponse> getActiveServices() {
        return administrativeServiceRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(AdministrativeServiceResponse::from)
                .toList();
    }

    public AdministrativeServiceResponse getActiveService(Long id) {
        return administrativeServiceRepository.findByIdAndActiveTrue(id)
                .map(AdministrativeServiceResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Administrative service not found"));
    }

    public List<AdministrativeServiceDetailsResponse> getAllServices() {
        return administrativeServiceRepository.findAllByOrderByNameAsc().stream()
                .map(AdministrativeServiceDetailsResponse::from)
                .toList();
    }

    public AdministrativeServiceDetailsResponse getService(Long id) {
        return AdministrativeServiceDetailsResponse.from(findService(id));
    }

    @Transactional
    public AdministrativeServiceDetailsResponse create(AdministrativeServiceForm form) {
        AdministrativeService service = new AdministrativeService();
        service.setDepartment(lockDepartment(form.departmentId()));
        return save(service, form);
    }

    @Transactional
    public AdministrativeServiceDetailsResponse update(Long id, AdministrativeServiceForm form) {
        AdministrativeService service = findService(id);
        if (!service.getDepartment().getId().equals(form.departmentId())) {
            throw new ConflictException("A service cannot be moved to another department");
        }

        lockDepartment(form.departmentId());
        return save(service, form);
    }

    @Transactional
    public AdministrativeServiceDetailsResponse setActive(Long id, boolean active) {
        AdministrativeService service = findService(id);
        service.setActive(active);
        return AdministrativeServiceDetailsResponse.from(service);
    }

    private AdministrativeServiceDetailsResponse save(AdministrativeService service, AdministrativeServiceForm form) {
        String name = form.name().strip();
        boolean duplicate = administrativeServiceRepository
                .findByDepartment_IdAndNameIgnoreCase(form.departmentId(), name).stream()
                .anyMatch(existing -> !existing.getId().equals(service.getId()));
        if (duplicate) {
            throw new ConflictException("The department already has a service with this name");
        }

        service.setName(name);
        service.setDescription(
                form.description() == null || form.description().isBlank() ? null : form.description().strip());
        return AdministrativeServiceDetailsResponse.from(administrativeServiceRepository.save(service));
    }

    private AdministrativeService findService(Long id) {
        return administrativeServiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Administrative service not found"));
    }

    // Serializes changes within a department, so concurrent requests cannot create duplicate service names.
    private Department lockDepartment(Long id) {
        return departmentRepository.findWithLockById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
    }
}
