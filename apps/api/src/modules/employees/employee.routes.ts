import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../prisma';
import { requireAuth } from '../../middleware/auth';

export const router = Router();
router.use(requireAuth);

const upsert = z.object({
  employee_number: z.string().optional(),
  full_name: z.string().optional(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  address: z.string().optional(),
  original_address: z.string().optional(),
  postal: z.string().optional(),
  city: z.string().optional(),
  coordinate_id: z.number().int().nullable().optional()
});

router.get('/', async (_req, res) => {
  const data = await prisma.employees.findMany({
    orderBy: { id: 'asc' }
  });
  res.json(data);
});

router.post('/', async (req, res) => {
  const data = upsert.parse(req.body);
  const created = await prisma.employees.create({ data });
  res.status(201).json(created);
});

router.put('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const data = upsert.parse(req.body);
  const updated = await prisma.employees.update({
    where: { id },
    data
  });
  res.json(updated);
});