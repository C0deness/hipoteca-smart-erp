/**
 * Backend para Hipoteca Smart ERP
 * Usa MongoDB Atlas como base de datos
 */

import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import connectDB from './db.js';
import { Client } from './models/Client.js';
import { Mortgage } from './models/Mortgage.js';
import { Task } from './models/Task.js';
import { Payment } from './models/Payment.js';
import { Document } from './models/Document.js';
import { Notification } from './models/Notification.js';
import { Setting } from './models/Setting.js';
import { Lead } from './models/Lead.js';
import { Team } from './models/Team.js';
import { User } from './models/User.js';
import { KanbanItem } from './models/KanbanItem.js';

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';

// Conectar a MongoDB
connectDB().catch((error) => {
  console.error('❌ Error conectando a MongoDB:', error.message);
  console.error('💡 Verifica que MONGODB_URI esté configurado en backend/.env');
  console.error('💡 Verifica que la IP de tu servidor esté en la whitelist de MongoDB Atlas');
  // No detener el servidor, pero registrar el error
});

// Verificar que los modelos estén cargados correctamente
mongoose.connection.on('connected', () => {
  console.log('✓ MongoDB conectado - modelos disponibles');
  console.log('  - User:', mongoose.models.User ? '✓' : '✗');
  console.log('  - Client:', mongoose.models.Client ? '✓' : '✗');
  console.log('  - Mortgage:', mongoose.models.Mortgage ? '✓' : '✗');
  console.log('  - Task:', mongoose.models.Task ? '✓' : '✗');
  console.log('  - Payment:', mongoose.models.Payment ? '✓' : '✗');
  console.log('  - Document:', mongoose.models.Document ? '✓' : '✗');
  console.log('  - Notification:', mongoose.models.Notification ? '✓' : '✗');
  console.log('  - Setting:', mongoose.models.Setting ? '✓' : '✗');
  console.log('  - Lead:', mongoose.models.Lead ? '✓' : '✗');
  console.log('  - Team:', mongoose.models.Team ? '✓' : '✗');
  console.log('  - KanbanItem:', mongoose.models.KanbanItem ? '✓' : '✗');
  console.log(`✓ Base de datos: ${mongoose.connection.name}`);
  console.log(`✓ Colecciones: ${Object.keys(mongoose.connection.collections).join(', ')}`);
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Error de MongoDB:', err);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠ MongoDB desconectado');
  // Intentar reconectar
  setTimeout(() => {
    if (mongoose.connection.readyState === 0) {
      console.log('🔄 Intentando reconectar a MongoDB...');
      connectDB().catch(console.error);
    }
  }, 5000);
});

// Configurar CORS - permite todos los orígenes en desarrollo
const corsOptions = {
  origin: (origin, callback) => {
    // En desarrollo, permitir todos los orígenes
    if (process.env.NODE_ENV !== 'production' || !origin) {
      callback(null, true);
    } else {
      // En producción, especificar orígenes permitidos
      const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.use(express.json());

// MongoDB se usa en lugar de almacenamiento en memoria

// Función para generar ID de cliente de 6 dígitos único
async function generateClientId() {
  let clientId;
  let attempts = 0;
  const maxAttempts = 1000;
  
  do {
    // Generar un número aleatorio de 6 dígitos (100000-999999)
    clientId = Math.floor(100000 + Math.random() * 900000).toString();
    attempts++;
    
    // Verificar si ya existe en MongoDB
    const exists = await Client.findOne({ id: clientId });
    
    if (!exists) {
      return clientId;
    }
    
    // Si hay muchos intentos, usar timestamp truncado como fallback
    if (attempts >= maxAttempts) {
      // Tomar los últimos 6 dígitos del timestamp
      const timestamp = Date.now().toString();
      clientId = timestamp.slice(-6);
      
      // Si aún existe, añadir un dígito más
      const stillExists = await Client.findOne({ id: clientId });
      if (stillExists) {
        clientId = timestamp.slice(-5) + Math.floor(Math.random() * 10);
      }
      return clientId;
    }
  } while (attempts < maxAttempts);
  
  // Fallback final
  return Date.now().toString().slice(-6);
}

// Función auxiliar para generar IDs únicos
function generateId() {
  return Date.now().toString();
}

// Middleware de autenticación simple
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: { message: 'No autorizado', code: 'UNAUTHORIZED' } });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      console.error('Error verificando token:', err.message);
      return res.status(401).json({ error: { message: 'Token inválido. Por favor, inicia sesión nuevamente.', code: 'INVALID_TOKEN' } });
    }
    // Guardar información del usuario decodificado del token
    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role
    };
    next();
  });
}

// Health check (debe estar antes de las rutas protegidas)
app.get('/health', (req, res) => {
  res.json({ 
    ok: true, 
    service: 'hipoteca-smart-backend',
    ts: Date.now(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Autenticación
app.post('/auth/register', async (req, res) => {
  try {
    // Verificar conexión a MongoDB
    if (mongoose.connection.readyState !== 1) {
      console.error('MongoDB no está conectado. Estado:', mongoose.connection.readyState);
      return res.status(503).json({ 
        error: { message: 'Base de datos no disponible. Por favor, verifica la conexión a MongoDB.' } 
      });
    }

    // Verificar que el modelo existe
    if (!User) {
      console.error('Modelo User no está disponible');
      return res.status(500).json({ 
        error: { message: 'Error de configuración del modelo de usuarios' } 
      });
    }

    const { email, password, name, role } = req.body;

    // Validaciones
    if (!email || !password || !name) {
      return res.status(400).json({ 
        error: { message: 'Email, contraseña y nombre son requeridos' } 
      });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        error: { message: 'Email inválido' } 
      });
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      return res.status(400).json({ 
        error: { message: 'La contraseña debe tener al menos 6 caracteres' } 
      });
    }

    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ 
        error: { message: 'El email ya está registrado' } 
      });
    }

    // Crear nuevo usuario
    const newUser = new User({
      id: generateId(),
      email: email.toLowerCase(),
      password: password, // El hash se hace automáticamente en el pre-save hook
      name: name,
      role: role || 'USER',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await newUser.save();

    // Generar token
    const userData = newUser.toJSON();
    const token = jwt.sign(
      { id: userData.id, email: userData.email, name: userData.name, role: userData.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({ 
      token, 
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        role: userData.role,
        avatar: userData.avatar,
      }
    });
  } catch (error) {
    console.error('Error registrando usuario:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    if (error.stack) {
      console.error('Error stack:', error.stack);
    }
    res.status(500).json({ 
      error: { 
        message: error.message || 'Error al registrar usuario',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      } 
    });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        error: { message: 'Email y contraseña son requeridos' } 
      });
    }

    // Buscar usuario en MongoDB
    const user = await User.findOne({ email: email.toLowerCase(), isActive: true });
    
    if (!user) {
      return res.status(401).json({ 
        error: { message: 'Credenciales incorrectas', code: 'INVALID_CREDENTIALS' } 
      });
    }

    // Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: { message: 'Credenciales incorrectas', code: 'INVALID_CREDENTIALS' } 
      });
    }

    // Actualizar último login
    user.lastLogin = new Date();
    await user.save();

    // Generar token
    const userData = user.toJSON();
    const token = jwt.sign(
      { id: userData.id, email: userData.email, name: userData.name, role: userData.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ 
      token, 
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        role: userData.role,
        avatar: userData.avatar,
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/auth/me', authenticateToken, async (req, res) => {
  try {
    // Buscar usuario actualizado en la base de datos
    const user = await User.findOne({ id: req.user.id });
    
    if (!user) {
      return res.status(404).json({ error: { message: 'Usuario no encontrado' } });
    }

    const userData = user.toJSON();
    res.json({
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      avatar: userData.avatar,
      phone: userData.phone,
      department: userData.department,
    });
  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// Clientes
app.get('/clients', authenticateToken, async (req, res) => {
  try {
    const clients = await Client.find({}).sort({ createdAt: -1 });
    res.json({ items: clients });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/clients', authenticateToken, async (req, res) => {
  try {
    const clientId = await generateClientId();
    const newClient = new Client({
      id: clientId,
      ...req.body,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await newClient.save();
    res.json(newClient);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/clients/:id', authenticateToken, async (req, res) => {
  try {
    const client = await Client.findOne({ id: req.params.id });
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
    const client = await Client.findOneAndUpdate(
      { id: req.params.id },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!client) {
      return res.status(404).json({ error: { message: 'Cliente no encontrado' } });
    }
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/clients/:id', authenticateToken, async (req, res) => {
  try {
    const result = await Client.findOneAndDelete({ id: req.params.id });
    if (!result) {
      return res.status(404).json({ error: { message: 'Cliente no encontrado' } });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Mortgages
app.get('/mortgages', authenticateToken, async (req, res) => {
  try {
    const mortgages = await Mortgage.find({}).sort({ createdAt: -1 });
    res.json({ items: mortgages });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/mortgages', authenticateToken, async (req, res) => {
  try {
    const newMortgage = new Mortgage({
      id: generateId(),
      ...req.body,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await newMortgage.save();
    res.json(newMortgage);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/mortgages/:id', authenticateToken, async (req, res) => {
  try {
    const mortgage = await Mortgage.findOne({ id: req.params.id });
    if (!mortgage) {
      return res.status(404).json({ error: { message: 'Hipoteca no encontrada' } });
    }
    res.json(mortgage);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/mortgages/:id', authenticateToken, async (req, res) => {
  try {
    const mortgage = await Mortgage.findOneAndUpdate(
      { id: req.params.id },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!mortgage) {
      return res.status(404).json({ error: { message: 'Hipoteca no encontrada' } });
    }
    res.json(mortgage);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/mortgages/:id', authenticateToken, async (req, res) => {
  try {
    const result = await Mortgage.findOneAndDelete({ id: req.params.id });
    if (!result) {
      return res.status(404).json({ error: { message: 'Hipoteca no encontrada' } });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Tasks
app.get('/tasks', authenticateToken, async (req, res) => {
  try {
    const tasks = await Task.find({}).sort({ createdAt: -1 });
    res.json({ items: tasks });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/tasks', authenticateToken, async (req, res) => {
  try {
    const newTask = new Task({
      id: generateId(),
      ...req.body,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await newTask.save();
    res.json(newTask);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/tasks/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOne({ id: req.params.id });
    if (!task) {
      return res.status(404).json({ error: { message: 'Tarea no encontrada' } });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/tasks/:id', authenticateToken, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { id: req.params.id },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!task) {
      return res.status(404).json({ error: { message: 'Tarea no encontrada' } });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/tasks/:id', authenticateToken, async (req, res) => {
  try {
    const result = await Task.findOneAndDelete({ id: req.params.id });
    if (!result) {
      return res.status(404).json({ error: { message: 'Tarea no encontrada' } });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Documents
app.get('/documents', authenticateToken, async (req, res) => {
  try {
    // Verificar conexión a MongoDB
    if (mongoose.connection.readyState !== 1) {
      console.error('MongoDB no está conectado. Estado:', mongoose.connection.readyState);
      return res.status(503).json({ 
        error: { message: 'Base de datos no disponible. Por favor, verifica la conexión a MongoDB.' } 
      });
    }
    
    // Verificar que el modelo existe
    if (!Document) {
      console.error('Modelo Document no está disponible');
      return res.status(500).json({ 
        error: { message: 'Error de configuración del modelo de documentos' } 
      });
    }
    
    let documents = [];
    try {
      documents = await Document.find({}).sort({ createdAt: -1 }).lean();
    } catch (findError) {
      console.error('Error en find() de documentos:', findError);
      documents = [];
    }
    res.json({ items: documents || [] });
  } catch (error) {
    console.error('Error obteniendo documentos:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    if (error.stack) {
      console.error('Error stack:', error.stack);
    }
    // En caso de error, devolver array vacío en lugar de error 500
    res.json({ items: [] });
  }
});

app.post('/documents', authenticateToken, async (req, res) => {
  try {
    // Validar campo requerido
    if (!req.body.name) {
      return res.status(400).json({ 
        error: { message: 'El campo "name" es requerido' } 
      });
    }

    const newDocument = new Document({
      id: generateId(),
      name: req.body.name,
      clientId: req.body.clientId || undefined,
      type: req.body.type || undefined,
      fileName: req.body.fileName || req.body.name,
      fileUrl: req.body.fileUrl || req.body.filePath || undefined,
      fileSize: req.body.fileSize || undefined,
      mimeType: req.body.mimeType || undefined,
      status: req.body.status || 'PENDING',
      uploadedAt: req.body.uploadedAt ? new Date(req.body.uploadedAt) : undefined,
      notes: req.body.notes || undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await newDocument.save();
    res.json(newDocument);
  } catch (error) {
    console.error('Error creando documento:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/documents/:id', authenticateToken, async (req, res) => {
  try {
    const document = await Document.findOne({ id: req.params.id });
    if (!document) {
      return res.status(404).json({ error: { message: 'Documento no encontrado' } });
    }
    res.json(document);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/documents/:id', authenticateToken, async (req, res) => {
  try {
    const document = await Document.findOneAndUpdate(
      { id: req.params.id },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!document) {
      return res.status(404).json({ error: { message: 'Documento no encontrado' } });
    }
    res.json(document);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/documents/:id', authenticateToken, async (req, res) => {
  try {
    const result = await Document.findOneAndDelete({ id: req.params.id });
    if (!result) {
      return res.status(404).json({ error: { message: 'Documento no encontrado' } });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Analytics
app.get('/analytics/stats', authenticateToken, async (req, res) => {
  try {
    const [totalClients, totalMortgages, totalTasks] = await Promise.all([
      Client.countDocuments(),
      Mortgage.countDocuments(),
      Task.countDocuments(),
    ]);
    res.json({
      totalClients,
      totalMortgages,
      totalTasks,
    });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Payments
app.get('/payments', authenticateToken, async (req, res) => {
  try {
    const payments = await Payment.find({}).sort({ createdAt: -1 });
    res.json({ items: payments });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/payments', authenticateToken, async (req, res) => {
  try {
    const newPayment = new Payment({
      id: generateId(),
      ...req.body,
      createdAt: new Date(),
    });
    await newPayment.save();
    res.json(newPayment);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Notifications
app.get('/notifications', authenticateToken, async (req, res) => {
  try {
    // Verificar conexión a MongoDB
    if (mongoose.connection.readyState !== 1) {
      console.error('MongoDB no está conectado. Estado:', mongoose.connection.readyState);
      return res.status(503).json({ 
        error: { message: 'Base de datos no disponible. Por favor, verifica la conexión a MongoDB.' } 
      });
    }
    
    // Verificar que el modelo existe
    if (!Notification) {
      console.error('Modelo Notification no está disponible');
      return res.status(500).json({ 
        error: { message: 'Error de configuración del modelo de notificaciones' } 
      });
    }
    
    let notifications = [];
    try {
      notifications = await Notification.find({}).sort({ createdAt: -1 }).lean();
    } catch (findError) {
      console.error('Error en find() de notificaciones:', findError);
      notifications = [];
    }
    res.json({ items: notifications || [] });
  } catch (error) {
    console.error('Error obteniendo notificaciones:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    if (error.stack) {
      console.error('Error stack:', error.stack);
    }
    // En caso de error, devolver array vacío en lugar de error 500
    res.json({ items: [] });
  }
});

app.post('/notifications', authenticateToken, async (req, res) => {
  try {
    // Validar campos requeridos
    if (!req.body.type || !req.body.title || !req.body.message) {
      return res.status(400).json({ 
        error: { message: 'Faltan campos requeridos: type, title, message' } 
      });
    }

    // Validar que el tipo sea válido
    const validTypes = ['INFO', 'SUCCESS', 'WARNING', 'ERROR'];
    if (!validTypes.includes(req.body.type)) {
      return res.status(400).json({ 
        error: { message: `Tipo inválido. Debe ser uno de: ${validTypes.join(', ')}` } 
      });
    }

    const newNotification = new Notification({
      id: generateId(),
      type: req.body.type,
      title: req.body.title,
      message: req.body.message,
      read: false,
      userId: req.body.userId || undefined,
      category: req.body.category || undefined,
      priority: req.body.priority || undefined,
      createdAt: new Date(),
    });
    await newNotification.save();
    res.json(newNotification);
  } catch (error) {
    console.error('Error creando notificación:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { id: req.params.id },
      { read: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ error: { message: 'Notificación no encontrada' } });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Settings
app.get('/settings', authenticateToken, async (req, res) => {
  try {
    const settings = await Setting.find({});
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/settings/:section', authenticateToken, async (req, res) => {
  try {
    const setting = await Setting.findOne({ section: req.params.section });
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
    const setting = await Setting.findOneAndUpdate(
      { section: req.params.section },
      { section: req.params.section, data: req.body, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Leads
app.get('/leads', authenticateToken, async (req, res) => {
  try {
    const leads = await Lead.find({}).sort({ createdAt: -1 });
    res.json({ items: leads });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/leads', authenticateToken, async (req, res) => {
  try {
    const newLead = new Lead({
      id: generateId(),
      ...req.body,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await newLead.save();
    res.json(newLead);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/leads/:id', authenticateToken, async (req, res) => {
  try {
    const lead = await Lead.findOneAndUpdate(
      { id: req.params.id },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!lead) {
      return res.status(404).json({ error: { message: 'Lead no encontrado' } });
    }
    res.json(lead);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/leads/:id', authenticateToken, async (req, res) => {
  try {
    const result = await Lead.findOneAndDelete({ id: req.params.id });
    if (!result) {
      return res.status(404).json({ error: { message: 'Lead no encontrado' } });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Teams - Equipos de trabajo
app.get('/teams', authenticateToken, async (req, res) => {
  try {
    const teams = await Team.find().sort({ createdAt: -1 });
    res.json({ items: teams });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.post('/teams', authenticateToken, async (req, res) => {
  try {
    const teamId = generateId();
    const team = new Team({
      id: teamId,
      ...req.body,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/teams/:id', authenticateToken, async (req, res) => {
  try {
    const team = await Team.findOne({ id: req.params.id });
    if (!team) {
      return res.status(404).json({ error: { message: 'Equipo no encontrado' } });
    }
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/teams/:id', authenticateToken, async (req, res) => {
  try {
    const team = await Team.findOneAndUpdate(
      { id: req.params.id },
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!team) {
      return res.status(404).json({ error: { message: 'Equipo no encontrado' } });
    }
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/teams/:id', authenticateToken, async (req, res) => {
  try {
    const result = await Team.findOneAndDelete({ id: req.params.id });
    if (!result) {
      return res.status(404).json({ error: { message: 'Equipo no encontrado' } });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: { message: error.message } });
  }
});

// Reports
app.get('/reports', authenticateToken, (req, res) => {
  res.json({ items: [] }); // Placeholder
});

app.post('/reports/pdf', authenticateToken, (req, res) => {
  res.status(501).json({ error: { message: 'Generación de PDF no implementada aún' } });
});

// Users Management
app.get('/users', authenticateToken, async (req, res) => {
  try {
    // Solo ADMIN puede ver todos los usuarios
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: { message: 'No autorizado' } });
    }

    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({ items: users });
  } catch (error) {
    console.error('Error obteniendo usuarios:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

app.get('/users/:id', authenticateToken, async (req, res) => {
  try {
    // Solo el propio usuario o ADMIN puede ver el perfil
    if (req.user.id !== req.params.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: { message: 'No autorizado' } });
    }

    const user = await User.findOne({ id: req.params.id }).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: { message: 'Usuario no encontrado' } });
    }

    res.json(user);
  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/users/:id', authenticateToken, async (req, res) => {
  try {
    // Solo el propio usuario o ADMIN puede actualizar
    if (req.user.id !== req.params.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: { message: 'No autorizado' } });
    }

    const { name, email, phone, department, avatar, role, isActive } = req.body;

    // Solo ADMIN puede cambiar el rol
    if (role && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: { message: 'No autorizado para cambiar roles' } });
    }

    const updateData = {
      name,
      phone,
      department,
      avatar,
      updatedAt: new Date(),
    };

    // Solo ADMIN puede cambiar email, role e isActive
    if (req.user.role === 'ADMIN') {
      if (email) updateData.email = email.toLowerCase();
      if (role) updateData.role = role;
      if (typeof isActive !== 'undefined') updateData.isActive = isActive;
    }

    const user = await User.findOneAndUpdate(
      { id: req.params.id },
      updateData,
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: { message: 'Usuario no encontrado' } });
    }

    res.json(user);
  } catch (error) {
    console.error('Error actualizando usuario:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

app.put('/users/:id/password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ 
        error: { message: 'La nueva contraseña debe tener al menos 6 caracteres' } 
      });
    }

    // Solo el propio usuario puede cambiar su contraseña
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ error: { message: 'No autorizado' } });
    }

    const user = await User.findOne({ id: req.params.id });
    
    if (!user) {
      return res.status(404).json({ error: { message: 'Usuario no encontrado' } });
    }

    // Verificar contraseña actual
    if (currentPassword) {
      const isPasswordValid = await user.comparePassword(currentPassword);
      if (!isPasswordValid) {
        return res.status(401).json({ error: { message: 'Contraseña actual incorrecta' } });
      }
    }

    // Actualizar contraseña
    user.password = newPassword; // El hash se hace automáticamente en el pre-save hook
    await user.save();

    res.json({ success: true, message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error actualizando contraseña:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

app.delete('/users/:id', authenticateToken, async (req, res) => {
  try {
    // Solo ADMIN puede eliminar usuarios
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: { message: 'No autorizado' } });
    }

    // No permitir eliminar el propio usuario
    if (req.user.id === req.params.id) {
      return res.status(400).json({ error: { message: 'No puedes eliminar tu propio usuario' } });
    }

    const result = await User.findOneAndDelete({ id: req.params.id });

    if (!result) {
      return res.status(404).json({ error: { message: 'Usuario no encontrado' } });
    }

    res.json({ success: true, message: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error eliminando usuario:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// ==================== KANBAN ITEMS ENDPOINTS ====================

// GET /kanban-items - Obtener todos los items del kanban
app.get('/kanban-items', authenticateToken, async (req, res) => {
  try {
    const items = await KanbanItem.find({}).sort({ column: 1, order: 1 }).lean();
    res.json({ items });
  } catch (error) {
    console.error('Error obteniendo items del kanban:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// POST /kanban-items - Crear un nuevo item del kanban
app.post('/kanban-items', authenticateToken, async (req, res) => {
  try {
    const { id, name, column, mortgageId, clientId, clientName, loanAmount, closingDate, status, isClient, order } = req.body;

    if (!id || !name || !column) {
      return res.status(400).json({ error: { message: 'id, name y column son requeridos' } });
    }

    // Verificar si ya existe
    const existing = await KanbanItem.findOne({ id });
    if (existing) {
      return res.status(400).json({ error: { message: 'El item ya existe' } });
    }

    const newItem = new KanbanItem({
      id,
      name,
      column,
      mortgageId,
      clientId,
      clientName,
      loanAmount: loanAmount || 0,
      closingDate: closingDate ? new Date(closingDate) : undefined,
      status,
      isClient: isClient || false,
      order: order || 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await newItem.save();
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error creando item del kanban:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// PUT /kanban-items/:id - Actualizar un item del kanban
app.put('/kanban-items/:id', authenticateToken, async (req, res) => {
  try {
    const { column, order, name, clientName, loanAmount, closingDate, status } = req.body;

    const updateData = {
      updatedAt: new Date(),
    };

    if (column !== undefined) updateData.column = column;
    if (order !== undefined) updateData.order = order;
    if (name !== undefined) updateData.name = name;
    if (clientName !== undefined) updateData.clientName = clientName;
    if (loanAmount !== undefined) updateData.loanAmount = loanAmount;
    if (closingDate !== undefined) updateData.closingDate = closingDate ? new Date(closingDate) : undefined;
    if (status !== undefined) updateData.status = status;

    const item = await KanbanItem.findOneAndUpdate(
      { id: req.params.id },
      updateData,
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ error: { message: 'Item no encontrado' } });
    }

    res.json(item);
  } catch (error) {
    console.error('Error actualizando item del kanban:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// PUT /kanban-items/:id/move - Mover un item a otra columna
app.put('/kanban-items/:id/move', authenticateToken, async (req, res) => {
  try {
    const { column, order } = req.body;

    if (!column) {
      return res.status(400).json({ error: { message: 'column es requerido' } });
    }

    const item = await KanbanItem.findOneAndUpdate(
      { id: req.params.id },
      { 
        column, 
        order: order !== undefined ? order : 0,
        updatedAt: new Date() 
      },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ error: { message: 'Item no encontrado' } });
    }

    res.json(item);
  } catch (error) {
    console.error('Error moviendo item del kanban:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// DELETE /kanban-items/:id - Eliminar un item del kanban
app.delete('/kanban-items/:id', authenticateToken, async (req, res) => {
  try {
    const result = await KanbanItem.findOneAndDelete({ id: req.params.id });

    if (!result) {
      return res.status(404).json({ error: { message: 'Item no encontrado' } });
    }

    res.json({ success: true, message: 'Item eliminado correctamente' });
  } catch (error) {
    console.error('Error eliminando item del kanban:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// POST /kanban-items/sync - Sincronizar items del kanban con hipotecas y clientes
app.post('/kanban-items/sync', authenticateToken, async (req, res) => {
  try {
    // Obtener todas las hipotecas
    const mortgages = await Mortgage.find({}).lean();
    
    // Obtener todos los clientes
    const clients = await Client.find({}).lean();
    
    // Obtener clientes que tienen hipotecas
    const clientsWithMortgages = new Set(mortgages.map(m => m.clientId).filter(Boolean));
    
    // Obtener items existentes del kanban
    const existingItems = await KanbanItem.find({}).lean();
    const existingMortgageIds = new Set(existingItems.filter(item => item.mortgageId).map(item => item.mortgageId));
    const existingClientIds = new Set(existingItems.filter(item => item.isClient && item.clientId).map(item => item.clientId));
    
    // Crear items para hipotecas que no tienen item
    const itemsToCreate = [];
    
    for (const mortgage of mortgages) {
      if (!existingMortgageIds.has(mortgage.id)) {
        let column = 'pending';
        switch (mortgage.status) {
          case 'UNDER_REVIEW':
            column = 'review';
            break;
          case 'APPROVED':
            column = 'in-process';
            break;
          case 'SIGNED':
          case 'CLOSED':
            column = 'closed';
            break;
          case 'DENIED':
            column = 'pending';
            break;
          default:
            column = 'pending';
        }
        
        const client = clients.find(c => (c.id || c.clientId) === mortgage.clientId);
        const clientName = client ? (client.name || 'Cliente') : 'Cliente';
        
        itemsToCreate.push({
          id: mortgage.id,
          name: `Hipoteca ${mortgage.id}`,
          column,
          mortgageId: mortgage.id,
          clientId: mortgage.clientId,
          clientName,
          loanAmount: mortgage.loanAmount || 0,
          closingDate: mortgage.closingDate,
          status: mortgage.status,
          isClient: false,
          order: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
    
    // Crear items para clientes sin hipotecas que no tienen item
    for (const client of clients) {
      const clientId = client.id || client.clientId;
      if (!clientsWithMortgages.has(clientId) && !existingClientIds.has(clientId)) {
        const clientName = client.name || 'Cliente sin nombre';
        itemsToCreate.push({
          id: `client-${clientId}`,
          name: clientName,
          column: 'pending',
          clientId,
          clientName: clientName,
          loanAmount: 0,
          status: 'PENDING',
          isClient: true,
          order: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
    
    // Insertar items nuevos
    if (itemsToCreate.length > 0) {
      await KanbanItem.insertMany(itemsToCreate);
    }
    
    res.json({ 
      success: true, 
      message: `${itemsToCreate.length} items sincronizados`,
      created: itemsToCreate.length 
    });
  } catch (error) {
    console.error('Error sincronizando items del kanban:', error);
    res.status(500).json({ error: { message: error.message } });
  }
});

// Iniciar servidor
app.listen(PORT, async () => {
  console.log(`✓ Servidor backend corriendo en http://localhost:${PORT}`);
  console.log(`✓ Modo: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✓ Health check: http://localhost:${PORT}/health`);
  
  // Verificar conexión a MongoDB y persistencia
  try {
    await connectDB();
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? 'Conectado' : 'Desconectado';
    console.log(`✓ MongoDB estado: ${dbStatus}`);
    
    if (dbState === 1) {
      console.log(`✓ Base de datos: ${mongoose.connection.name}`);
      console.log(`✓ Host: ${mongoose.connection.host}`);
      console.log('✓ ✅ PERSISTENCIA DE DATOS ACTIVA');
      console.log('✓ Todos los datos se guardan permanentemente en MongoDB Atlas');
      console.log('✓ Los datos persisten después de reiniciar el servidor');
    } else {
      console.warn('⚠ MongoDB no está conectado. Algunas funciones pueden no funcionar.');
      console.warn('⚠ Los datos NO se guardarán hasta que MongoDB esté conectado.');
    }
  } catch (error) {
    console.error('❌ Error verificando MongoDB:', error.message);
    console.error('⚠ Los datos NO se guardarán hasta que MongoDB esté conectado.');
  }
});

