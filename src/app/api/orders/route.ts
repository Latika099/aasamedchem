import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET all orders for Admin
export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        buyer: true,
        items: {
          include: {
            product: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json(orders);
  } catch (error: any) {
    console.error('GET ORDERS ERROR:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

// POST create order (Handled in existing route, but included for complete reference)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, orderedQty, orderedUnit, baseQtyUsed, priceInINR } = body;

    // Reject negative stock attempts
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || Number(product.stockQty) < Number(baseQtyUsed)) {
      return NextResponse.json({ error: 'Insufficient Stock' }, { status: 400 });
    }

    // Atomic transaction
    const order = await prisma.$transaction(async (tx) => {
      // Find or create default buyer
      let buyer = await tx.user.findFirst({ where: { role: 'BUYER' } });
      if (!buyer) {
        buyer = await tx.user.create({
          data: { email: 'buyer@aasa.med', password: '123', name: 'Standard Buyer', role: 'BUYER' }
        });
      }

      const newOrder = await tx.order.create({
        data: {
          buyerId: buyer.id,
          totalAmount: priceInINR,
          items: {
            create: {
              productId,
              orderedQty,
              orderedUnit,
              baseQtyUsed,
              priceInINR
            }
          }
        }
      });

      await tx.product.update({
        where: { id: productId },
        data: { stockQty: { decrement: Number(baseQtyUsed) } }
      });

      return newOrder;
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
