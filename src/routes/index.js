const express = require('express');
const router = express.Router();
const { authMiddleware, secretCodeMiddleware } = require('../middleware/auth');

const { login } = require('../controllers/authController');
const {
  getActiveEvents, getEventById, createEvent,
  updateEvent, deleteEvent, publishResults
} = require('../controllers/eventController');
const {
  getCandidatesByEvent, getCandidatesWithResults,
  getCandidatesWithVotesSecret, createCandidate,
  updateCandidate, deleteCandidate
} = require('../controllers/candidateController');
const { registerVote, getVotesByEvent, getEventStats } = require('../controllers/voteController');

// Auth
router.post('/auth/login', login);

// Événements — public
router.get('/events', getActiveEvents);
router.get('/events/:id', getEventById);

// Événements — admin
router.post('/admin/events', authMiddleware, createEvent);
router.put('/admin/events/:id', authMiddleware, updateEvent);
router.delete('/admin/events/:id', authMiddleware, deleteEvent);
router.post('/admin/events/:id/publish', authMiddleware, publishResults);

// Candidats — public (sans votes)
router.get('/events/:eventId/candidates', getCandidatesByEvent);

// Candidats — résultats publiés seulement
router.get('/events/:eventId/results', getCandidatesWithResults);

// Candidats — code secret (votes en temps réel)
router.get('/events/:eventId/candidates/live', secretCodeMiddleware, getCandidatesWithVotesSecret);

// Candidats — admin
router.post('/admin/candidates', authMiddleware, createCandidate);
router.put('/admin/candidates/:id', authMiddleware, updateCandidate);
router.delete('/admin/candidates/:id', authMiddleware, deleteCandidate);

// Votes
router.post('/votes', registerVote);
router.get('/admin/events/:eventId/votes', authMiddleware, getVotesByEvent);
router.get('/admin/events/:eventId/stats', authMiddleware, getEventStats);

module.exports = router;
