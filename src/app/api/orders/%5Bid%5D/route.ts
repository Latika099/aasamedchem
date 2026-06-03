import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { status } = body; // PENDING, APPROVED, REJECTED, COMPLETED

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status }
    });

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error: any) {
    console.error('PATCH ORDER ERROR:', error);
    return NextResponse.json({ error: 'Failed to update order status' }, { status: 500 });
  }
}
