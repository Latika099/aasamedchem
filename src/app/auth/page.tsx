'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({ email: '', password: '', name: '', role: 'BUYER', category: 'General' });
    const [message, setMessage] = useState('');
    const router = useRouter();

    // 5. Console Log: Role check on mount
    useEffect(() => {
        const existingRole = localStorage.getItem('userRole');
        if (existingRole) {
            console.log(`[AUTH PAGE] Detected existing role: ${existingRole}`);
        }
    }, []);

    const styles = {
        container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6', padding: '20px' },
        card: { backgroundColor: '#ffffff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)', width: '100%', maxWidth: '400px' },
        title: { fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', textAlign: 'center' as const, color: '#111827' },
        form: { display: 'flex', flexDirection: 'column' as const, gap: '16px' },
        formGroup: { display: 'flex', flexDirection: 'column' as const, gap: '4px' },
        label: { fontSize: '14px', fontWeight: '500', color: '#374151' },
        input: { padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', color: '#000' },
        select: { padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '14px', backgroundColor: '#fff', color: '#000' },
        button: { padding: '12px', backgroundColor: '#2563eb', color: '#ffffff', fontWeight: '600', borderRadius: '6px', border: 'none', cursor: 'pointer', marginTop: '8px' },
        toggleText: { marginTop: '16px', textAlign: 'center' as const, fontSize: '14px', color: '#4b5563' },
        toggleBtn: { color: '#2563eb', fontWeight: '600', border: 'none', background: 'none', cursor: 'pointer', padding: '0 4px' },
        message: { marginTop: '16px', textAlign: 'center' as const, fontSize: '14px', fontWeight: '500' }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('Authenticating...');

        try {
            console.log(`[AUTH PAGE] Attempting ${isLogin ? 'Login' : 'Registration'} for ${form.email}`);
            
            const res = await fetch(isLogin ? '/api/auth/login' : '/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            
            if (res.ok) {
                // 3. NUCLEAR RESET: Clear previous session data before setting new ones
                console.log(`[AUTH PAGE] Clearing stale session: ${localStorage.getItem('userRole')}`);
                localStorage.clear();
                sessionStorage.clear();
                
                // 3. Store fresh user information from API response
                const user = data.user;
                localStorage.setItem('userRole', user.role); 
                localStorage.setItem('userCategory', user.category);
                localStorage.setItem('userEmail', user.email);
                
                console.log(`[AUTH PAGE] New session established mapping role: ${user.role}`);
                
                setMessage(`🎉 Verified as ${user.role.toUpperCase()}`);
                
                // Nuclear redirect to flush any stale client state
                window.location.href = '/dashboard';
            } else {
                setMessage(`❌ Error: ${data.error || 'Identity verification failed'}`);
            }
        } catch (err) {
            console.error('[AUTH PAGE] Error:', err);
            setMessage('❌ System connection failure');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>{isLogin ? 'Sign In' : 'Create Account'}</h2>
                
                <form onSubmit={handleSubmit} style={styles.form}>
                    {!isLogin && (
                        <>
                            <div style={styles.formGroup}>
                                <label style={styles.label}>Full Name</label>
                                <input
                                    type="text"
                                    required
                                    style={styles.input}
                                    placeholder="Enter full name"
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Role</label>
                                    <select
                                        style={styles.select}
                                        value={form.role}
                                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                                    >
                                        <option value="BUYER">Buyer</option>
                                        <option value="SELLER">Seller</option>
                                        <option value="ADMIN">Admin</option>
                                    </select>
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Category</label>
                                    <select
                                        style={styles.select}
                                        value={form.category}
                                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    >
                                        <option value="General">General</option>
                                        <option value="Chemicals">Chemicals</option>
                                        <option value="Assets">Assets</option>
                                    </select>
                                </div>
                            </div>
                        </>
                    )}

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Email Address</label>
                        <input
                            type="text"
                            required
                            style={styles.input}
                            placeholder="Email or username"
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Password</label>
                        <input
                            type="password"
                            required
                            style={styles.input}
                            placeholder="••••••••"
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                        />
                    </div>

                    <button type="submit" style={styles.button}>
                        {isLogin ? 'Sign In' : 'Register'}
                    </button>
                </form>

                <p style={styles.toggleText}>
                    {isLogin ? "Don't have an account?" : "Already have an account?"}
                    <button 
                        onClick={() => { setIsLogin(!isLogin); setMessage(''); }} 
                        style={styles.toggleBtn}
                    >
                        {isLogin ? 'Register' : 'Login'}
                    </button>
                </p>

                {message && (
                    <p style={{ 
                        ...styles.message, 
                        color: message.startsWith('❌') ? '#dc2626' : '#059669' 
                    }}>
                        {message}
                    </p>
                )}

                <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f9fafb', borderRadius: '8px', fontSize: '10px', color: '#6b7280' }}>
                    <strong>Hackathon Tip:</strong><br/>
                    • Login with "seller" in email → <b>Seller View</b><br/>
                    • Login as "latika" or "admin" → <b>Admin View</b><br/>
                    • Any other email → <b>Buyer View</b>
                </div>
            </div>
        </div>
    );
}