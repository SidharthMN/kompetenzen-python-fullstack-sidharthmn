/**
 * Local Browser Authentication & Session Manager.
 * Uses Web Crypto SHA-256 salted hashes for local user accounts in localStorage.
 */

const USERS_KEY = 'aether_users_v1';
const SESSION_KEY = 'aether_session_v1';

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  } catch (_) {
    return {};
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function hashPassword(password, salt) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function createSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function saveSession(user) {
  const session = {
    user: {
      id: user.id,
      email: user.email,
      display_name: user.display_name,
      is_guest: Boolean(user.is_guest)
    },
    created_at: new Date().toISOString()
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function signUpWithEmail(email, password, displayName) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();
  if (users[normalizedEmail]) {
    throw new Error('An account with this email already exists.');
  }

  const salt = createSalt();
  const passwordHash = await hashPassword(password, salt);
  const newUser = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    display_name: (displayName || normalizedEmail.split('@')[0] || 'User').slice(0, 60),
    salt,
    password_hash: passwordHash,
    created_at: new Date().toISOString()
  };

  users[normalizedEmail] = newUser;
  writeUsers(users);
  const session = saveSession(newUser);
  return { user: session.user, session };
}

export async function signInWithEmail(email, password) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();
  const record = users[normalizedEmail];
  if (!record) {
    throw new Error('Invalid email or password.');
  }

  const candidateHash = await hashPassword(password, record.salt);
  if (candidateHash !== record.password_hash) {
    throw new Error('Invalid email or password.');
  }

  const session = saveSession(record);
  return { user: session.user, session };
}

export function continueAsGuest() {
  const guestUser = {
    id: 'guest-local',
    email: 'guest@aetherchat.local',
    display_name: 'Guest User',
    is_guest: true
  };
  const session = saveSession(guestUser);
  return { user: session.user, session };
}

export async function signOutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export async function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.user?.id ? parsed : null;
  } catch (_) {
    return null;
  }
}

export function deleteLocalUserAccount(user) {
  if (!user) return;
  if (!user.is_guest && user.email) {
    const users = readUsers();
    delete users[user.email.toLowerCase()];
    writeUsers(users);
  }
  localStorage.removeItem(`aether_workspace_${user.id}`);
  localStorage.removeItem(SESSION_KEY);
}
