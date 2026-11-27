
import { useEffect, useState } from 'react'
import './TicketDetails.css'
import { API_BASE_URL } from "./api";

function TicketDetails({ ticketId, onBack }) {
  const [ticket, setTicket] = useState(null)
  const [comments, setComments] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const getToken = () =>
    localStorage.getItem('token') ||
    sessionStorage.getItem('token')

  const loadTicketDetails = async () => {
    const token = getToken()

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      }


      const [ticketResponse, commentsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/api/tickets/${ticketId}`, {
          headers,
        }),
        fetch(`${API_BASE_URL}/api/tickets/${ticketId}/comments`, {
          headers,
        }),
      ]);

      if (!ticketResponse.ok || !commentsResponse.ok) {
        throw new Error('Unable to load ticket details.')
      }

      const ticketData = await ticketResponse.json()
      const commentsData = await commentsResponse.json()

      setTicket(ticketData)
      setComments(commentsData)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTicketDetails()
  }, [ticketId])

  const handleAddComment = async (e) => {
    e.preventDefault()

    if (!message.trim()) {
      setError('Please enter a comment.')
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess('')

    try {

      const response = await fetch(
        `${API_BASE_URL}/api/tickets/${ticketId}/comments`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            message: message.trim(),
          }),
        }
      );


      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to add comment.')
      }

      setMessage('')
      setSuccess('Comment added successfully!')

      await loadTicketDetails()
    } catch (err) {
      setError(err.message || 'Unable to connect to the server.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <main className="ticket-details-page">Loading ticket...</main>
  }

  if (error && !ticket) {
    return (
      <main className="ticket-details-page">
        <button className="back-button" onClick={onBack}>
          ← Back to Dashboard
        </button>
        <p className="details-error">{error}</p>
      </main>
    )
  }

  if (!ticket) return null

  return (
    <main className="ticket-details-page">
      <button className="back-button" onClick={onBack}>
        ← Back to Dashboard
      </button>

      <section className="ticket-details-card">
        <h1>{ticket.title}</h1>

        <div className="ticket-information">
          <p><strong>Ticket ID:</strong> #{ticket.id}</p>
          <p><strong>Category:</strong> {ticket.category}</p>
          <p><strong>Priority:</strong> {ticket.priority}</p>
          <p><strong>Status:</strong> {ticket.status}</p>
        </div>

        <h3>Description</h3>
        <p className="ticket-description">{ticket.description}</p>
      </section>

      <section className="comments-section">
        <h2>Comments</h2>

        {comments.length === 0 ? (
          <p>No comments yet. Start the conversation!</p>
        ) : (
          <div className="comments-list">
            {comments.map((comment) => (
              <article className="comment-card" key={comment.id}>
                <p>{comment.message}</p>
                <small>
                  {comment.createdAt
                    ? new Date(comment.createdAt).toLocaleString()
                    : 'Comment'}
                </small>
              </article>
            ))}
          </div>
        )}

        <form onSubmit={handleAddComment} className="comment-form">
          <label htmlFor="comment">Add a comment</label>

          <textarea
            id="comment"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your message..."
            maxLength={2000}
            rows={4}
            required
          />

          {error && <p className="details-error">{error}</p>}
          {success && <p className="details-success">{success}</p>}

          <button
            type="submit"
            className="comment-submit-button"
            disabled={submitting}
          >
            {submitting ? 'Sending...' : 'Post Comment'}
          </button>
        </form>
      </section>
    </main>
  )
}

export default TicketDetails
