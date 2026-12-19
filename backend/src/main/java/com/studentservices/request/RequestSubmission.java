package com.studentservices.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequestSubmission(
        @NotNull Long serviceId,
        @NotBlank @Size(max = 255) String subject,
        @NotBlank @Size(max = 5000) String description
) {
}