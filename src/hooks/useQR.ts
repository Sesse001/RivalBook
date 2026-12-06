import { useState } from 'react';

// ============================================================
// TYPES
// ============================================================

interface QRCode {
  userId: string;
  username: string;
}

// ============================================================
// MOCK DATA
// ============================================================

const MOCK_QR_USERS: QRCode[] = [
  { userId: '1', username: 'Alex' },
  { userId: '2', username: 'Jordan' },
  { userId: '3', username: 'Sam' },
];

// ============================================================
// HOOK
// ============================================================

export const useQR = () => {
  const [scannedUser, setScannedUser] = useState<QRCode | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const getMyQRData = (): QRCode => {
    return {
      userId: 'me',
      username: 'You',
    };
  };

  const startScanning = () => {
    setIsScanning(true);
    // Simulate a scan after 2 seconds
    setTimeout(() => {
      const randomUser = MOCK_QR_USERS[Math.floor(Math.random() * MOCK_QR_USERS.length)];
      setScannedUser(randomUser);
      setIsScanning(false);
    }, 2000);
  };

  const cancelScanning = () => {
    setIsScanning(false);
    setScannedUser(null);
  };

  const clearScannedUser = () => {
    setScannedUser(null);
  };

  return {
    scannedUser,
    isScanning,
    getMyQRData,
    startScanning,
    cancelScanning,
    clearScannedUser,
  };
};