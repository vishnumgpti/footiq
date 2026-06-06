import { initDb } from '@/lib/db';
import { jsonResponse, errorResponse } from '@/lib/auth';

export async function GET() {
  try {
    const result = await initDb();
    return jsonResponse({ message: 'Database initialized successfully', ...result });
  } catch (err) {
    return errorResponse('Failed to initialize database: ' + String(err), 500);
  }
}
