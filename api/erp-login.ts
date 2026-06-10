import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createHash, randomBytes, pbkdf2Sync, timingSafeEqual } from 'crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'lims-default-secret-change-in-production';
const ERP_API_URL = process.env.ERP_API_URL;

interface LoginRequest {
  email: string;
  password: string;
}

interface UserPayload {
  id: string;
  email: string;
  full_name: string;
  role: string;
  employee_id?: string;
  department?: string;
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const useSalt = salt || randomBytes(16).toString('hex');
  const hash = pbkdf2Sync(password, useSalt, 100000, 64, 'sha512').toString('hex');
  return { hash, salt: useSalt };
}

function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const { hash } = hashPassword(password, salt);
  try {
    return timingSafeEqual(Buffer.from(hash), Buffer.from(storedHash));
  } catch {
    return false;
  }
}

function signJwt(payload: Record<string, unknown>, expiresIn = '8h'): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const exp = now + (expiresIn === '8h' ? 28800 : 3600);
  const body = Buffer.from(JSON.stringify({ ...payload, iat: now, exp })).toString('base64url');
  const signature = createHash('sha256')
    .update(`${header}.${body}.${JWT_SECRET}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

async function authenticateWithErp(email: string, password: string): Promise<UserPayload | null> {
  if (!ERP_API_URL) return null;

  try {
    const response = await fetch(`${ERP_API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (data.user) {
      return {
        id: data.user.id,
        email: data.user.email,
        full_name: data.user.name || data.user.full_name,
        role: mapErpRole(data.user.role),
        employee_id: data.user.employee_id,
        department: data.user.department,
      };
    }
  } catch {
    return null;
  }
  return null;
}

function mapErpRole(erpRole: string): string {
  const roleMap: Record<string, string> = {
    ADMIN: 'admin',
    FACULTY: 'microbiologist',
    STUDENT: 'student',
    STAFF: 'lab_technician',
    DOCTOR: 'pathologist',
  };
  return roleMap[erpRole?.toUpperCase()] || 'lab_technician';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { email, password } = req.body as LoginRequest;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required' });
  }

  const erpUser = await authenticateWithErp(email, password);
  if (erpUser) {
    const token = signJwt({ sub: erpUser.id, email: erpUser.email, role: erpUser.role });
    return res.status(200).json({
      success: true,
      data: { user: erpUser, token },
      message: 'Login successful via ERP',
    });
  }

  const demoUsers: Array<UserPayload & { passwordHash: string; salt: string }> = [
    {
      id: '1', email: 'admin@medcollege.edu', full_name: 'Dr. Admin User',
      role: 'admin', employee_id: 'EMP001', department: 'Microbiology',
      ...hashPassword('demo123'),
    },
  ];

  const user = demoUsers.find((u) => u.email === email);
  if (user && verifyPassword(password, user.passwordHash, user.salt)) {
    const { passwordHash: _, salt: __, ...userData } = user;
    const token = signJwt({ sub: userData.id, email: userData.email, role: userData.role });
    return res.status(200).json({
      success: true,
      data: { user: userData, token },
      message: 'Login successful',
    });
  }

  return res.status(401).json({ success: false, error: 'Invalid credentials' });
}
