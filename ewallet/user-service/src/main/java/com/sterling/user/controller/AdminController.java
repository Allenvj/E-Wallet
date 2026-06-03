package com.sterling.user.controller;

import com.sterling.user.dto.UserResponse;
import com.sterling.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Admin-only endpoints for monitoring and management.
 * All endpoints require ADMIN role.
 */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserService userService;

    /**
     * GET /api/admin/users
     * Get all registered users.
     */
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    /**
     * GET /api/admin/stats
     * Get system statistics.
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        List<UserResponse> users = userService.getAllUsers();
        long totalUsers    = users.stream().filter(u -> u.getRole().equals("USER")).count();
        long totalAdmins   = users.stream().filter(u -> u.getRole().equals("ADMIN")).count();
        long totalMerchants = users.stream().filter(u -> u.getRole().equals("MERCHANT")).count();

        return ResponseEntity.ok(Map.of(
                "totalUsers",     users.size(),
                "regularUsers",   totalUsers,
                "admins",         totalAdmins,
                "merchants",      totalMerchants
        ));
    }

    /**
     * PUT /api/admin/users/{id}/disable
     * Disable a user account.
     */
    @PutMapping("/users/{id}/disable")
    public ResponseEntity<Map<String, String>> disableUser(@PathVariable Long id) {
        userService.setUserEnabled(id, false);
        return ResponseEntity.ok(Map.of("message", "User disabled successfully"));
    }

    /**
     * PUT /api/admin/users/{id}/enable
     * Re-enable a user account.
     */
    @PutMapping("/users/{id}/enable")
    public ResponseEntity<Map<String, String>> enableUser(@PathVariable Long id) {
        userService.setUserEnabled(id, true);
        return ResponseEntity.ok(Map.of("message", "User enabled successfully"));
    }
}
