import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../prisma';
import { requireAuth } from '../../middleware/auth';

export const router = Router();
router.use(requireAuth);

const upsert = z.object({
  date: z.coerce.date(),
  employee_id: z.number().int(),
  route: z.string().optional(),
  distance: z.number().int().optional(),
  longest_distance: z.number().int().optional(),
  compensation: z.coerce.number().optional(),
  duration: z.number().int().optional(),
  incomplete: z.boolean().optional(),
  origin: z.string().optional(),
  start_origin: z.string().optional(),
  end_origin: z.string().optional(),
  between_distance: z.number().int().optional(),
  end_distance: z.number().int().optional()
});

router.get('/', async (req, res) => {
  const employeeId = req.query.employeeId ? Number(req.query.employeeId) : undefined;
  const where = employeeId ? { employee_id: employeeId } : {};
  const data = await prisma.travel_reports.findMany({
    where,
    include: { employee: true, missions: true },
    orderBy: { date: 'desc' }
  });
  res.json(data);
});

router.post('/', async (req, res) => {
  const data = upsert.parse(req.body);
  const created = await prisma.travel_reports.create({ data });
  res.status(201).json(created);
});