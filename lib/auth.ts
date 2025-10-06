import bcrypt from 'bcryptjs';

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: Date;
}

const users: User[] = [];

export async function createUser(email: string, password: string, name: string): Promise<User> {
  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    throw new Error('User already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user: User = {
    id: Math.random().toString(36).substring(7),
    email,
    name,
    passwordHash,
    createdAt: new Date(),
  };

  users.push(user);
  return user;
}

export async function verifyUser(email: string, password: string): Promise<User | null> {
  const user = users.find(u => u.email === email);
  if (!user) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return null;
  }

  return user;
}

export function getUserById(id: string): User | null {
  return users.find(u => u.id === id) || null;
}
