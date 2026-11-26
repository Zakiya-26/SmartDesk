package com.smartdesk.repository;

import com.smartdesk.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findByEmployeeId(Long employeeId);

    List<Ticket> findByAgentId(Long agentId);
    long countByEmployeeId(Long employeeId);

    long countByStatus(String status);

    long countByAgentId(Long agentId);

    long countByAgentIdAndStatus(Long agentId, String status);
    long countByEmployeeIdAndStatus(Long employeeId, String status);

}