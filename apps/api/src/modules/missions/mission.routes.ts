import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../prisma';
import { requireAuth } from '../../middleware/auth';

export const router = Router();

router.use(requireAuth);

const upsert = z.object({
  mission_id: z.number().int().optional(),
  employee_id: z.number().int(),
  coordinate_id: z.string().nullable().optional(),     // Char(36) in DB
  service_id: z.number().int().nullable().optional(),
  travel_report_id: z.string().nullable().optional(),
  date: z.coerce.date(),
  start: z.coerce.date().optional(),                   // DB uses TIME; ok for now
  end: z.coerce.date().optional(),
  address: z.string().nullable().optional(),
  original_address: z.string().nullable().optional(),
  postal: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  customer_number: z.string().nullable().optional(),
});

// GET /api/missions
router.get('/', async (req, res) => {
  const employeeId = req.query.employeeId ? Number(req.query.employeeId) : undefined;
  const where = employeeId ? { employee_id: employeeId } : {};

  // 1) Fetch missions with "safe" includes
  const missions = await prisma.missions.findMany({
    where,
    include: {
      employee: true,
      service: true,
      // report: true,  // ❌ removed – this pulls in travel_reports with a BLOB (`route`)
    },
    orderBy: { date: 'desc' },
  });

  // 2) Collect coordinate_ids
  const ids = Array.from(
    new Set(
      missions
        .map((m) => m.coordinate_id)
        .filter((id): id is string => Boolean(id)),
    ),
  );

  // 3) Fetch coordinates in one go
  let coordById: Record<string, any> = {};
  if (ids.length) {
    const coords = await prisma.coordinates.findMany({
      where: { id: { in: ids } },
    });
    coordById = Object.fromEntries(coords.map((c) => [c.id, c]));
  }

  // 4) Attach coordinate onto each mission
  const result = missions.map((m) => ({
    ...m,
    coordinate: m.coordinate_id ? coordById[m.coordinate_id] ?? null : null,
  }));

  res.json(result);
});

// POST /api/missions
router.post('/', async (req, res) => {
  const data = upsert.parse(req.body);
  const created = await prisma.missions.create({ data });
  res.status(201).json(created);
});

// PUT /api/missions/:id
router.put('/:id', async (req, res) => {
  const id = String(req.params.id);
  const data = upsert.parse(req.body);
  const updated = await prisma.missions.update({
    where: { id },
    data,
  });
  res.json(updated);
});
