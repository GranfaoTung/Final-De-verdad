import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Empleado } from '@/types'
import { formatWeekLabel } from './weekUtils'

interface ReciboData {
  empleado: Empleado
  semana: number
  anio: number
  rollosTotal: number
  montoRollos: number
  bonus: number
  adelantosTotal: number
  salarioBase: number
  totalPagar: number
  precioPorRollo: number
}

// Load logo as base64 for PDF
let logoBase64: string | null = null

async function loadLogo(): Promise<string | null> {
  if (logoBase64) return logoBase64
  try {
    const response = await fetch('/logo-panal.png')
    const blob = await response.blob()
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => {
        logoBase64 = reader.result as string
        resolve(logoBase64)
      }
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

function formatMoney(n: number): string {
  return '$' + n.toLocaleString('es-AR')
}

export async function generarReciboPDF(data: ReciboData) {
  const doc = new jsPDF()
  const logo = await loadLogo()
  const pageWidth = doc.internal.pageSize.getWidth()

  // Header background
  doc.setFillColor(26, 92, 75) // primary color
  doc.rect(0, 0, pageWidth, 45, 'F')

  // Logo
  if (logo) {
    doc.addImage(logo, 'PNG', 14, 6, 30, 30)
  }

  // Company name
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('PanAl', 50, 20)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Software Solutions', 50, 27)

  // Title
  doc.setFontSize(14)
  doc.text('RECIBO DE PAGO', pageWidth - 14, 20, { align: 'right' })
  doc.setFontSize(9)
  doc.text(formatWeekLabel(data.semana, data.anio), pageWidth - 14, 28, { align: 'right' })
  doc.text(new Date().toLocaleDateString('es-AR'), pageWidth - 14, 35, { align: 'right' })

  // Employee info
  doc.setTextColor(60, 60, 60)
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Empleado:', 14, 58)
  doc.setFont('helvetica', 'normal')
  doc.text(data.empleado.nombre, 50, 58)

  doc.setFont('helvetica', 'bold')
  doc.text('Rol:', 14, 65)
  doc.setFont('helvetica', 'normal')
  doc.text(data.empleado.rol.charAt(0).toUpperCase() + data.empleado.rol.slice(1), 50, 65)

  // Separator
  doc.setDrawColor(200, 200, 200)
  doc.line(14, 72, pageWidth - 14, 72)

  // Table
  autoTable(doc, {
    startY: 78,
    head: [['Concepto', 'Detalle', 'Monto']],
    body: [
      ['Rollos Producidos', `${data.rollosTotal} rollos x ${formatMoney(data.precioPorRollo)}`, formatMoney(data.montoRollos)],
      ['Bonus', data.bonus > 0 ? 'Bonificacion por produccion' : 'No alcanzado', formatMoney(data.bonus)],
      ...(data.salarioBase > 0
        ? [['Salario Base Capataz', 'Salario fijo semanal', formatMoney(data.salarioBase)]]
        : []),
      ...(data.adelantosTotal > 0
        ? [['Adelantos', 'Descuento por adelantos dados', `-${formatMoney(data.adelantosTotal)}`]]
        : []),
    ],
    headStyles: {
      fillColor: [26, 92, 75],
      fontSize: 10,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 9,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 249],
    },
    margin: { left: 14, right: 14 },
  })

  // Total
  const finalY = (doc as unknown as Record<string, number>).lastAutoTable?.finalY ?? 140
  doc.setFillColor(26, 92, 75)
  doc.rect(14, finalY + 5, pageWidth - 28, 18, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(13)
  doc.setFont('helvetica', 'bold')
  doc.text('TOTAL A PAGAR:', 20, finalY + 16)
  doc.text(formatMoney(data.totalPagar), pageWidth - 20, finalY + 16, { align: 'right' })

  // Footer
  doc.setTextColor(150, 150, 150)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text(
    'Este recibo fue generado automaticamente por PanAl Software Solutions',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: 'center' }
  )

  // Download
  doc.save(`Recibo_${data.empleado.nombre.replace(/\s/g, '_')}_S${data.semana}_${data.anio}.pdf`)
}

export async function generarReporteGeneral(
  titulo: string,
  columnas: string[],
  filas: string[][],
  filename: string
) {
  const doc = new jsPDF()
  const logo = await loadLogo()
  const pageWidth = doc.internal.pageSize.getWidth()

  // Header
  doc.setFillColor(26, 92, 75)
  doc.rect(0, 0, pageWidth, 40, 'F')

  if (logo) {
    doc.addImage(logo, 'PNG', 14, 5, 25, 25)
  }

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.setFont('helvetica', 'bold')
  doc.text('PanAl', 45, 18)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text('Software Solutions', 45, 25)

  doc.setFontSize(12)
  doc.text(titulo, pageWidth - 14, 18, { align: 'right' })
  doc.setFontSize(9)
  doc.text(new Date().toLocaleDateString('es-AR'), pageWidth - 14, 28, { align: 'right' })

  // Table
  autoTable(doc, {
    startY: 48,
    head: [columnas],
    body: filas,
    headStyles: {
      fillColor: [26, 92, 75],
      fontSize: 9,
      fontStyle: 'bold',
    },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [248, 250, 249] },
    margin: { left: 14, right: 14 },
  })

  // Footer
  doc.setTextColor(150, 150, 150)
  doc.setFontSize(8)
  doc.text(
    'Generado por PanAl Software Solutions',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: 'center' }
  )

  doc.save(`${filename}.pdf`)
}
