'use client';

import { useId } from 'react';

// Faithful port of the original EmotradeX inbox category art.
// Every instance gets its own gradient ids so repeated categories never collide.
export default function NotificationArt({ kind, tone, size = 36 }) {
  const uid = 'ia' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const url = (key) => `url(#${uid}${key})`;

  const lg = (id, from, to, mid) => (
    <linearGradient id={uid + id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={from} />
      {mid ? <stop offset=".55" stopColor={to} /> : null}
      <stop offset="1" stopColor={mid || to} />
    </linearGradient>
  );

  const rg = (id, from, to) => (
    <radialGradient id={uid + id} cx=".35" cy=".3" r=".8">
      <stop offset="0" stopColor={from} />
      <stop offset="1" stopColor={to} />
    </radialGradient>
  );

  const shine = (
    <ellipse cx="17" cy="13" rx="7" ry="3.2" fill="#fff" opacity=".55" transform="rotate(-25 17 13)" />
  );

  const shadow = <ellipse cx="24" cy="44.5" rx="13" ry="2" fill="#1B2350" opacity=".14" />;

  let art;

  switch (kind) {
    case 'bot':
      art = (
        <>
          <defs>
            {lg('r', '#FFE27A', '#F5A300', '#C77700')}
            {rg('f', '#FFF4C2', '#FFC23A')}
          </defs>
          {shadow}
          <circle cx="24" cy="24.5" r="17" fill={url('r')} />
          <circle cx="24" cy="23" r="14" fill={url('f')} stroke="#E89A00" strokeWidth="1.2" />
          <path d="M24 14.5l2.7 5.5 6 .9-4.35 4.2 1 6-5.35-2.8-5.35 2.8 1-6L15.3 20.9l6-.9z" fill="#fff" stroke="#E08A00" strokeWidth="1" strokeLinejoin="round" />
          {shine}
        </>
      );
      break;

    case 'complete':
      art = (
        <>
          <defs>
            {lg('c', '#FFE58A', '#FFC23A', '#E08A00')}
            {lg('b', '#9C86FF', '#5B3FD6')}
            {lg('f', '#5EE3A8', '#12A36B')}
          </defs>
          {shadow}
          <path d="M14 11h-5a1 1 0 0 0-1 1c0 5.5 3.2 9 7.4 9.6M34 11h5a1 1 0 0 1 1 1c0 5.5-3.2 9-7.4 9.6" stroke="#E08A00" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d="M13 8h22v8.5c0 7-4.8 12-11 12s-11-5-11-12z" fill={url('c')} stroke="#C77700" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M24 12.6l1.7 3.4 3.8.6-2.75 2.7.65 3.8-3.4-1.8-3.4 1.8.65-3.8-2.75-2.7 3.8-.6z" fill="#fff" stroke="#E08A00" strokeWidth=".9" strokeLinejoin="round" />
          <rect x="21.5" y="28" width="5" height="5" fill="#E89A00" />
          <rect x="14" y="33" width="20" height="9" rx="2.5" fill={url('b')} />
          <rect x="18" y="36.2" width="12" height="2.6" rx="1.3" fill="#fff" opacity=".45" />
          <path d="M37 22v14" stroke="#4A5588" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M37.8 22.4h7.4l-2 3 2 3h-7.4z" fill={url('f')} stroke="#0E8A59" strokeWidth=".8" strokeLinejoin="round" />
          <ellipse cx="18" cy="12.5" rx="3.6" ry="1.6" fill="#fff" opacity=".6" transform="rotate(-20 18 12.5)" />
        </>
      );
      break;

    case 'capsule':
      art = (
        <>
          <defs>
            {lg('t', '#FFB3D9', '#F0479A')}
            {lg('b', '#FFFFFF', '#D9E2F5')}
          </defs>
          {shadow}
          <path d="M7 24a17 17 0 0 1 34 0z" fill={url('t')} />
          <path d="M7 24a17 17 0 0 0 34 0z" fill={url('b')} />
          <rect x="6" y="22" width="36" height="4.4" rx="2.2" fill="#7A3CF0" />
          <circle cx="24" cy="24.2" r="4.6" fill="#FFC23A" stroke="#7A3CF0" strokeWidth="1.6" />
          <circle cx="31" cy="32" r="2" fill="#B8C6E6" opacity=".7" />
          {shine}
        </>
      );
      break;

    case 'topup':
      art = (
        <>
          <defs>
            {lg('w', '#9C86FF', '#5B3FD6')}
            {lg('p', '#B9A9FF', '#7357F0')}
            {lg('c', '#FFF4C2', '#FFC23A')}
          </defs>
          {shadow}
          <circle cx="29" cy="12" r="6.5" fill={url('c')} stroke="#E89A00" strokeWidth="1.2" />
          <text x="29" y="15.2" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#9A5B00">₱</text>
          <rect x="6" y="15" width="34" height="26" rx="6" fill={url('w')} />
          <path d="M6 21h34" stroke="#fff" strokeOpacity=".25" strokeWidth="1.4" />
          <rect x="28" y="24" width="14" height="10" rx="4" fill={url('p')} stroke="#4C32C4" strokeWidth="1" />
          <circle cx="33" cy="29" r="2" fill="#FFC23A" />
          <ellipse cx="14" cy="19" rx="6" ry="1.8" fill="#fff" opacity=".4" />
        </>
      );
      break;

    case 'withdrawal': {
      const down = tone === 'down';
      const info = tone === 'info';
      art = (
        <>
          <defs>
            {lg('h', '#FFE0B8', '#F7B57A')}
            {lg('s', '#7FD0FF', '#2E8BFF')}
            {lg('x', down ? '#FF8A8A' : info ? '#FFD66B' : '#5EE3A8', down ? '#E5484D' : info ? '#F5A300' : '#12A36B')}
          </defs>
          {shadow}
          <rect x="7" y="23" width="9" height="18" rx="2.5" fill={url('s')} />
          <path d="M16 24.5c3.5-2.2 6-6 6.3-10.2.1-1.8 1.4-3 3-2.6 2.2.5 2.7 3.6 1.7 7.4l-.6 2.2h7.4c2.4 0 4 2.1 3.4 4.3l-2.6 11.2c-.4 1.8-2 3.2-3.9 3.2H16z" fill={url('h')} stroke="#D98A4E" strokeWidth="1.1" strokeLinejoin="round" />
          <path d="M27 27h8.5M26.5 32h8M26 37h7" stroke="#D98A4E" strokeWidth="1" strokeLinecap="round" opacity=".55" />
          <circle cx="37" cy="12" r="7" fill={url('x')} stroke="#fff" strokeWidth="1.6" />
          {down ? (
            <path d="M37 8.5v4.2M37 15.3v.1" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          ) : info ? (
            <path d="M37 8.6V12l2.4 1.6" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          ) : (
            <path d="M33.8 12.2l2.2 2.2 4.2-4.4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          )}
        </>
      );
      break;
    }

    case 'activation':
      art = (
        <>
          <defs>
            {rg('o', '#C9B5FF', '#7A4CF0')}
            {lg('b', '#FFF3B0', '#FFC23A')}
          </defs>
          {shadow}
          <circle cx="24" cy="24" r="17" fill={url('o')} />
          <circle cx="24" cy="24" r="17" fill="none" stroke="#5A31D6" strokeWidth="1.2" opacity=".6" />
          <path d="M26.5 10.5 15.5 26h7.5l-2 11.5L32.5 21H25z" fill={url('b')} stroke="#D98A00" strokeWidth="1.1" strokeLinejoin="round" />
          {shine}
        </>
      );
      break;

    case 'team':
      art = (
        <>
          <defs>
            {rg('a', '#9DB4FF', '#4F6BFF')}
            {rg('b', '#7FE0FF', '#1E9BEF')}
            {lg('f', '#FFE0C2', '#F6BE8E')}
          </defs>
          {shadow}
          <path d="M22 42c0-7 4-11 10.5-11S43 35 43 42z" fill={url('b')} />
          <circle cx="32.5" cy="22" r="6.2" fill={url('f')} />
          <path d="M5 42c0-8 4.6-12.5 11.5-12.5S28 34 28 42z" fill={url('a')} />
          <circle cx="16.5" cy="19.5" r="7.2" fill={url('f')} />
          <path d="M9.6 17.5c1-4.6 4.4-6.6 8-6 3 .5 5 2.6 5.4 5.6-3.2-.3-6-1.4-8-3.4-1.2 2-3 3.2-5.4 3.8z" fill="#4A3426" />
          <ellipse cx="13" cy="33.5" rx="4" ry="1.4" fill="#fff" opacity=".4" />
        </>
      );
      break;

    case 'checkin':
      art = (
        <>
          <defs>
            {lg('p', '#FFFFFF', '#E8EDFB')}
            {lg('h', '#FF9A70', '#F2683C')}
            {lg('k', '#5EE3A8', '#12A36B')}
          </defs>
          {shadow}
          <rect x="7" y="10" width="34" height="32" rx="7" fill={url('p')} stroke="#D5DCEF" strokeWidth="1" />
          <path d="M7 17a7 7 0 0 1 7-7h20a7 7 0 0 1 7 7v3H7z" fill={url('h')} />
          <rect x="14" y="6" width="4" height="9" rx="2" fill="#8C5CF6" />
          <rect x="30" y="6" width="4" height="9" rx="2" fill="#8C5CF6" />
          <circle cx="24" cy="31" r="7.5" fill={url('k')} />
          <path d="M20.6 31.2l2.4 2.4 4.4-4.6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      );
      break;

    case 'giftcode':
      art = (
        <>
          <defs>
            {lg('b', '#F08CFF', '#B83CE0')}
            {lg('l', '#F7B4FF', '#D35CF0')}
            {lg('r', '#FFE58A', '#F5A300')}
          </defs>
          {shadow}
          <rect x="9" y="22" width="30" height="20" rx="4" fill={url('b')} />
          <rect x="6.5" y="15.5" width="35" height="9" rx="3.5" fill={url('l')} />
          <rect x="21.5" y="15.5" width="5" height="26.5" fill={url('r')} />
          <path d="M24 15.5c-2-5-8.5-6.5-8.5-2.6 0 2.4 4.8 2.6 8.5 2.6zM24 15.5c2-5 8.5-6.5 8.5-2.6 0 2.4-4.8 2.6-8.5 2.6z" fill={url('r')} stroke="#D98A00" strokeWidth="1" />
          <ellipse cx="14" cy="18" rx="4.5" ry="1.4" fill="#fff" opacity=".5" />
        </>
      );
      break;

    case 'bonus':
      art = (
        <>
          <defs>
            {lg('r', '#7FE0FF', '#2E8BFF')}
            {rg('m', '#FFF4C2', '#FFC23A')}
            {lg('e', '#FFE27A', '#E89A00')}
          </defs>
          {shadow}
          <path d="M14 4h8l4 12h-8zM34 4h-8l-4 12h8z" fill={url('r')} />
          <circle cx="24" cy="29" r="13" fill={url('e')} />
          <circle cx="24" cy="29" r="10" fill={url('m')} />
          <path d="M24 22.5l2 4.1 4.5.6-3.3 3.1.8 4.5-4-2.1-4 2.1.8-4.5-3.3-3.1 4.5-.6z" fill="#fff" stroke="#E08A00" strokeWidth=".9" strokeLinejoin="round" />
          <ellipse cx="19" cy="22.5" rx="4.2" ry="1.8" fill="#fff" opacity=".55" transform="rotate(-25 19 22.5)" />
        </>
      );
      break;

    case 'announcement':
      art = (
        <>
          <defs>
            {lg('m', '#FF9AAE', '#F43F5E')}
            {lg('e', '#FFFFFF', '#DCE3F5')}
            {lg('h', '#7A86B8', '#4A5588')}
          </defs>
          {shadow}
          <path d="M13 21l17-10v26L13 27z" fill={url('m')} />
          <rect x="6" y="19" width="9" height="10" rx="3" fill={url('h')} />
          <ellipse cx="30" cy="24" rx="4" ry="13" fill={url('e')} stroke="#E0B8C4" strokeWidth="1" />
          <path d="M15 28.5l2.6 9.5a2.2 2.2 0 0 0 4.2-1.2L19.6 29z" fill={url('h')} />
          <path d="M37 18.5c2 1.4 3.2 3.4 3.2 5.5s-1.2 4.1-3.2 5.5M39.5 14c3.2 2.4 5 6 5 10s-1.8 7.6-5 10" stroke="#FFC23A" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <ellipse cx="20" cy="16.5" rx="4.5" ry="1.5" fill="#fff" opacity=".5" transform="rotate(-30 20 16.5)" />
        </>
      );
      break;

    default:
      art = (
        <>
          <defs>
            {lg('t', '#8FD8FF', '#2E8BFF')}
            {lg('p', '#FFFFFF', '#E4EBFB')}
          </defs>
          {shadow}
          <rect x="13" y="7" width="22" height="20" rx="3" fill={url('p')} stroke="#C9D5F2" strokeWidth="1" />
          <path d="M17 13h14M17 18h10" stroke="#9FB2E0" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 26l5-9h26l5 9v11a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" fill={url('t')} />
          <path d="M6 26h11l2.5 4.5h9L31 26h11" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
          <ellipse cx="14" cy="34" rx="5" ry="1.5" fill="#fff" opacity=".35" />
        </>
      );
  }

  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" className="inb-art">
      {art}
    </svg>
  );
}
