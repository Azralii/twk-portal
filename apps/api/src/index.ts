import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pino from 'pino';

import { router as auth } from './modules/auth/auth.routes';
import { router as employees } from './modules/employees/employee.routes';
import { router as missions } from './modules/missions/mission.routes';
import { router as reports } from './modules/travel-reports/report.routes';

const app = express();
const log = pino();

console.log('DATABASE_URL:', process.env.DATABASE_URL);  // För att verifiera att variablerna är laddade

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', auth);
app.use('/api/employees', employees);
app.use('/api/missions', missions);
app.use('/api/reports', reports);

const port = Number(process.env.PORT) || 4000;
app.listen(port, () => {
  log.info({ port }, 'API listening');
});
