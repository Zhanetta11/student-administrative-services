package com.studentservices.request;

import jakarta.validation.constraints.Size;

public record ApprovalComment(@Size(max = 2000) String comment) {
}