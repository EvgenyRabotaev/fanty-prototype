'use client';
import { useEffect } from 'react';
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';
// Keeps ?room=CODE&via=qr and #join=CODE so old QR and invite links still open the room
export default function RedirectRoot() {
  useEffect(() => {
    window.location.replace(BASE + '/' + window.location.search + window.location.hash);
  }, []);
  return (
    <p style={{ color: '#fff', padding: 24 }}>
      Переходим на <a href={BASE + '/'} style={{ color: '#fff' }}>YesYes</a>...
    </p>
  );
}
