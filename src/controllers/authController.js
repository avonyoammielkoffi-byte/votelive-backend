const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const supabase = require('../config/supabase');

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email et mot de passe requis' });

  const { data: admin, error } = await supabase
    .from('admins')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !admin)
    return res.status(401).json({ error: 'Identifiants incorrects' });

  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid)
    return res.status(401).json({ error: 'Identifiants incorrects' });

  const token = jwt.sign(
    { id: admin.id, email: admin.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({ token, admin: { id: admin.id, email: admin.email } });
};

module.exports = { login };
