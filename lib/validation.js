export function passwordProblem(pw) {
  const s = String(pw || '');
  if (s.length < 6) return 'Password must be at least 6 characters.';
  if (s.length > 72) return 'Password must be at most 72 characters.';
  const low = s.toLowerCase();
  if (['password', '123456', '1234567', '12345678', 'qwerty', '111111', 'abc123', 'letmein', 'iloveyou'].some((b) => low.includes(b))) {
    return 'That password is too easy to guess. Pick something only you know.';
  }
  if (/^(.)\1+$/.test(s)) return 'That password is too easy to guess. Pick something only you know.';
  return '';
}

export function passwordStrength(pw) {
  const s = String(pw || '');
  if (!s) return { score: 0, label: '' };
  let score = 0;
  if (s.length >= 6) score++;
  if (s.length >= 10) score++;
  if (/[a-z]/.test(s) && /[A-Z]/.test(s)) score++;
  if (/\d/.test(s)) score++;
  if (/[^A-Za-z0-9]/.test(s)) score++;
  score = Math.min(4, score);
  const labels = ['', 'Weak', 'Okay', 'Good', 'Strong'];
  return { score, label: labels[score] || 'Strong' };
}

export function normalizeUsername(input) {
  const s = String(input || '').trim().toLowerCase();
  if (/[a-z_]/.test(s)) {
    if (/^[a-z_][a-z0-9_]{2,29}$/.test(s)) return s;
    return '';
  }
  let t = s.replace(/\D/g, '');
  if (t.startsWith('63') && t.length === 12) t = t.slice(2);
  else if (t.startsWith('0') && t.length === 11) t = t.slice(1);
  return /^9\d{9}$/.test(t) ? t : '';
}

export function normalizePhoneInput(raw) {
  let t = String(raw || '').replace(/\D/g, '');
  if (t.startsWith('63') && t.length > 10) t = t.slice(2);
  t = t.replace(/^0+/, '').slice(0, 10);
  return t;
}
