-- ============================================
-- SCHEMA SQL pour VoteLive (Supabase)
-- Coller dans l'éditeur SQL de Supabase
-- ============================================

-- Table admins
CREATE TABLE admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table events
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price_fcfa INTEGER NOT NULL DEFAULT 500,
  start_date DATE,
  end_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  results_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table candidates
CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  photo_url TEXT,
  vote_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table votes
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id),
  candidate_id UUID REFERENCES candidates(id),
  payment_method TEXT NOT NULL,
  phone TEXT,
  quantity INTEGER DEFAULT 1,
  amount INTEGER NOT NULL,
  transaction_ref TEXT,
  status TEXT DEFAULT 'confirmed',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fonction pour incrémenter les votes
CREATE OR REPLACE FUNCTION increment_votes(candidate_id_input UUID, qty INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE candidates
  SET vote_count = vote_count + qty
  WHERE id = candidate_id_input;
END;
$$ LANGUAGE plpgsql;

-- Désactiver RLS pour les tables (accès via service key uniquement)
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

-- Policies : accès total via service_role (votre backend)
CREATE POLICY "service_role_all" ON admins FOR ALL TO service_role USING (true);
CREATE POLICY "service_role_all" ON events FOR ALL TO service_role USING (true);
CREATE POLICY "service_role_all" ON candidates FOR ALL TO service_role USING (true);
CREATE POLICY "service_role_all" ON votes FOR ALL TO service_role USING (true);
