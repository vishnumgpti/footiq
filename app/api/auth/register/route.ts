import { getDb } from '@/lib/db';
import { signToken, jsonResponse, errorResponse } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();
    if (!email || !password || !name) return errorResponse('Name, email and password are required');
    if (password.length < 6) return errorResponse('Password must be at least 6 characters');

    const sql = getDb();
    const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length > 0) return errorResponse('Email already registered');

    const hash = await bcrypt.hash(password, 10);
    const [user] = await sql`
      INSERT INTO users (email, name, password_hash)
      VALUES (${email}, ${name}, ${hash})
      RETURNING id, email, name, role
    `;

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    return jsonResponse({ user, token }, 201);
  } catch (err) {
    return errorResponse('Registration failed: ' + String(err), 500);
  }
}
