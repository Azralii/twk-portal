import { Router } from 'express';
import { z } from 'zod';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { prisma } from '../../prisma';

export const router = Router();

const creds = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

// Funktion för att signera JWT-tokens
function signTokens(userId: number): { access: string, refresh: string } {
  const access = jwt.sign(
    { sub: userId.toString() },  // Omvandla userId till string för payload
    process.env.JWT_ACCESS_SECRET as string, // Din hemliga nyckel för access-token
    { expiresIn: process.env.JWT_ACCESS_TTL || '15m' } // Tiden för access-token (default 15m)
  );

  const refresh = jwt.sign(
    { sub: userId.toString() },  // Omvandla userId till string för payload
    process.env.JWT_REFRESH_SECRET as string, // Din hemliga nyckel för refresh-token
    { expiresIn: process.env.JWT_REFRESH_TTL || '30d' } // Tiden för refresh-token (default 30d)
  );

  return { access, refresh };
}

// POST /register för användarregistrering
router.post('/register', async (req, res) => {
  try {
    const { email, password } = creds.parse(req.body);  // Validera användardata
    const hashed = await bcrypt.hash(password, 10);  // Hasha lösenordet

    // Skapa användaren i databasen
    const user = await prisma.users.create({
      data: {
        username: email,
        password: hashed,
        name: email.split('@')[0],
        role: 'user',
      },
    });

    const tokens = signTokens(user.id);  // Generera tokens för användaren

    res.json({
      user: { id: user.id, username: user.username, name: user.name, role: user.role },
      tokens,
    });
  } catch (error) {
    res.status(400).json({ error: 'Something went wrong during registration.' });
  }
});

// POST /login för användarinloggning
router.post('/login', async (req, res) => {
  try {
    const { email, password } = creds.parse(req.body);  // Validera användardata
    const user = await prisma.users.findUnique({
      where: { username: email },  // Hämta användaren från databasen
    });

    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password);  // Jämför lösenordet
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const tokens = signTokens(user.id);  // Generera tokens för användaren
    res.json({
      user: { id: user.id, username: user.username, name: user.name, role: user.role },
      tokens,
    });
  } catch (error) {
    res.status(400).json({ error: 'Something went wrong during login.' });
  }
});

// POST /refresh för att förnya access-token med en giltig refresh-token
router.post('/refresh', async (req, res) => {
  try {
    const { token } = req.body ?? {};
    if (!token) return res.status(400).json({ error: 'Missing token' });

    // Verifiera refresh-token
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET!) as jwt.JwtPayload;

    // Kontrollera att 'sub' finns och är en string
    if (!payload.sub || typeof payload.sub !== 'string') {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    // Omvandla sub till number om det är en string
    const userId = Number(payload.sub);

    // Kontrollera om konverteringen var korrekt
    if (isNaN(userId)) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    // Generera nya tokens
    const { access, refresh } = signTokens(userId);
    res.json({ access, refresh });
  } catch (error) {
    res.status(401).json({ error: 'Invalid refresh token' });
  }
});
