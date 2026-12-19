package com.studentservices.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RequiredComment(@NotBlank @Size(min = 10, max = 2000) String comment) {

    public RequiredComment {
        comment = comment == null ? null : comment.strip();
    }
}