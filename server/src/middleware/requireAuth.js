const supabase = require('../config/supabase');

async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: { code: 'NO_TOKEN', message: 'Missing or invalid authorization header.' }
    });
  }

  const token = authHeader.split(' ')[1];

  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return res.status(401).json({
      success: false,
      error: { code: 'INVALID_TOKEN', message: 'Session is invalid or expired.' }
    });
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return res.status(401).json({
      success: false,
      error: { code: 'NO_PROFILE', message: 'User profile not found.' }
    });
  }

  if (!profile.is_active) {
    return res.status(403).json({
      success: false,
      error: { code: 'ACCOUNT_DEACTIVATED', message: 'Your account is deactivated.' }
    });
  }

  req.user = profile;
  next();
}

module.exports = requireAuth;