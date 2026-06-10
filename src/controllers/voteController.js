const supabase = require('../config/supabase');

const registerVote = async (req, res) => {
  const { candidate_id, event_id, payment_method, phone, quantity = 1, transaction_ref } = req.body;

  if (!candidate_id || !event_id || !payment_method)
    return res.status(400).json({ error: 'candidate_id, event_id et payment_method requis' });

  const { data: event } = await supabase
    .from('events')
    .select('is_active, price_gnf')
    .eq('id', event_id)
    .single();

  if (!event?.is_active)
    return res.status(400).json({ error: 'Cet événement est clôturé' });

  const amount = event.price_gnf * quantity;

  const { data: vote, error: voteError } = await supabase
    .from('votes')
    .insert([{ candidate_id, event_id, payment_method, phone, quantity, amount, transaction_ref, status: 'confirmed' }])
    .select()
    .single();

  if (voteError) return res.status(500).json({ error: voteError.message });

  // Mise à jour directe sans RPC
  const { data: candidate } = await supabase
    .from('candidates')
    .select('vote_count')
    .eq('id', candidate_id)
    .single();

  await supabase
    .from('candidates')
    .update({ vote_count: (candidate?.vote_count || 0) + quantity })
    .eq('id', candidate_id);

  res.status(201).json({ message: 'Vote enregistré avec succès', vote });
};

const getVotesByEvent = async (req, res) => {
  const { eventId } = req.params;
  const { data, error } = await supabase
    .from('votes')
    .select('id, candidate_id, payment_method, phone, quantity, amount, transaction_ref, status, created_at, candidates(name)')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

const getEventStats = async (req, res) => {
  const { eventId } = req.params;

  const { data: votes, error } = await supabase
    .from('votes')
    .select('quantity, amount, payment_method')
    .eq('event_id', eventId)
    .eq('status', 'confirmed');

  if (error) return res.status(500).json({ error: error.message });

  const totalVotes = votes.reduce((sum, v) => sum + v.quantity, 0);
  const totalRevenue = votes.reduce((sum, v) => sum + v.amount, 0);
  const byMethod = votes.reduce((acc, v) => {
    acc[v.payment_method] = (acc[v.payment_method] || 0) + v.quantity;
    return acc;
  }, {});

  res.json({ totalVotes, totalRevenue, byMethod });
};

module.exports = { registerVote, getVotesByEvent, getEventStats };