
package com.smartdesk.service;

import com.smartdesk.entity.Comment;
import com.smartdesk.repository.CommentRepository;
import com.smartdesk.repository.TicketRepository;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final TicketRepository ticketRepository;

    public CommentService(
            CommentRepository commentRepository,
            TicketRepository ticketRepository) {
        this.commentRepository = commentRepository;
        this.ticketRepository = ticketRepository;
    }

    public Comment addComment(Long ticketId, Long userId, String message) {

        if (!ticketRepository.existsById(ticketId)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Ticket not found");
        }

        Comment comment = new Comment();
        comment.setTicketId(ticketId);
        comment.setUserId(userId);
        comment.setMessage(message);
        comment.setCreatedAt(LocalDateTime.now());

        return commentRepository.save(comment);
    }

    public List<Comment> getCommentsByTicket(Long ticketId) {

        if (!ticketRepository.existsById(ticketId)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Ticket not found");
        }

        return commentRepository
            .findByTicketIdOrderByCreatedAtAsc(ticketId);
    }
}
