import { api } from './api'
import { getIdToken } from './auth'
import { toast } from 'sonner'

export async function exportData(
  entity: 'clients' | 'leads' | 'mortgages' | 'payments',
  format: 'json' | 'csv' | 'excel' | 'xlsx' = 'csv',
  ids?: string[]
) {
  try {
    const token = await getIdToken(true)
    if (!token) {
      toast.error('No autenticado')
      return
    }
    
    toast.loading(`Exportando ${entity}...`)
    await api.export.data(token, entity, format, ids)
    toast.dismiss()
    toast.success(`Exportación completada`)
  } catch (error: any) {
    toast.dismiss()
    toast.error(error.message || 'Error al exportar')
  }
}

export async function importData(
  entity: 'clients' | 'leads',
  file: File
) {
  try {
    const token = await getIdToken(true)
    if (!token) {
      toast.error('No autenticado')
      return
    }

    const text = await file.text()
    const format = file.name.endsWith('.csv') ? 'csv' : 'json'
    
    toast.loading(`Importando ${entity}...`)
    const result = await api.import.data(token, entity, text, format)
    toast.dismiss()
    toast.success(`${result.count} ${entity} importados exitosamente`)
    return result
  } catch (error: any) {
    toast.dismiss()
    toast.error(error.message || 'Error al importar')
    throw error
  }
}

export async function generatePDF(type: string, data?: any) {
  try {
    const token = await getIdToken(true)
    if (!token) {
      toast.error('No autenticado')
      return
    }
    
    toast.loading(`Generando PDF: ${type}...`)
    await api.reports.pdf(token, type, data)
    toast.dismiss()
    toast.success(`PDF generado exitosamente`)
  } catch (error: any) {
    toast.dismiss()
    toast.error(error.message || 'Error al generar PDF')
  }
}

