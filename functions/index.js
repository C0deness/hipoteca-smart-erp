/**
 * Firebase Functions - Backend Hipoteca Smart ERP
 * Adaptación del servidor Express para Firebase Functions
 */

import express from 'express';
import cors from 'cors';
import { onRequest } from 'firebase-functions/v2/https';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import jwt from 'jsonwebtoken';

// Inicializar Firebase Admin (se inicializa automáticamente en Functions)
let db;
try {
  initializeApp();
  db = getFirestore();
  console.log('✓ Firebase Admin inicializado');
} catch (error) {
  console.warn('⚠ Firebase Admin ya inicializado o error:', error.message);
  db = getFirestore();
}

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';

// Configurar CORS - permite todos los orígenes
const corsOptions = {
  origin: true, // En Firebase Functions, permitir todos los orígenes
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json());

// Almacenamiento en memoria para desarrollo (usar Firestore en producción)
const dataStore = {
  clients: [],
  mortgages: [],
  tasks: [],
  payments: [],
  documents: [],
  notifications: [],
};

// Helper para usar Firestore si está disponible
async function getCollection(collectionName) {
  try {
    const snapshot = await db.collection(collectionName).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.warn(`⚠ Firestore no disponible para ${collectionName}, usando memoria`);
    return dataStore[collectionName] || [];
  }
}

// Función para generar ID de cliente de 6 dígitos único
async function generateClientId() {
  let clientId;
  let attempts = 0;
  const maxAttempts = 1000;
  
  try {
    // Intentar con Firestore
    if (db) {
      do {
        // Generar un número aleatorio de 6 dígitos (100000-999999)
        clientId = Math.floor(100000 + Math.random() * 900000).toString();
        attempts++;
        
        // Verificar si ya existe en Firestore
        const snapshot = await db.collection('clients').where('id', '==', clientId).limit(1).get();
        
        if (snapshot.empty) {
          return clientId;
        }
        
        // Si hay muchos intentos, usar timestamp truncado como fallback
        if (attempts >= maxAttempts) {
          const timestamp = Date.now().toString();
          clientId = timestamp.slice(-6);
          
          const fallbackSnapshot = await db.collection('clients').where('id', '==', clientId).limit(1).get();
          if (fallbackSnapshot.empty) {
            return clientId;
          }
          clientId = timestamp.slice(-5) + Math.floor(Math.random() * 10);
          return clientId;
        }
      } while (attempts < maxAttempts);
    }
  } catch (error) {
    console.warn('Error verificando ID en Firestore, usando memoria:', error);
  }
  
  // Fallback: verificar en memoria
  do {
    clientId = Math.floor(100000 + Math.random() * 900000).toString();
    const exists = dataStore.clients?.some(client => client.id === clientId);
    if (!exists) {
      return clientId;
    }
    attempts++;
    if (attempts >= maxAttempts) {
      return Date.now().toString().slice(-6);
    }
  } while (attempts < maxAttempts);
  
  return Date.now().toString().slice(-6);
}

async function saveToCollection(collectionName, data) {
  try {
    // Si es una colección de clients, generar ID de 6 dígitos
    if (collectionName === 'clients' && !data.id) {
      data.id = await generateClientId();
    }
    
    const docRef = await db.collection(collectionName).add(data);
    return { id: docRef.id, ...data };
  } catch (error) {
    console.warn(`⚠ Firestore no disponible, usando memoria`);
    const newItem = { 
      id: collectionName === 'clients' 
        ? Math.floor(100000 + Math.random() * 900000).toString()
        : Date.now().toString(), 
      ...data 
    };
    if (!dataStore[collectionName]) dataStore[collectionName] = [];
    dataStore[collectionName].push(newItem);
    return newItem;
  }
}

// Middleware de autenticación
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: { message: 'No autorizado', code: 'UNAUTHORIZED' } });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(401).json({ error: { message: 'Token inválido', code: 'INVALID_TOKEN' } });
    }
    req.user = user;
    next();
  });
}

// Health check
app.get('/health', (req, res) => {
  res.json({ ok: true, service: 'hipoteca-smart-api', ts: Date.now(), environment: 'firebase-functions' });
});

// Autenticación
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (email === 'admin@hipoteca.com' && password === 'admin123') {
    const token = jwt.sign(
      { email, name: 'Administrador', role: 'ADMIN' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ token, user: { email, name: 'Administrador', role: 'ADMIN' } });
  } else {
    res.status(401).json({ error: { message: 'Credenciales incorrectas', code: 'INVALID_CREDENTIALS' } });
  }
});

app.get('/auth/me', authenticateToken, (req, res) => {
  res.json({ email: req.user.email, name: req.user.name, role: req.user.role });
});

// Clientes
app.get('/clients', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('clients');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/clients', authenticateToken, async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const newClient = await saveToCollection('clients', data);
    res.json(newClient);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/clients/:id', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('clients');
    const client = items.find(c => c.id === req.params.id);
    if (!client) {
      return res.status(404).json({ error: { message: 'Cliente no encontrado' } });
    }
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/clients/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('clients').doc(req.params.id).update({
        ...req.body,
        updatedAt: new Date().toISOString(),
      });
      const doc = await db.collection('clients').doc(req.params.id).get();
      res.json({ id: doc.id, ...doc.data() });
    } else {
      const index = dataStore.clients.findIndex(c => c.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: { message: 'Cliente no encontrado' } });
      }
      dataStore.clients[index] = {
        ...dataStore.clients[index],
        ...req.body,
        updatedAt: new Date().toISOString(),
      };
      res.json(dataStore.clients[index]);
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/clients/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('clients').doc(req.params.id).delete();
      res.json({ success: true });
    } else {
      const index = dataStore.clients.findIndex(c => c.id === req.params.id);
      if (index === -1) {
        return res.status(404).json({ error: { message: 'Cliente no encontrado' } });
      }
      dataStore.clients.splice(index, 1);
      res.json({ success: true });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Mortgages
app.get('/mortgages', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('mortgages');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/mortgages', authenticateToken, async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const newItem = await saveToCollection('mortgages', data);
    res.json(newItem);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/mortgages/:id', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('mortgages');
    const item = items.find(m => m.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: { message: 'Hipoteca no encontrada' } });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/mortgages/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('mortgages').doc(req.params.id).update({
        ...req.body,
        updatedAt: new Date().toISOString(),
      });
      const doc = await db.collection('mortgages').doc(req.params.id).get();
      res.json({ id: doc.id, ...doc.data() });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/mortgages/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('mortgages').doc(req.params.id).delete();
      res.json({ success: true });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Tasks
app.get('/tasks', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('tasks');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/tasks', authenticateToken, async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const newItem = await saveToCollection('tasks', data);
    res.json(newItem);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/tasks/:id', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('tasks');
    const item = items.find(t => t.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: { message: 'Tarea no encontrada' } });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/tasks/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('tasks').doc(req.params.id).update({
        ...req.body,
        updatedAt: new Date().toISOString(),
      });
      const doc = await db.collection('tasks').doc(req.params.id).get();
      res.json({ id: doc.id, ...doc.data() });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/tasks/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('tasks').doc(req.params.id).delete();
      res.json({ success: true });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Payments
app.get('/payments', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('payments');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/payments', authenticateToken, async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
    };
    const newItem = await saveToCollection('payments', data);
    res.json(newItem);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/payments/:id', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('payments');
    const item = items.find(p => p.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: { message: 'Pago no encontrado' } });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/payments/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('payments').doc(req.params.id).update(req.body);
      const doc = await db.collection('payments').doc(req.params.id).get();
      res.json({ id: doc.id, ...doc.data() });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/payments/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('payments').doc(req.params.id).delete();
      res.json({ success: true });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Documents
app.get('/documents', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('documents');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/documents', authenticateToken, async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const newItem = await saveToCollection('documents', data);
    res.json(newItem);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/documents/:id', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('documents');
    const item = items.find(d => d.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: { message: 'Documento no encontrado' } });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/documents/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('documents').doc(req.params.id).update({
        ...req.body,
        updatedAt: new Date().toISOString(),
      });
      const doc = await db.collection('documents').doc(req.params.id).get();
      res.json({ id: doc.id, ...doc.data() });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/documents/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('documents').doc(req.params.id).delete();
      res.json({ success: true });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Notifications
app.get('/notifications', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('notifications');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/notifications', authenticateToken, async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
    };
    const newItem = await saveToCollection('notifications', data);
    res.json(newItem);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('notifications').doc(req.params.id).update({ read: true });
      res.json({ success: true });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Analytics
app.get('/analytics/stats', authenticateToken, async (req, res) => {
  try {
    const clients = await getCollection('clients');
    const mortgages = await getCollection('mortgages');
    const tasks = await getCollection('tasks');
    res.json({
      totalClients: clients.length,
      totalMortgages: mortgages.length,
      totalTasks: tasks.length,
    });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Settings
app.get('/settings', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('settings');
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/settings/:section', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('settings');
    const setting = items.find(s => s.section === req.params.section);
    if (!setting) {
      return res.json({});
    }
    res.json(setting);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/settings/:section', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('settings').doc(req.params.section).set({
        section: req.params.section,
        ...req.body,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
      res.json({ success: true });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Leads
app.get('/leads', authenticateToken, async (req, res) => {
  try {
    const items = await getCollection('leads');
    res.json({ items });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/leads', authenticateToken, async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
    };
    const newItem = await saveToCollection('leads', data);
    res.json(newItem);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/leads/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('leads').doc(req.params.id).update({
        ...req.body,
        updatedAt: new Date().toISOString(),
      });
      const doc = await db.collection('leads').doc(req.params.id).get();
      res.json({ id: doc.id, ...doc.data() });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/leads/:id', authenticateToken, async (req, res) => {
  try {
    if (db) {
      await db.collection('leads').doc(req.params.id).delete();
      res.json({ success: true });
    } else {
      res.status(500).json({ error: { message: 'Firestore no disponible' } });
    }
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Reports
app.get('/reports', authenticateToken, async (req, res) => {
  try {
    res.json({ items: [] }); // Placeholder
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/reports/pdf', authenticateToken, async (req, res) => {
  try {
    res.status(501).json({ error: { message: 'Generación de PDF no implementada aún' } });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Exportar la función como Firebase Function
export const api = onRequest(
  {
    region: 'europe-west1',
    cors: true,
  },
  app
);

