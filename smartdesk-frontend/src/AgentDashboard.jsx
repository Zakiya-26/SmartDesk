
import { useEffect, useState } from 'react'
import './AgentDashboard.css'
import TicketDetails from './TicketDetails'
import { API_BASE_URL } from "./api";
function AgentDashboard({ user, onLogout }) {
    const [stats, setStats] = useState({
        assignedTickets: 0,
        openTickets: 0,
        inProgressTickets: 0,
        resolvedTickets: 0,
    })

    const [tickets, setTickets] = useState([])
    const [selectedTicketId, setSelectedTicketId] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const getToken = () => {
        return localStorage.getItem('token') ||
            sessionStorage.getItem('token')
    }

    useEffect(() => {
        loadDashboard()
    }, [])

    const loadDashboard = async () => {
        try {
            setLoading(true)
            setError('')

            const token = getToken()

            const headers = {
                Authorization: `Bearer ${token}`,
            }


            const [statsResponse, ticketsResponse] = await Promise.all([
                fetch(`${API_BASE_URL}/api/dashboard/agent`, {
                    headers,
                }),
                fetch(`${API_BASE_URL}/api/tickets/assigned`, {
                    headers,
                }),
            ]);


            if (!statsResponse.ok || !ticketsResponse.ok) {
                throw new Error('Unable to load agent dashboard.')
            }

            const statsData = await statsResponse.json()
            const ticketsData = await ticketsResponse.json()

            setStats(statsData)
            setTickets(ticketsData)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleStatusChange = async (ticketId, newStatus) => {
        try {

            const response = await fetch(
                `${API_BASE_URL}/api/tickets/${ticketId}/status?status=${newStatus}`,
                {
                    method: 'PATCH',
                    headers: {
                        Authorization: `Bearer ${getToken()}`,
                    },
                }
            );


            if (!response.ok) {
                throw new Error('Unable to update ticket status.')
            }

            alert(`Ticket #${ticketId} status updated successfully!`)

            await loadDashboard()

        } catch (err) {
            alert(err.message)
            await loadDashboard()
        }
    }
    if (selectedTicketId !== null) {
        return (
            <TicketDetails
                ticketId={selectedTicketId}
                onBack={() => setSelectedTicketId(null)}
            />
        )
    }


    return (
        <div className="agent-dashboard">
            <header className="agent-header">
                <div>
                    <h1>SmartDesk</h1>
                    <p>IT Helpdesk Management</p>
                </div>

                <div>
                    <span>Welcome, {user.name}</span>
                    <button onClick={onLogout}>Logout</button>
                </div>
            </header>

            <main className="agent-content">
                <h2>Agent Dashboard</h2>
                <p>Manage and resolve your assigned support tickets.</p>

                {loading && <p>Loading dashboard...</p>}
                {error && <p>{error}</p>}

                {!loading && !error && (
                    <>
                        <section className="agent-stats">
                            <div className="agent-stat-card">
                                <h3>Assigned Tickets</h3>
                                <p>{stats.assignedTickets}</p>
                            </div>

                            <div className="agent-stat-card">
                                <h3>Open Tickets</h3>
                                <p>{stats.openTickets}</p>
                            </div>

                            <div className="agent-stat-card">
                                <h3>In Progress</h3>
                                <p>{stats.inProgressTickets}</p>
                            </div>

                            <div className="agent-stat-card">
                                <h3>Resolved</h3>
                                <p>{stats.resolvedTickets}</p>
                            </div>
                        </section>

                        <section className="agent-tickets">
                            <h2>My Assigned Tickets</h2>

                            {tickets.length === 0 ? (
                                <p>No tickets assigned to you yet.</p>
                            ) : (
                                <div className="agent-ticket-list">
                                    {tickets.map(ticket => (
                                        <div
                                            className="agent-ticket-card"
                                            key={ticket.id}
                                        >
                                            <h3>{ticket.title}</h3>
                                            <button
                                                onClick={() => setSelectedTicketId(ticket.id)}
                                            >
                                                View Details & Comments
                                            </button>
                                            <p>{ticket.description}</p>
                                            <p>Category: {ticket.category}</p>
                                            <p>Priority: {ticket.priority}</p>
                                            <p>Status: {ticket.status}</p>
                                            <p>Ticket ID: #{ticket.id}</p>

                                            <select
                                                value={ticket.status}
                                                onChange={(e) =>
                                                    handleStatusChange(ticket.id, e.target.value)
                                                }
                                            >
                                                <option value="OPEN">OPEN</option>
                                                <option value="IN_PROGRESS">IN_PROGRESS</option>
                                                <option value="RESOLVED">RESOLVED</option>
                                                <option value="CLOSED">CLOSED</option>
                                            </select>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}
            </main>
        </div>
    )
}

export default AgentDashboard
