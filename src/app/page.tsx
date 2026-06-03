'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function LandingPortalPage() {
  const router = useRouter();

  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    padding: '20px',
    textAlign: 'center' as const
  };

  const cardStyle = {
    background: '#ffffff',
    padding: '40px',
    borderRadius: '12px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    maxWidth: '480px',
    width: '100%'
  };

  const headerStyle = {
    color: '#111827',
    margin: '0 0 12px 0',
    fontSize: '24px',
    fontWeight: '700'
  };

  const descStyle = {
    color: '#6b7280',
    marginBottom: '32px',
    fontSize: '14px',
    lineHeight: '1.5'
  };

  const buttonStyle = {
    display: 'block',
    width: '100%',
    padding: '14px',
    margin: '12px 0',
    fontSize: '16px',
    fontWeight: '600',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    boxSizing: 'border-box' as const
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <h1 style={headerStyle}>AASA Stock Registry System</h1>
        <p style={descStyle}>Secure, high-precision asset management tracking infrastructure.</p>
        
        <button 
          style={{ ...buttonStyle, backgroundColor: '#2563eb' }} 
          onClick={() => router.push('/auth')}
        >
          Sign In / Register
        </button>
        
        <button 
          style={{ ...buttonStyle, backgroundColor: '#059669' }} 
          onClick={() => router.push('/dashboard')}
        >
          Quick View Dashboard
        </button>
      </div>
    </div>
  );
}
