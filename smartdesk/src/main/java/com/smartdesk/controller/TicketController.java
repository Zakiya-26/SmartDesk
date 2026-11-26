
package com.smartdesk.controller;

import jakarta.validation.Valid;

import com.smartdesk.entity.User;
import com.smartdesk.entity.Ticket;
import com.smartdesk.entity.Comment;

import com.smartdesk.service.TicketService;
import com.smartdesk.service.CommentService;

import org.springframework.security.core.Authentication;
import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;
    private final CommentService commentService;

    public TicketController(
            TicketService ticketService,
            CommentService commentService) {
        this.ticketService = ticketService;
        this.commentService = commentService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
    public Ticket createTicket(
            @Valid @RequestBody Ticket ticket,
            Authentication authentication) {

        User loggedInUser = (User) authentication.getPrincipal();
        ticket.setEmployeeId(loggedInUser.getId());
        ticket.setAgentId(null);

        return ticketService.createTicket(ticket);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT')")
    public List<Ticket> getAllTickets() {
        return ticketService.getAllTickets();
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public List<Ticket> getMyTickets(Authentication authentication) {
        User loggedInUser = (User) authentication.getPrincipal();
        return ticketService.getMyTickets(loggedInUser.getId());
    }

    @GetMapping("/assigned")
    @PreAuthorize("hasRole('AGENT')")
    public List<Ticket> getAssignedTickets(Authentication authentication) {
        User loggedInUser = (User) authentication.getPrincipal();
        return ticketService.getAssignedTickets(loggedInUser.getId());
    }

    @GetMapping("/{id}")
    public Ticket getTicketById(
            @PathVariable Long id,
            Authentication authentication) {

        User loggedInUser = (User) authentication.getPrincipal();

        Ticket ticket = ticketService.getTicketById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Ticket not found"));

        String role = loggedInUser.getRole();

        if ("ADMIN".equals(role))
            return ticket;

        if ("EMPLOYEE".equals(role)
                && loggedInUser.getId().equals(ticket.getEmployeeId())) {
            return ticket;
        }

        if ("AGENT".equals(role)
                && loggedInUser.getId().equals(ticket.getAgentId())) {
            return ticket;
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You are not allowed to view this ticket");
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Ticket updateTicket(
            @PathVariable Long id,
            @RequestBody Ticket ticket) {
        return ticketService.updateTicket(id, ticket);
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public Ticket assignTicket(
            @PathVariable Long id,
            @RequestParam(required = false) Long agentId) {

        return ticketService.assignTicket(id, agentId);
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT')")
    public Ticket updateTicketStatus(
            @PathVariable Long id,
            @RequestParam String status,
            Authentication authentication) {

        User loggedInUser = (User) authentication.getPrincipal();
        return ticketService.updateTicketStatus(id, status, loggedInUser);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteTicket(@PathVariable Long id) {
        try {
            ticketService.deleteTicket(id);
            return "Ticket deleted successfully!";
        } catch (RuntimeException e) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Ticket not found");
        }
    }

    // Add a comment to a ticket
    @PostMapping("/{id}/comments")
    public Comment addComment(
            @PathVariable Long id,
            @Valid @RequestBody Comment comment,
            Authentication authentication) {

        User loggedInUser = (User) authentication.getPrincipal();

        // Verify that the user can access this ticket
        ticketService.getTicketById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Ticket not found"));

        Ticket ticket = ticketService.getTicketById(id).get();

        String role = loggedInUser.getRole();

        boolean canAccess = "ADMIN".equals(role)
                || ("EMPLOYEE".equals(role)
                        && loggedInUser.getId().equals(ticket.getEmployeeId()))
                || ("AGENT".equals(role)
                        && loggedInUser.getId().equals(ticket.getAgentId()));

        if (!canAccess) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to comment on this ticket");
        }

        if (comment.getMessage() == null
                || comment.getMessage().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Comment message is required");
        }

        return commentService.addComment(
                id, loggedInUser.getId(), comment.getMessage());
    }

    // Get all comments for a ticket
    @GetMapping("/{id}/comments")
    public List<Comment> getComments(
            @PathVariable Long id,
            Authentication authentication) {

        User loggedInUser = (User) authentication.getPrincipal();

        Ticket ticket = ticketService.getTicketById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Ticket not found"));

        String role = loggedInUser.getRole();

        boolean canAccess = "ADMIN".equals(role)
                || ("EMPLOYEE".equals(role)
                        && loggedInUser.getId().equals(ticket.getEmployeeId()))
                || ("AGENT".equals(role)
                        && loggedInUser.getId().equals(ticket.getAgentId()));

        if (!canAccess) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to view these comments");
        }

        return commentService.getCommentsByTicket(id);
    }

}
