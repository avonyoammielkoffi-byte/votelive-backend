const supabase = require('../config/supabase');

const getActiveEvents = async (req, res) => {
  const { data, error } = await supabase
    .from('events')
    .select('id, name, description, price_gnf, start_date, end_date, is_active, results_published, logo_url, whatsapp, organizer')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

const getEventById = async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('events')
    .select('id, name, description, price_gnf, start_date, end_date, is_active, results_published, logo_url, whatsapp, organizer')
    .eq('id', id)
    .single();

  if (error) return res.status(404).json({ error: 'Événement introuvable' });
  res.json(data);
};

const createEvent = async (req, res) => {
  const { name, description, price_gnf, start_date, end_date, logo_url, whatsapp, organizer } = req.body;
  if (!name || !price_gnf)
    return res.status(400).json({ error: 'Nom et prix requis' });

  const { data, error } = await supabase
    .from('events')
    .insert([{ name, description, price_gnf, start_date, end_date, is_active: true, results_published: false, logo_url, whatsapp, organizer }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
};

const updateEvent = async (req, res) => {
  const { id } = req.params;
  const fields = req.body;

  const { data, error } = await supabase
    .from('events')
    .update(fields)
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

const deleteEvent = async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ message: 'Événement supprimé' });
};

const publishResults = async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('events')
    .update({ results_published: true, is_active: false })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

module.exports = { getActiveEvents, getEventById, createEvent, updateEvent, deleteEvent, publishResults };