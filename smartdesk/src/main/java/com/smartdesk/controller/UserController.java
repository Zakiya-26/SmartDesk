
package com.smartdesk.controller;

import com.smartdesk.dto.LoginResponse;
import com.smartdesk.security.JwtService;
import org.springframework.security.access.prepost.PreAuthorize;

import com.smartdesk.dto.LoginRequest;

import com.smartdesk.entity.User;
import com.smartdesk.dto.UserResponse;
import com.smartdesk.service.UserService;
import com.smartdesk.repository.UserRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
        private final JwtService jwtService;

        private final UserService userService;
        private final UserRepository userRepository;

        public UserController(
                        UserService userService,
                        UserRepository userRepository,
                        JwtService jwtService) {

                this.userService = userService;
                this.userRepository = userRepository;
                this.jwtService = jwtService;
        }

        // Register a new user
        @PostMapping("/register")
        public ResponseEntity<UserResponse> registerUser(
                        @Valid @RequestBody User user) {

                User savedUser = userService.registerUser(user);

                UserResponse response = new UserResponse(
                                savedUser.getId(),
                                savedUser.getName(),
                                savedUser.getEmail(),
                                savedUser.getRole());

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(response);
        }

        // Get all users without exposing passwords
        @GetMapping
        @PreAuthorize("hasRole('ADMIN')")
        public List<UserResponse> getAllUsers() {

                return userRepository.findAll()
                                .stream()
                                .map(user -> new UserResponse(
                                                user.getId(),
                                                user.getName(),
                                                user.getEmail(),
                                                user.getRole()))
                                .toList();
        }

        @PostMapping("/login")
        public ResponseEntity<LoginResponse> loginUser(
                        @Valid @RequestBody LoginRequest loginRequest) {

                User loggedInUser = userService.loginUser(loginRequest);

                String token = jwtService.generateToken(
                                loggedInUser.getEmail());

                LoginResponse response = new LoginResponse(
                                loggedInUser.getId(),
                                loggedInUser.getName(),
                                loggedInUser.getEmail(),
                                loggedInUser.getRole(),
                                token);

                return ResponseEntity.ok(response);
        }

}
