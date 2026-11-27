
import { useEffect, useState } from 'react'
import './AdminDashboard.css'
import { API_BASE_URL } from "./api";

function AdminDashboard({ user, onLogout }) {
    const [stats, setStats] = useState({
        totalTickets: 0,
        openTickets: 0,
        inProgressTickets: 0,
        resolvedTickets: 0,
        totalUsers: 0,
    })

    const [tickets, setTickets] = useState([])
    const [users, setUsers] = useState([])
    const [assigningTicket, setAssigningTicket] = useState(null)
    const [assignMessage, setAssignMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const getToken = () =>
        localStorage.getItem('token') ||
        sessionStorage.getItem('token')

    const loadDashboard = async () => {
        const token = getToken()

        if (!token) {
            setError('Login session not found. Please log in again.')
            setLoading(false)
            return
        }

        try {
            const headers = {
                Authorization: `Bearer ${token}`,
            }


            const [statsResponse, ticketsResponse, usersResponse] =
                await Promise.all([
                    fetch(`${API_BASE_URL}/api/dashboard/admin`, {
                        headers,
                    }),
                    fetch(`${API_BASE_URL}/api/tickets`, {
                        headers,
                    }),
                    fetch(`${API_BASE_URL}/api/users`, {
                        headers,
                    }),
                ]);

            if (
                !statsResponse.ok ||
                !ticketsResponse.ok ||
                !usersResponse.ok
            ) {
                throw new Error('Unable to load admin dashboard data.')
            }

            const statsData = await statsResponse.json()
            const ticketsData = await ticketsResponse.json()
            const usersData = await usersResponse.json()

            setStats(statsData)
            setTickets(ticketsData)
            setUsers(usersData)
            setError('')
        } catch (err) {
            setError(err.message || 'Unable to connect to the server.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadDashboard()
    }, [])

    const handleAssignTicket = async (ticketId, agentId) => {
        const ticket = tickets.find(t => t.id === ticketId)

        const currentAgentId = ticket?.agentId
        const selectedAgentId = agentId === '' ? null : Number(agentId)

        // Don't send a request if nothing changed
        if (currentAgentId === selectedAgentId) {
            setAssignMessage('No change in ticket assignment.')
            return
        }

        setAssigningTicket(ticketId)
        setAssignMessage('')

        try {

            const url = selectedAgentId === null
                ? `${API_BASE_URL}/api/tickets/${ticketId}/assign`
                : `${API_BASE_URL}/api/tickets/${ticketId}/assign?agentId=${selectedAgentId}`;

            const response = await fetch(url, {
                method: 'PATCH',
                headers: {
                    Authorization: `Bearer ${getToken()}`,
                },
            });


            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.message || 'Unable to update ticket assignment.')
            }

            setAssignMessage(
                selectedAgentId === null
                    ? `Ticket #${ticketId} unassigned successfully!`
                    : `Ticket #${ticketId} assigned successfully!`
            )

            await loadDashboard()
        } catch (err) {
            setAssignMessage(err.message || 'Unable to update ticket assignment.')
        } finally {
            setAssigningTicket(null)
        }
    }


    return (
        <main className="admin-page">
            <header className="admin-header">
                <div>
                    <h1>SmartDesk</h1>
                    <p>Admin Workspace</p>
                </div>

                <button className="admin-logout" onClick={onLogout}>
                    Sign Out
                </button>
            </header>

            <section className="admin-content">
                <h2>Welcome, {user?.name || 'Admin'}!</h2>

                <p className="admin-subtitle">
                    Here's an overview of your IT helpdesk.
                </p>

                {loading && <p>Loading admin dashboard...</p>}

                {error && <p className="admin-error">{error}</p>}

                {!loading && !error && (
                    <>
                        <div className="admin-stats-grid">
                            <div className="admin-stat-card">
                                <span>Total Tickets</span>
                                <strong>{stats.totalTickets}</strong>
                            </div>

                            <div className="admin-stat-card">
                                <span>Open Tickets</span>
                                <strong>{stats.openTickets}</strong>
                            </div>

                            <div className="admin-stat-card">
                                <span>In Progress</span>
                                <strong>{stats.inProgressTickets}</strong>
                            </div>

                            <div className="admin-stat-card">
                                <span>Resolved</span>
                                <strong>{stats.resolvedTickets}</strong>
                            </div>

                            <div className="admin-stat-card">
                                <span>Total Users</span>
                                <strong>{stats.totalUsers}</strong>
                            </div>
                        </div>

                        <section className="admin-section">
                            <h2>All Support Tickets</h2>
                            {assignMessage && (
                                <p className="admin-subtitle">{assignMessage}</p>
                            )}

                            {tickets.length === 0 ? (
                                <p>No tickets found.</p>
                            ) : (
                                <div className="admin-table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Title</th>
                                                <th>Category</th>
                                                <th>Priority</th>
                                                <th>Status</th>
                                                <th>Employee ID</th>
                                                <th>Agent ID</th>
                                                <th>Assign Agent</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {tickets.map((ticket) => (
                                                <tr key={ticket.id}>
                                                    <td>#{ticket.id}</td>
                                                    <td>{ticket.title}</td>
                                                    <td>{ticket.category}</td>
                                                    <td>{ticket.priority}</td>
                                                    <td>{ticket.status}</td>
                                                    <td>{ticket.employeeId}</td>

                                                    <td>{ticket.agentId || 'Unassigned'}</td>

                                                    <td>
                                                        <select
                                                            value={ticket.agentId || ''}
                                                            onChange={(e) =>
                                                                handleAssignTicket(ticket.id, e.target.value)
                                                            }
                                                            disabled={assigningTicket === ticket.id}
                                                        >
                                                            <option value="">
                                                                {ticket.agentId ? 'Unassign Ticket' : 'Select Agent'}
                                                            </option>

                                                            {users
                                                                .filter((registeredUser) => registeredUser.role === 'AGENT')
                                                                .map((agent) => (
                                                                    <option key={agent.id} value={agent.id}>
                                                                        {agent.name}
                                                                    </option>
                                                                ))}
                                                        </select>

                                                        <div style={{
                                                            fontSize: '12px',
                                                            marginTop: '5px',
                                                            color: ticket.agentId ? 'green' : '#888'
                                                        }}>
                                                            {ticket.agentId
                                                                ? `Assigned to ${users.find(u => u.id === ticket.agentId)?.name || 'Agent'
                                                                }`
                                                                : 'Not assigned yet'}
                                                        </div>
                                                    </td>

                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>

                        <section className="admin-section">
                            <h2>Registered Users</h2>

                            {users.length === 0 ? (
                                <p>No users found.</p>
                            ) : (
                                <div className="admin-table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Name</th>
                                                <th>Email</th>
                                                <th>Role</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {users.map((registeredUser) => (
                                                <tr key={registeredUser.id}>
                                                    <td>{registeredUser.id}</td>
                                                    <td>{registeredUser.name}</td>
                                                    <td>{registeredUser.email}</td>
                                                    <td>{registeredUser.role}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </>
                )}
            </section>
        </main>
    )
}

export default AdminDashboard
