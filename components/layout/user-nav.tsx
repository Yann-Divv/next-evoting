'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Wallet } from 'lucide-react';
import { connectWallet } from '@/utils/connectWallet';

export function UserNav() {
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  const handleConnectWallet = async () => {
    try {
      const { provider, signer, address } = await connectWallet();
      setWalletAddress(address);
      console.log('Wallet connected:', address);
    } catch (error) {
      console.error('Wallet connection failed:', error);
    }
  };

  return (
    <Button
      onClick={handleConnectWallet}
      variant="outline"
      className="border-primary/30 bg-background/40 shadow-[0_0_15px_rgba(var(--primary),0.1)] backdrop-blur-md transition-all hover:border-primary/50 hover:bg-primary/20"
    >
      <Wallet className="mr-2 h-4 w-4 text-primary" />
      {walletAddress
        ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
        : 'Connect Wallet'}
    </Button>
  );
}
