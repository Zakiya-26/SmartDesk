package com.smartdesk.dto;

public class AgentDashboardResponse {

    private long assignedTickets;
    private long openTickets;
    private long inProgressTickets;
    private long resolvedTickets;

    public AgentDashboardResponse() {}

    public AgentDashboardResponse(
            long assignedTickets,
            long openTickets,
            long inProgressTickets,
            long resolvedTickets) {

        this.assignedTickets = assignedTickets;
        this.openTickets = openTickets;
        this.inProgressTickets = inProgressTickets;
        this.resolvedTickets = resolvedTickets;
    }

    public long getAssignedTickets() {
        return assignedTickets;
    }

    public long getOpenTickets() {
        return openTickets;
    }

    public long getInProgressTickets() {
        return inProgressTickets;
    }

    public long getResolvedTickets() {
        return resolvedTickets;
    }
}