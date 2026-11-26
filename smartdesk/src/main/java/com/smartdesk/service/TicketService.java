
package com.smartdesk.service;

import com.smartdesk.entity.User;
import java.util.Set;
import java.util.Optional;
import com.smartdesk.entity.Ticket;
import com.smartdesk.repository.TicketRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import com.smartdesk.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;

    public TicketService(
            TicketRepository ticketRepository,
            UserRepository userRepository) {

        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
    }

    public Ticket assignTicket(Long ticketId, Long agentId) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"));

        // Null agentId means unassign the ticket
        if (agentId == null) {
            ticket.setAgentId(null);
            return ticketRepository.save(ticket);
        }

        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Agent not found"));

        if (!"AGENT".equals(agent.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected user is not an agent");
        }

        ticket.setAgentId(agent.getId());

        return ticketRepository.save(ticket);
    }

    // Create a new ticket
    public Ticket createTicket(Ticket ticket) {
        ticket.setCreatedAt(LocalDateTime.now());

        if (ticket.getStatus() == null || ticket.getStatus().isBlank()) {
            ticket.setStatus("OPEN");
        }

        return ticketRepository.save(ticket);
    }

    // Get all tickets
    public List<Ticket> getAllTickets() {
        return ticketRepository.findAll();
    }

    public long getTotalTickets() {
        return ticketRepository.count();
    }

    public long getOpenTickets() {
        return ticketRepository.countByStatus("OPEN");
    }

    public long getInProgressTickets() {
        return ticketRepository.countByStatus("IN_PROGRESS");
    }

    public long getResolvedTickets() {
        return ticketRepository.countByStatus("RESOLVED");
    }

    public long getAssignedTicketCount(Long agentId) {
        return ticketRepository.countByAgentId(agentId);
    }

    public long getAgentOpenTickets(Long agentId) {
        return ticketRepository.countByAgentIdAndStatus(agentId, "OPEN");
    }

    public long getAgentInProgressTickets(Long agentId) {
        return ticketRepository.countByAgentIdAndStatus(agentId, "IN_PROGRESS");
    }

    public long getAgentResolvedTickets(Long agentId) {
        return ticketRepository.countByAgentIdAndStatus(agentId, "RESOLVED");
    }

    public long getEmployeeTicketCount(Long employeeId) {
        return ticketRepository.countByEmployeeId(employeeId);
    }

    public long getEmployeeOpenTickets(Long employeeId) {
        return ticketRepository.countByEmployeeIdAndStatus(employeeId, "OPEN");
    }

    public long getEmployeeInProgressTickets(Long employeeId) {
        return ticketRepository.countByEmployeeIdAndStatus(employeeId, "IN_PROGRESS");
    }

    public long getEmployeeResolvedTickets(Long employeeId) {
        return ticketRepository.countByEmployeeIdAndStatus(employeeId, "RESOLVED");
    }

    public long getTotalUsers() {
        return userRepository.count();
    }

    public List<Ticket> getMyTickets(Long employeeId) {
        return ticketRepository.findByEmployeeId(employeeId);
    }

    public List<Ticket> getAssignedTickets(Long agentId) {
        return ticketRepository.findByAgentId(agentId);
    }

    public Optional<Ticket> getTicketById(Long id) {
        return ticketRepository.findById(id);
    }

    public Ticket updateTicket(Long id, Ticket updatedTicket) {

        Ticket existingTicket = ticketRepository.findById(id)
                .orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(
                        org.springframework.http.HttpStatus.NOT_FOUND,
                        "Ticket not found"));

        existingTicket.setTitle(updatedTicket.getTitle());
        existingTicket.setDescription(updatedTicket.getDescription());
        existingTicket.setCategory(updatedTicket.getCategory());
        existingTicket.setPriority(updatedTicket.getPriority());
        existingTicket.setStatus(updatedTicket.getStatus());

        return ticketRepository.save(existingTicket);
    }

    public Ticket updateTicketStatus(
            Long ticketId,
            String status,
            User loggedInUser) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"));

        if ("AGENT".equals(loggedInUser.getRole())
                && !loggedInUser.getId().equals(ticket.getAgentId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can update only tickets assigned to you");
        }

        if (!"ADMIN".equals(loggedInUser.getRole())
                && !"AGENT".equals(loggedInUser.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not allowed to update ticket status");
        }

        Set<String> allowedStatuses = Set.of(
                "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED");

        if (!allowedStatuses.contains(status)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid ticket status");
        }

        ticket.setStatus(status);

        return ticketRepository.save(ticket);
    }

    public void deleteTicket(Long id) {
        Ticket existingTicket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        ticketRepository.delete(existingTicket);
    }

}
