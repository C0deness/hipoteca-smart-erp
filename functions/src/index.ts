import express, { Request, Response, NextFunction } from 'express';
import { onRequest } from 'firebase-functions/v2/https';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { z } from 'zod';
import { HttpsError } from 'firebase-functions/v2/https';

initializeApp();

// Firebase Admin SDK detecta automáticamente FIRESTORE_EMULATOR_HOST si está configurado
// Si no está configurado, usará Firestore de producción

const app = express();
app.use(express.json());

// Middleware de autenticación (opcional para /health)
async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new HttpsError('unauthenticated', 'Falta token Bearer'));
  }
  const idToken = authHeader.substring('Bearer '.length);
  try {
    const decoded = await getAuth().verifyIdToken(idToken);
    (req as any).user = decoded;
    return next();
  } catch {
    return next(new HttpsError('unauthenticated', 'Token inválido'));
  }
}

// Middleware para validar API Key opcional
function validateApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = process.env.API_KEY || '';
  if (!apiKey) {
    // Si no hay API_KEY configurada, permitir acceso sin autenticación
    return next();
  }

  const authHeader = req.header('Authorization');
  const apiKeyHeader = req.header('X-API-Key');
  
  let providedKey = '';
  if (authHeader && authHeader.startsWith('Bearer ')) {
    providedKey = authHeader.substring('Bearer '.length);
  } else if (apiKeyHeader) {
    providedKey = apiKeyHeader;
  }

  if (!providedKey) {
    // API key no proporcionada, pero no es obligatoria
    return next();
  }

  if (providedKey !== apiKey) {
    return res.status(401).json({ 
      success: false, 
      error: { code: 'invalid_api_key', message: 'API Key inválida' } 
    });
  }

  return next();
}

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true, service: 'api', ts: Date.now() });
});

app.get('/auth/me', requireAuth, (req, res) => {
  const user = (req as any).user;
  res.status(200).json({ uid: user.uid, email: user.email, claims: user });
});

// ---------- Clients CRUD ----------
const clientsSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  notes: z.string().optional(),
});

// ---------- Mortgages CRUD ----------
const mortgageSchema = z.object({
  clientId: z.string().min(1),
  amount: z.number().positive(),
  interestRate: z.number().min(0),
  termMonths: z.number().int().positive(),
  status: z.enum(['PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'CLOSED']).default('PENDING'),
  notes: z.string().optional(),
  startDate: z.number().optional(),
  endDate: z.number().optional(),
});

app.get('/mortgages', requireAuth, async (_req, res, next) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('mortgages').orderBy('createdAt', 'desc').get();
    const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

app.post('/mortgages', requireAuth, async (req, res, next) => {
  try {
    const data = mortgageSchema.parse(req.body);
    const db = getFirestore();
    const doc = await db.collection('mortgages').add({
      ...data,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      userId: (req as any).user.uid,
    });
    const snap = await doc.get();
    res.status(201).json({ id: doc.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.get('/mortgages/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const doc = await db.collection('mortgages').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: { code: 'not_found', message: 'Hipoteca no existe' } });
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    next(err);
  }
});

app.put('/mortgages/:id', requireAuth, async (req, res, next) => {
  try {
    const data = mortgageSchema.partial().parse(req.body);
    const db = getFirestore();
    const ref = db.collection('mortgages').doc(req.params.id);
    await ref.set({ ...data, updatedAt: Date.now() }, { merge: true });
    const snap = await ref.get();
    res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.delete('/mortgages/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    await db.collection('mortgages').doc(req.params.id).delete();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

app.get('/clients', requireAuth, async (_req, res, next) => {
  try {
    const db = getFirestore();
    // Intentar con orderBy, si falla usar get() sin orderBy
    let snapshot;
    try {
      snapshot = await db.collection('clients').orderBy('createdAt', 'desc').get();
    } catch (orderByError: any) {
      // Si falla orderBy (puede ser índice faltante o emulador no disponible), usar get() sin ordenar
      console.warn('orderBy falló, usando get() sin ordenar:', orderByError.message);
      snapshot = await db.collection('clients').get();
    }
    const items = snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() }));
    res.json({ items });
  } catch (err: any) {
    console.error('Error en GET /clients:', err);
    // Si es error de conexión a Firestore, devolver array vacío en lugar de error
    if (err.code === 5 || err.message?.includes('NOT_FOUND') || err.message?.includes('UNAVAILABLE')) {
      console.warn('Firestore no disponible, devolviendo lista vacía');
      return res.json({ items: [] });
    }
    next(err);
  }
});

app.post('/clients', requireAuth, async (req, res, next) => {
  try {
    const data = clientsSchema.parse(req.body);
    const db = getFirestore();
    try {
      const doc = await db.collection('clients').add({
        ...data,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        ownerUid: (req as any).user.uid,
      });
      const snap = await doc.get();
      res.status(201).json({ id: doc.id, ...snap.data() });
    } catch (firestoreError: any) {
      console.error('Firestore error:', firestoreError);
      // Si es error de Firestore no disponible, devolver error más claro
      if (firestoreError.code === 5 || firestoreError.message?.includes('NOT_FOUND') || firestoreError.message?.includes('UNAVAILABLE')) {
        return res.status(503).json({ error: { code: 'service_unavailable', message: 'Firestore no está disponible. Por favor, inicia el emulador de Firestore o verifica la conexión.' } });
      }
      throw firestoreError;
    }
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: { code: 'validation_error', message: 'Datos inválidos', details: err.errors } });
    }
    next(err);
  }
});

app.get('/clients/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const doc = await db.collection('clients').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: { code: 'not_found', message: 'Cliente no existe' } });
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    next(err);
  }
});

app.put('/clients/:id', requireAuth, async (req, res, next) => {
  try {
    const data = clientsSchema.partial().parse(req.body);
    const db = getFirestore();
    const ref = db.collection('clients').doc(req.params.id);
    await ref.set({ ...data, updatedAt: Date.now() }, { merge: true });
    const snap = await ref.get();
    res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.delete('/clients/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    await db.collection('clients').doc(req.params.id).delete();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// ---------- Tasks CRUD ----------
const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  dueDate: z.number().optional(),
  assignedTo: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

app.get('/tasks', requireAuth, async (_req, res, next) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('tasks').orderBy('createdAt', 'desc').get();
    const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

app.post('/tasks', requireAuth, async (req, res, next) => {
  try {
    const data = taskSchema.parse(req.body);
    const db = getFirestore();
    const doc = await db.collection('tasks').add({
      ...data,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      userId: (req as any).user.uid,
    });
    const snap = await doc.get();
    res.status(201).json({ id: doc.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.get('/tasks/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const doc = await db.collection('tasks').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: { code: 'not_found', message: 'Tarea no existe' } });
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    next(err);
  }
});

app.put('/tasks/:id', requireAuth, async (req, res, next) => {
  try {
    const data = taskSchema.partial().parse(req.body);
    const db = getFirestore();
    const ref = db.collection('tasks').doc(req.params.id);
    await ref.set({ ...data, updatedAt: Date.now() }, { merge: true });
    const snap = await ref.get();
    res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.delete('/tasks/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    await db.collection('tasks').doc(req.params.id).delete();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// ---------- Payments CRUD ----------
const paymentSchema = z.object({
  mortgageId: z.string().min(1),
  amount: z.number().positive(),
  paymentDate: z.number(),
  status: z.enum(['PENDING', 'PAID', 'OVERDUE', 'CANCELLED']).default('PENDING'),
  notes: z.string().optional(),
});

app.get('/payments', requireAuth, async (_req, res, next) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('payments').orderBy('paymentDate', 'desc').get();
    const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

app.post('/payments', requireAuth, async (req, res, next) => {
  try {
    const data = paymentSchema.parse(req.body);
    const db = getFirestore();
    const doc = await db.collection('payments').add({
      ...data,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      userId: (req as any).user.uid,
    });
    const snap = await doc.get();
    res.status(201).json({ id: doc.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.get('/payments/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const doc = await db.collection('payments').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: { code: 'not_found', message: 'Pago no existe' } });
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    next(err);
  }
});

app.put('/payments/:id', requireAuth, async (req, res, next) => {
  try {
    const data = paymentSchema.partial().parse(req.body);
    const db = getFirestore();
    const ref = db.collection('payments').doc(req.params.id);
    await ref.set({ ...data, updatedAt: Date.now() }, { merge: true });
    const snap = await ref.get();
    res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.delete('/payments/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    await db.collection('payments').doc(req.params.id).delete();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// ---------- Documents CRUD ----------
const documentSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['INCOME_VERIFICATION', 'BANK_STATEMENTS', 'TAX_RETURNS', 'OTHER']),
  filePath: z.string().optional(),
  fileSize: z.number().optional(),
  mimeType: z.string().optional(),
  clientId: z.string().optional(),
  mortgageId: z.string().optional(),
  isRequired: z.boolean().default(false),
});

app.get('/documents', requireAuth, async (_req, res, next) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('documents').orderBy('createdAt', 'desc').get();
    const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

app.post('/documents', requireAuth, async (req, res, next) => {
  try {
    const data = documentSchema.parse(req.body);
    const db = getFirestore();
    const doc = await db.collection('documents').add({
      ...data,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      userId: (req as any).user.uid,
      isUploaded: !!data.filePath,
    });
    const snap = await doc.get();
    res.status(201).json({ id: doc.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.get('/documents/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const doc = await db.collection('documents').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: { code: 'not_found', message: 'Documento no existe' } });
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    next(err);
  }
});

app.put('/documents/:id', requireAuth, async (req, res, next) => {
  try {
    const data = documentSchema.partial().parse(req.body);
    const db = getFirestore();
    const ref = db.collection('documents').doc(req.params.id);
    await ref.set({ ...data, updatedAt: Date.now() }, { merge: true });
    const snap = await ref.get();
    res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.delete('/documents/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    await db.collection('documents').doc(req.params.id).delete();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// ---------- Notifications CRUD ----------
const notificationSchema = z.object({
  type: z.enum(['INFO', 'SUCCESS', 'WARNING', 'ERROR']),
  title: z.string().min(1),
  message: z.string().min(1),
  userId: z.string().optional(),
});

app.get('/notifications', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const uid = (req as any).user.uid;
    const snapshot = await db.collection('notifications').where('userId', '==', uid).orderBy('createdAt', 'desc').limit(50).get();
    const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

app.post('/notifications', requireAuth, async (req, res, next) => {
  try {
    const data = notificationSchema.parse(req.body);
    const db = getFirestore();
    const doc = await db.collection('notifications').add({
      ...data,
      userId: data.userId || (req as any).user.uid,
      isRead: false,
      createdAt: Date.now(),
    });
    const snap = await doc.get();
    res.status(201).json({ id: doc.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

app.put('/notifications/:id/read', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const ref = db.collection('notifications').doc(req.params.id);
    await ref.update({ isRead: true, updatedAt: Date.now() });
    const snap = await ref.get();
    res.json({ id: snap.id, ...snap.data() });
  } catch (err) {
    next(err);
  }
});

// ---------- Analytics/Stats ----------
app.get('/analytics/stats', requireAuth, async (_req, res, next) => {
  try {
    const db = getFirestore();
    const [clientsSnap, mortgagesSnap, paymentsSnap] = await Promise.all([
      db.collection('clients').get(),
      db.collection('mortgages').get(),
      db.collection('payments').where('status', '==', 'PAID').get(),
    ]);
    const totalLoanAmount = mortgagesSnap.docs.reduce((sum, doc) => {
      const data = doc.data();
      return sum + (data.amount || 0);
    }, 0);
    const totalRevenue = paymentsSnap.docs.reduce((sum, doc) => {
      const data = doc.data();
      return sum + (data.amount || 0);
    }, 0);
    res.json({
      totalClients: clientsSnap.size,
      totalMortgages: mortgagesSnap.size,
      totalLoanAmount,
      totalRevenue,
    });
  } catch (err) {
    next(err);
  }
});

// ---------- Reports ----------
app.get('/reports', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const { startDate, endDate, type } = req.query;
    let query: any = db.collection('mortgages');
    if (startDate && endDate) {
      query = query.where('createdAt', '>=', Number(startDate)).where('createdAt', '<=', Number(endDate));
    }
    const snapshot = await query.get();
    const items = snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// ---------- Settings CRUD ----------
const profileSettingsSchema = z.object({
  username: z.string().min(2).max(30).optional(),
  email: z.string().email().optional(),
  bio: z.string().max(160).min(4).optional(),
  urls: z.array(z.object({ value: z.string().url() })).optional(),
});

const accountSettingsSchema = z.object({
  name: z.string().min(2).max(30).optional(),
  dob: z.number().optional(), // timestamp
  language: z.string().optional(),
});

const appearanceSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  font: z.string().optional(),
});

const notificationsSettingsSchema = z.object({
  type: z.enum(['all', 'mentions', 'none']).optional(),
  mobile: z.boolean().optional(),
  communication_emails: z.boolean().optional(),
  social_emails: z.boolean().optional(),
  marketing_emails: z.boolean().optional(),
  security_emails: z.boolean().optional(),
});

const displaySettingsSchema = z.object({
  items: z.array(z.string()).optional(),
});

// GET todas las configuraciones del usuario
app.get('/settings', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    const uid = (req as any).user.uid;
    const doc = await db.collection('userSettings').doc(uid).get();
    if (!doc.exists) {
      return res.json({ profile: {}, account: {}, appearance: {}, notifications: {}, display: {} });
    }
    const data = doc.data() || {};
    res.json({
      profile: data.profile || {},
      account: data.account || {},
      appearance: data.appearance || {},
      notifications: data.notifications || {},
      display: data.display || {},
    });
  } catch (err) {
    next(err);
  }
});

// GET una sección específica
app.get('/settings/:section', requireAuth, async (req, res, next) => {
  try {
    const { section } = req.params;
    const validSections = ['profile', 'account', 'appearance', 'notifications', 'display'];
    if (!validSections.includes(section)) {
      return res.status(400).json({ error: { code: 'invalid_section', message: 'Sección inválida' } });
    }
    const db = getFirestore();
    const uid = (req as any).user.uid;
    const doc = await db.collection('userSettings').doc(uid).get();
    if (!doc.exists || !doc.data()?.[section]) {
      return res.json({});
    }
    res.json(doc.data()?.[section] || {});
  } catch (err) {
    next(err);
  }
});

// PUT actualizar una sección específica
app.put('/settings/:section', requireAuth, async (req, res, next) => {
  try {
    const { section } = req.params;
    const validSections = ['profile', 'account', 'appearance', 'notifications', 'display'];
    if (!validSections.includes(section)) {
      return res.status(400).json({ error: { code: 'invalid_section', message: 'Sección inválida' } });
    }

    let schema;
    switch (section) {
      case 'profile':
        schema = profileSettingsSchema;
        break;
      case 'account':
        schema = accountSettingsSchema;
        break;
      case 'appearance':
        schema = appearanceSettingsSchema;
        break;
      case 'notifications':
        schema = notificationsSettingsSchema;
        break;
      case 'display':
        schema = displaySettingsSchema;
        break;
      default:
        return res.status(400).json({ error: { code: 'invalid_section', message: 'Sección inválida' } });
    }

    const data = schema.parse(req.body);
    const db = getFirestore();
    const uid = (req as any).user.uid;
    const userSettingsRef = db.collection('userSettings').doc(uid);

    // Obtener datos existentes o crear nuevo
    const existingDoc = await userSettingsRef.get();
    const existingData = existingDoc.exists ? existingDoc.data() || {} : {};

    // Actualizar solo la sección específica
    await userSettingsRef.set({
      ...existingData,
      [section]: {
        ...existingData[section],
        ...data,
        updatedAt: Date.now(),
      },
      userId: uid,
      updatedAt: Date.now(),
    }, { merge: true });

    const updatedDoc = await userSettingsRef.get();
    res.json(updatedDoc.data()?.[section] || {});
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: { code: 'validation_error', message: 'Datos inválidos', details: err.errors } });
    }
    next(err);
  }
});

// ---------- Leads CRUD ----------
const leadSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  company: z.string().optional(),
  position: z.string().optional(),
  source: z.string().optional(),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  score: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
  lastContact: z.number().optional(),
  nextFollowUp: z.number().optional(),
});

app.get('/leads', requireAuth, async (_req, res, next) => {
  try {
    const db = getFirestore();
    const snapshot = await db.collection('leads').orderBy('createdAt', 'desc').get().catch(() => db.collection('leads').get());
    const items = snapshot.docs.map((d: any) => ({ 
      id: d.id, 
      ...d.data(),
      lastContact: d.data().lastContact ? new Date(d.data().lastContact).toISOString() : null,
      nextFollowUp: d.data().nextFollowUp ? new Date(d.data().nextFollowUp).toISOString() : null,
      createdAt: d.data().createdAt ? new Date(d.data().createdAt).toISOString() : null,
      updatedAt: d.data().updatedAt ? new Date(d.data().updatedAt).toISOString() : null,
    }));
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

app.post('/leads', requireAuth, async (req, res, next) => {
  try {
    const data = leadSchema.parse(req.body);
    const db = getFirestore();
    const doc = await db.collection('leads').add({
      ...data,
      score: data.score || 0,
      status: data.status || 'NEW',
      priority: data.priority || 'MEDIUM',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      ownerUid: (req as any).user.uid,
    });
    const snap = await doc.get();
    res.status(201).json({ id: doc.id, ...snap.data() });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: { code: 'validation_error', message: 'Datos inválidos', details: err.errors } });
    }
    next(err);
  }
});

app.put('/leads/:id', requireAuth, async (req, res, next) => {
  try {
    const data = leadSchema.partial().parse(req.body);
    const db = getFirestore();
    const ref = db.collection('leads').doc(req.params.id);
    await ref.set({ ...data, updatedAt: Date.now() }, { merge: true });
    const snap = await ref.get();
    res.json({ id: snap.id, ...snap.data() });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: { code: 'validation_error', message: 'Datos inválidos', details: err.errors } });
    }
    next(err);
  }
});

app.delete('/leads/:id', requireAuth, async (req, res, next) => {
  try {
    const db = getFirestore();
    await db.collection('leads').doc(req.params.id).delete();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// ---------- Export/Import ----------
app.post('/export/:entity', requireAuth, async (req, res, next) => {
  try {
    const { entity } = req.params;
    const { format = 'json', ids } = req.body;
    const db = getFirestore();
    
    let collection = entity;
    if (entity === 'clients') collection = 'clients';
    else if (entity === 'leads') collection = 'leads';
    else if (entity === 'mortgages') collection = 'mortgages';
    else if (entity === 'payments') collection = 'payments';
    else return res.status(400).json({ error: { code: 'invalid_entity', message: 'Entidad inválida' } });

    let snapshot;
    if (ids && Array.isArray(ids) && ids.length > 0) {
      snapshot = await Promise.all(ids.map((id: string) => db.collection(collection).doc(id).get()));
    } else {
      snapshot = await db.collection(collection).get();
    }

    const items = Array.isArray(snapshot) 
      ? snapshot.map((d: any) => (d.exists ? { id: d.id, ...d.data() } : null)).filter(Boolean)
      : snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() }));

    if (format === 'json') {
      res.json({ items });
    } else if (format === 'csv') {
      const Papa = (await import('papaparse')).default;
      const csv = Papa.unparse(items);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${entity}-export.csv"`);
      res.send(csv);
    } else if (format === 'excel' || format === 'xlsx') {
      const ExcelJS = (await import('exceljs')).default;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet(entity);
      
      if (items.length > 0) {
        const headers = Object.keys(items[0]);
        worksheet.columns = headers.map(h => ({ header: h, key: h }));
        items.forEach((item: any) => worksheet.addRow(item));
      }
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${entity}-export.xlsx"`);
      await workbook.xlsx.write(res);
      res.end();
    } else {
      res.status(400).json({ error: { code: 'invalid_format', message: 'Formato inválido' } });
    }
  } catch (err) {
    next(err);
  }
});

app.post('/import/:entity', requireAuth, async (req, res, next) => {
  try {
    const { entity } = req.params;
    const { data: importData, format = 'json' } = req.body;
    const db = getFirestore();
    
    let collection = entity;
    if (entity === 'clients') collection = 'clients';
    else if (entity === 'leads') collection = 'leads';
    else return res.status(400).json({ error: { code: 'invalid_entity', message: 'Entidad inválida' } });

    let items: any[] = [];
    if (format === 'json') {
      items = Array.isArray(importData) ? importData : [importData];
    } else if (format === 'csv') {
      const Papa = (await import('papaparse')).default;
      const parsed = Papa.parse(importData, { header: true });
      items = parsed.data as any[];
    }

    const batch = db.batch();
    const created = [];
    for (const item of items) {
      const { id, ...data } = item;
      const ref = db.collection(collection).doc();
      batch.set(ref, {
        ...data,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        ownerUid: (req as any).user.uid,
      });
      created.push({ id: ref.id, ...data });
    }
    await batch.commit();

    res.json({ items: created, count: created.length });
  } catch (err) {
    next(err);
  }
});

app.post('/reports/pdf', requireAuth, async (req, res, next) => {
  try {
    const { type, data } = req.body;
    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({ margin: 50 });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte-${type}.pdf"`);
    
    doc.pipe(res);
    
    // Título
    doc.fontSize(20).text(`Reporte: ${type}`, { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generado: ${new Date().toLocaleString('es-ES')}`, { align: 'center' });
    doc.moveDown(2);
    
    // Contenido básico
    if (data && typeof data === 'object') {
      doc.fontSize(14).text('Datos del Reporte:', { underline: true });
      doc.moveDown();
      doc.fontSize(10).text(JSON.stringify(data, null, 2));
    } else {
      doc.fontSize(12).text(`Reporte de ${type} generado exitosamente.`);
      doc.moveDown();
      doc.text('Este es un reporte básico. Personaliza según tus necesidades.');
    }
    
    doc.end();
  } catch (err) {
    next(err);
  }
});

// ---------- Public API Endpoints (con validación opcional de API Key) ----------

// Schema para colaboradores
const collaboratorSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  role: z.string().optional(),
  department: z.string().optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'PENDING']).optional(),
  notes: z.string().optional(),
});

// POST /api/leads - Endpoint público con API Key opcional
app.post('/api/leads', validateApiKey, async (req, res, next) => {
  try {
    const data = leadSchema.parse(req.body);
    const db = getFirestore();
    
    if (!db) {
      return res.status(503).json({ 
        success: false, 
        error: { code: 'service_unavailable', message: 'Firestore no está disponible' } 
      });
    }
    
    const doc = await db.collection('leads').add({
      ...data,
      score: data.score || 0,
      status: data.status || 'NEW',
      priority: data.priority || 'MEDIUM',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      // ownerUid puede quedar undefined si no hay autenticación
      source: 'API',
    });
    
    const snap = await doc.get();
    const leadData = { id: doc.id, ...snap.data() };
    
    res.status(201).json({
      success: true,
      data: leadData,
      message: 'Lead creado exitosamente',
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ 
        success: false,
        error: { code: 'validation_error', message: 'Datos inválidos', details: err.errors } 
      });
    }
    next(err);
  }
});

// POST /api/collaborators - Endpoint público con API Key opcional
app.post('/api/collaborators', validateApiKey, async (req, res, next) => {
  try {
    const data = collaboratorSchema.parse(req.body);
    const db = getFirestore();
    
    if (!db) {
      return res.status(503).json({ 
        success: false, 
        error: { code: 'service_unavailable', message: 'Firestore no está disponible' } 
      });
    }
    
    const doc = await db.collection('collaborators').add({
      ...data,
      status: data.status || 'ACTIVE',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      source: 'API',
    });
    
    const snap = await doc.get();
    const collaboratorData = { id: doc.id, ...snap.data() };
    
    res.status(201).json({
      success: true,
      data: collaboratorData,
      message: 'Colaborador creado exitosamente',
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ 
        success: false,
        error: { code: 'validation_error', message: 'Datos inválidos', details: err.errors } 
      });
    }
    next(err);
  }
});

// Manejo de errores uniforme
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const code = err.code || 'internal';
  const status = code === 'unauthenticated' ? 401 : 500;
  res.status(status).json({ error: { code, message: err.message || 'Error interno' } });
});

export const api = onRequest({ region: 'europe-west1' }, app);
