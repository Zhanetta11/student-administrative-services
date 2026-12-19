package com.studentservices.security;

import com.studentservices.user.User;
import org.springframework.security.core.authority.AuthorityUtils;

public class CustomUserDetails extends org.springframework.security.core.userdetails.User {

    private final Long id;

    public CustomUserDetails(User user) {
        super(
                user.getEmail(),
                user.getPasswordHash(),
                user.isActive(),
                true,
                true,
                true,
                AuthorityUtils.createAuthorityList("ROLE_" + user.getRole().name())
        );
        this.id = user.getId();
    }

    public Long getId() {
        return id;
    }
}