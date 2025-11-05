/**
 * Script para crear el usuario administrador inicial
 * Ejecutar: node scripts/create-admin.js
 */

import 'dotenv/config';
import connectDB from '../db.js';
import { User } from '../models/User.js';

async function createAdmin() {
  try {
    await connectDB();
    console.log('✓ Conectado a MongoDB');

    const adminEmail = 'admin@hipoteca.com';
    const adminPassword = 'admin123';
    const adminName = 'Administrador';

    // Verificar si ya existe
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log('⚠ El usuario administrador ya existe');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Nombre: ${existingAdmin.name}`);
      console.log(`   Rol: ${existingAdmin.role}`);
      process.exit(0);
    }

    // Crear usuario administrador
    const admin = new User({
      id: Date.now().toString(),
      email: adminEmail,
      password: adminPassword, // El hash se hace automáticamente
      name: adminName,
      role: 'ADMIN',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await admin.save();
    console.log('✅ Usuario administrador creado exitosamente');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Contraseña: ${adminPassword}`);
    console.log(`   Nombre: ${adminName}`);
    console.log(`   Rol: ADMIN`);
    console.log('');
    console.log('⚠ IMPORTANTE: Cambia la contraseña después del primer login');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creando administrador:', error);
    process.exit(1);
  }
}

createAdmin();

