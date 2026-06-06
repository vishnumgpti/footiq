'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard', icon: '⚽', label: 'Dashboard', section: 'Overview' },
  { href: '/teams', icon: '🛡️', label: 'Teams', section: 'Community' },
  { href: '/players', icon: '👤', label: 'Players', section: null },
  { href: '/matches', icon: '📋', label: 'Matches', section: 'Competition' },
  { href: '/leaderboard', icon: '🏆', label: 'Leaderboard', section: null },
  { href: '/tournaments', icon: '🎯', label: 'Tournaments', section: null },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside style={{
      width: '220px', minWidth: '220px',
      background: 'var(--navy2)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{ padding: '22px 20px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 900, color: 'var(--green)', lineHeight: 1 }}>
          FOOT<span style={{ color: 'var(--text)' }}>IQ</span>
        </div>
        <div style={{ fontSize: '10px', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginTop: '2px' }}>
          Community · Stats · Game
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {navItems.map((item) => (
          <div key={item.href}>
            {item.section && (
              <div style={{ fontSize: '10px', color: 'var(--text3)', letterSpacing: '1.2px', textTransform: 'uppercase', padding: '14px 12px 6px' }}>
                {item.section}
              </div>
            )}
            <Link href={item.href} style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '10px 12px', borderRadius: '10px',
                cursor: 'pointer', fontSize: '13px', fontWeight: 500,
                color: pathname === item.href || pathname.startsWith(item.href + '/') ? 'var(--green)' : 'var(--text2)',
                background: pathname === item.href || pathname.startsWith(item.href + '/') ? 'var(--green-dim)' : 'transparent',
                border: `1px solid ${pathname === item.href ? 'rgba(0,209,102,0.2)' : 'transparent'}`,
                transition: 'all .18s',
              }}>
                <span style={{ fontSize: '17px', width: '20px', textAlign: 'center' }}>{item.icon}</span>
                {item.label}
              </div>
            </Link>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="avatar-circle" style={{ width: '32px', height: '32px', background: 'var(--green-dark)', color: '#000', fontSize: '12px' }}>
            MK
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600 }}>Marco K.</div>
            <div style={{ fontSize: '11px', color: 'var(--text3)' }}>Team Manager</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
