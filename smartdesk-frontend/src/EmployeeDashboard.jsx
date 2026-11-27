
import { useEffect, useState } from 'react'
import './EmployeeDashboard.css'
import TicketDetails from './TicketDetails'
import { API_BASE_URL } from "./api";

function EmployeeDashboard({ user, onLogout }) {
  const [stats, setStats] = useState({
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
  })

  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')
  const [selectedTicketId, setSelectedTicketId] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'HARDWARE',
    priority: 'MEDIUM',
  })

  const getToken = () =>
    localStorage.getItem('token') ||
    sessionStorage.getItem('token')

  const fetchDashboard = async () => {
    const token = getToken()

    if (!token) {
      setError('Your login session was not found. Please log in again.')
      setLoading(false)
      return
    }

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      }


      const [statsResponse, ticketsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/dashboard/employee`, {
          headers,
        }),
        fetch(`${API_BASE_URL}/api/tickets/my`, {
          headers,
        }),
      ]);


      if (!statsResponse.ok || !ticketsResponse.ok) {
        throw new Error('Could not load dashboard data.')
      }

      const statsData = await statsResponse.json()
      const ticketsData = await ticketsResponse.json()

      setStats(statsData)
      setTickets(ticketsData)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleCreateTicket = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/tickets`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Unable to create ticket.'
        )
      }

      setSuccess('Your support ticket was created successfully!')

      setFormData({
        title: '',
        description: '',
        category: 'HARDWARE',
        priority: 'MEDIUM',
      })

      setShowForm(false)
      await fetchDashboard()

    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setSubmitting(false)
    }
  }

  // Open the selected ticket's details page
  if (selectedTicketId !== null) {
    return (
      <TicketDetails
        ticketId={selectedTicketId}
        onBack={() => {
          setSelectedTicketId(null)
          fetchDashboard()
        }}
      />
    )
  }

  return (
    <main className="dashboard-page">

      <header className="dashboard-header">
        <div>
          <h1>SmartDesk</h1>
          <p>Employee Workspace</p>
        </div>

        <button className="logout-button" onClick={onLogout}>
          Sign Out
        </button>
      </header>

      <section className="dashboard-content">

        <h2>Welcome, {user?.name || 'Employee'}!</h2>

        <p className="dashboard-subtitle">
          Here's an overview of your IT support tickets.
        </p>

        <button
          className="create-ticket-button"
          onClick={() => {
            setShowForm(!showForm)
            setError('')
            setSuccess('')
          }}
        >
          + Create New Ticket
        </button>

        {success && (
          <p className="success-message">{success}</p>
        )}

        {showForm && (
          <section className="create-ticket-form">
            <h2>Create Support Ticket</h2>

            <form onSubmit={handleCreateTicket}>

              <label htmlFor="title">Ticket Title</label>
              <input
                id="title"
                name="title"
                type="text"
                placeholder="Example: Laptop is not starting"
                value={formData.title}
                onChange={handleInputChange}
                minLength={5}
                maxLength={100}
                required
              />

              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                placeholder="Describe your IT issue..."
                value={formData.description}
                onChange={handleInputChange}
                minLength={10}
                maxLength={2000}
                rows={4}
                required
              />

              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
              >
                <option value="HARDWARE">Hardware</option>
                <option value="SOFTWARE">Software</option>
                <option value="NETWORK">Network</option>
              </select>

              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleInputChange}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>

              <div className="ticket-form-actions">
                <button
                  type="submit"
                  className="create-ticket-button"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting...' : 'Submit Ticket'}
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>

            </form>
          </section>
        )}

        {loading && <p>Loading your dashboard...</p>}

        {error && <p className="dashboard-error">{error}</p>}

        {!loading && !error && (
          <>
            <div className="stats-grid">

              <div className="stat-card">
                <span>Total Tickets</span>
                <strong>{stats.totalTickets}</strong>
              </div>

              <div className="stat-card">
                <span>Open</span>
                <strong>{stats.openTickets}</strong>
              </div>

              <div className="stat-card">
                <span>In Progress</span>
                <strong>{stats.inProgressTickets}</strong>
              </div>

              <div className="stat-card">
                <span>Resolved</span>
                <strong>{stats.resolvedTickets}</strong>
              </div>

            </div>

            <section className="tickets-section">
              <h2>My Recent Tickets</h2>

              {tickets.length === 0 ? (
                <p>You haven't created any tickets yet.</p>
              ) : (
                <div className="tickets-list">

                  {tickets.map((ticket) => (
                    <article
                      className="ticket-card clickable-ticket"
                      key={ticket.id}
                      onClick={() => setSelectedTicketId(ticket.id)}
                    >
                      <div>
                        <h3>{ticket.title}</h3>
                        <p>
                          {ticket.category} · {ticket.priority}
                        </p>
                        <small>Click to view details and comments</small>
                      </div>

                      <span className="ticket-status">
                        {ticket.status}
                      </span>
                    </article>
                  ))}

                </div>
              )}
            </section>
          </>
        )}

      </section>
    </main>
  )
}

export default EmployeeDashboard
