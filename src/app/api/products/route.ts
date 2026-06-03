import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all products
export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' }
    });
    // Return direct array to match frontend expectation
    return NextResponse.json(products);
  } catch (error: any) {
    console.error('FETCH PRODUCTS ERROR:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : String(error) 
    }, { status: 500 });
  }
}

// POST create product
export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("REQUEST BODY:", body);
    
    const { sku, name, balance, baseUnit, basePrice, category } = body;

    // Ensure a seller exists to satisfy relation
    let seller = await prisma.user.findFirst({
      where: { role: 'ADMIN' }
    });

    if (!seller) {
      seller = await prisma.user.create({
        data: {
          email: 'admin@aasa.med',
          password: 'system_generated',
          name: 'System Admin',
          role: 'ADMIN'
        }
      });
    }

    const product = await prisma.product.create({
      data: {
        sku,
        name,
        category: category || 'General',
        baseUnit: baseUnit || 'unit',
        stockQty: parseFloat(balance) || 0,
        basePricePerUnit: parseFloat(basePrice) || 0,
        sellerId: seller.id,
      }
    });

    return NextResponse.json({ message: 'Product Created', product }, { status: 201 });
  } catch (error: any) {
    console.error("PRODUCT CREATE ERROR:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
