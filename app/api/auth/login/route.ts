import { getDb } from '@/lib/db';
import { signToken, jsonResponse, errorResponse } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return errorResponse('Email and password are required');

    const sql = getDb();
    const [user] = await sql`SELECT * FROM users WHERE email = ${email}`;
    if (!user) return errorResponse('Invalid email or password', 401);

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return errorResponse('Invalid email or password', 401);

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    const { password_hash: _, ...safeUser } = user;
    return jsonResponse({ user: safeUser, token });
  } catch (err) {
    return errorResponse('Login failed: ' + String(err), 500);
  }
}
