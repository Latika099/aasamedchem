import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    console.log("UPDATE REQUEST BODY:", body);

    const { name, sku, balance, baseUnit, basePrice, category } = body;

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name,
        sku,
        stockQty: parseFloat(balance) || 0,
        baseUnit: baseUnit || 'unit',
        basePricePerUnit: parseFloat(basePrice) || 0,
        category: category || 'General'
      }
    });

    return NextResponse.json({ success: true, message: 'Product Updated', data: updated });
  } catch (error: any) {
    console.error("UPDATE PRODUCT ERROR:", error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    console.log("DELETE REQUEST ID:", id);
    
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Product Deleted' });
  } catch (error: any) {
    console.error("DELETE PRODUCT ERROR:", error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
