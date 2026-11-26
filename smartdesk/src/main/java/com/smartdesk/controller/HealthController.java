package com.smartdesk.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    @GetMapping("/api/health")
    public String healthCheck() {
        return "SmartDesk API is running!";
    }

@GetMapping("/api/welcome")
public String welcome() {
    return "Welcome to SmartDesk!";
}

@GetMapping("/api/info")
public String info() {
    return "SmartDesk Backend using Spring Boot";
}

}