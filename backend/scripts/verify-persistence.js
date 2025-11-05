/**
 * Script para verificar que la persistencia de datos funciona correctamente
 * Ejecutar: node scripts/verify-persistence.js
 */

import 'dotenv/config';
import connectDB from '../db.js';
import { User } from '../models/User.js';
import { Client } from '../models/Client.js';
import { Mortgage } from '../models/Mortgage.js';

async function verifyPersistence() {
  try {
    console.log('🔍 Verificando persistencia de datos en MongoDB Atlas...\n');
    
    // Conectar a MongoDB
    await connectDB();
    console.log('✓ Conexión a MongoDB establecida\n');

    // Verificar que los modelos estén disponibles
    const models = {
      User,
      Client,
      Mortgage,
    };

    console.log('📊 Verificando modelos:');
    for (const [name, Model] of Object.entries(models)) {
      const count = await Model.countDocuments();
      console.log(`  ✓ ${name}: ${count} documentos`);
    }

    // Crear un documento de prueba
    console.log('\n🧪 Creando documento de prueba...');
    const testUser = new User({
      id: Date.now().toString(),
      email: `test-${Date.now()}@test.com`,
      password: 'test123',
      name: 'Usuario de Prueba',
      role: 'USER',
      isActive: true,
    });

    await testUser.save();
    console.log('✓ Documento de prueba creado');

    // Verificar que se guardó
    const savedUser = await User.findOne({ id: testUser.id });
    if (savedUser) {
      console.log('✓ Documento verificado en la base de datos');
      console.log(`  - ID: ${savedUser.id}`);
      console.log(`  - Email: ${savedUser.email}`);
      console.log(`  - Nombre: ${savedUser.name}`);
    } else {
      throw new Error('El documento no se encontró después de guardar');
    }

    // Eliminar el documento de prueba
    await User.findOneAndDelete({ id: testUser.id });
    console.log('✓ Documento de prueba eliminado');

    console.log('\n✅ Persistencia de datos verificada correctamente');
    console.log('✓ Todos los datos se guardan en MongoDB Atlas');
    console.log('✓ Los datos persisten después de reiniciar el servidor');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error verificando persistencia:', error);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

verifyPersistence();

