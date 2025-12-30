import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'

const transactionSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  amount: z.number().positive('Le montant doit être positif'),
  type: z.enum(['income', 'expense'], {
    required_error: 'Le type doit être income ou expense'
  }),
  date: z.string().datetime('Date invalide')
})

// GET /api/transactions - Get all transactions
export async function GET() {
  try {
    const transactions = await db.transaction.findMany({
      orderBy: { date: 'desc' }
    })

    return NextResponse.json(transactions)
  } catch (error) {
    console.error('Error fetching transactions:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des transactions' },
      { status: 500 }
    )
  }
}

// POST /api/transactions - Create a new transaction
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const validatedData = transactionSchema.parse({
      ...body,
      date: new Date(body.date).toISOString()
    })

    const transaction = await db.transaction.create({
      data: {
        title: validatedData.title,
        amount: validatedData.amount,
        type: validatedData.type,
        date: new Date(validatedData.date)
      }
    })

    return NextResponse.json(transaction, { status: 201 })
  } catch (error) {
    console.error('Error creating transaction:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Données invalides', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de la transaction' },
      { status: 500 }
    )
  }
}
