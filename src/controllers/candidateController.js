const supabase = require('../config/supabase');

// PUBLIC : candidats d'un événement (sans les votes)
const getCandidatesByEvent = async (req, res) => {
  const { eventId } = req.params;
  const { data, error } = await supabase
    .from('candidates')
    .select('id, name, photo_url, event_id, vote_count')
    .eq('event_id', eventId)
    .order('name');

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// PUBLIC : candidats avec votes (seulement si résultats publiés)
const getCandidatesWithResults = async (req, res) => {
  const { eventId } = req.params;

  const { data: event } = await supabase
    .from('events')
    .select('results_published')
    .eq('id', eventId)
    .single();

  if (!event?.results_published)
    return res.status(403).json({ error: 'Résultats non encore publiés' });

  const { data, error } = await supabase
    .from('candidates')
    .select('id, name, photo_url, vote_count')
    .eq('event_id', eventId)
    .order('vote_count', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// SECRET CODE : candidats avec votes en temps réel
const getCandidatesWithVotesSecret = async (req, res) => {
  const { eventId } = req.params;
  const { data, error } = await supabase
    .from('candidates')
    .select('id, name, photo_url, vote_count')
    .eq('event_id', eventId)
    .order('vote_count', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// ADMIN : ajouter un candidat
const createCandidate = async (req, res) => {
  const { event_id, name, photo_url } = req.body;
  if (!event_id || !name)
    return res.status(400).json({ error: 'event_id et name requis' });

  const { data, error } = await supabase
    .from('candidates')
    .insert([{ event_id, name, photo_url, vote_count: 0 }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
};

// ADMIN : modifier un candidat
const updateCandidate = async (req, res) => {
  const { id } = req.params;
  const { name, photo_url } = req.body;

  const { data, error } = await supabase
    .from('candidates')
    .update({ name, photo_url })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

// ADMIN : supprimer un candidat
const deleteCandidate = async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('candidates').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Candidat supprimé' });
};

module.exports = {
  getCandidatesByEvent,
  getCandidatesWithResults,
  getCandidatesWithVotesSecret,
  createCandidate,
  updateCandidate,
  deleteCandidate,
};