import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;
    
    console.log(`[AUTH API] Login attempt: ${email}`);

    // DYNAMIC MOCK AUTHENTICATION
    // Rule: Detect role from email prefix or default to buyer
    let role = 'buyer';
    if (email.toLowerCase().includes('admin') || email.toLowerCase() === 'latika') {
      role = 'admin';
    } else if (email.toLowerCase().includes('seller')) {
      role = 'seller';
    }

    // Capture category if provided, or default
    const category = body.category || 'General';

    console.log(`[AUTH API] Identity verified. Role: ${role}, Category: ${category}`);

    return NextResponse.json({ 
      success: true,
      message: "Login successful", 
      user: { 
        id: "mock_" + Date.now(),
        email: email,
        role: role,
        category: category
      },
      token: "mock_jwt_token_" + Date.now()
    }, { 
      status: 200,
      headers: {
        'Set-Cookie': `auth_token=mock_token; Path=/; HttpOnly; SameSite=Strict; MaxAge=3600`
      }
    });
  } catch (error: any) {
    console.error('[AUTH API] Critical Error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal system error' },
      { status: 500 }
    );
  }
}
