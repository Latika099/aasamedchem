import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, role, category } = body;

    console.log(`[AUTH API] Registering: ${email} as ${role}`);

    return NextResponse.json({ 
      success: true,
      message: "User registered", 
      user: { 
        id: "mock_" + Date.now(),
        email: email,
        role: (role || 'buyer').toLowerCase(),
        category: category || 'General'
      } 
    }, { status: 200 });
  } catch (error: any) {
    console.error('[AUTH API] Registration Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal system error' },
      { status: 500 }
    );
  }
}
