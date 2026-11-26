package com.smartdesk.controller;

import com.smartdesk.dto.DashboardResponse;
import com.smartdesk.service.TicketService;
import com.smartdesk.dto.EmployeeDashboardResponse;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.access.prepost.PreAuthorize;
import com.smartdesk.dto.AgentDashboardResponse;
import com.smartdesk.entity.User;
import org.springframework.security.core.Authentication;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final TicketService ticketService;

    public DashboardController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public DashboardResponse getAdminDashboard() {

        return new DashboardResponse(
                ticketService.getTotalTickets(),
                ticketService.getOpenTickets(),
                ticketService.getInProgressTickets(),
                ticketService.getResolvedTickets(),
                ticketService.getTotalUsers());
    }

    @GetMapping("/agent")
    @PreAuthorize("hasRole('AGENT')")
    public AgentDashboardResponse getAgentDashboard(
            Authentication authentication) {

        User loggedInUser = (User) authentication.getPrincipal();

        Long agentId = loggedInUser.getId();

        return new AgentDashboardResponse(
                ticketService.getAssignedTicketCount(agentId),
                ticketService.getAgentOpenTickets(agentId),
                ticketService.getAgentInProgressTickets(agentId),
                ticketService.getAgentResolvedTickets(agentId));
    }

    @GetMapping("/employee")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public EmployeeDashboardResponse getEmployeeDashboard(
            Authentication authentication) {

        User loggedInUser = (User) authentication.getPrincipal();

        Long employeeId = loggedInUser.getId();

        return new EmployeeDashboardResponse(
                ticketService.getEmployeeTicketCount(employeeId),
                ticketService.getEmployeeOpenTickets(employeeId),
                ticketService.getEmployeeInProgressTickets(employeeId),
                ticketService.getEmployeeResolvedTickets(employeeId));
    }
}