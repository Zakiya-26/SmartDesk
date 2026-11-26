package com.smartdesk.dto;

public class DashboardResponse {

    private long totalTickets;
    private long openTickets;
    private long inProgressTickets;
    private long resolvedTickets;
    private long totalUsers;

    public DashboardResponse() {
    }

    public DashboardResponse(
            long totalTickets,
            long openTickets,
            long inProgressTickets,
            long resolvedTickets,
            long totalUsers) {

        this.totalTickets = totalTickets;
        this.openTickets = openTickets;
        this.inProgressTickets = inProgressTickets;
        this.resolvedTickets = resolvedTickets;
        this.totalUsers = totalUsers;
    }

    public long getTotalTickets() {
        return totalTickets;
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

    public long getTotalUsers() {
        return totalUsers;
    }
}