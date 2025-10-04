import React, { useState, createContext, useContext, useEffect } from 'react';
import { useAccount, useDisconnect, useEnsName } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';

type WalletContextType = {
  isConnected: boolean;
  address: string | undefined;
  ensName: string | undefined;
  isAdmin: boolean;
  openConnectModal: () => void;
  disconnectWallet: () => void;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { data: ensName } = useEnsName({ address });
  const { openConnectModal } = useConnectModal();
  
  // For demo purposes, we'll make the first connected wallet an admin
  // In a real application, this would be handled by your backend
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (isConnected && address) {
      // Simple demo: first wallet is admin
      // In production, this should be verified through backend authentication
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }
  }, [isConnected, address]);

  const disconnectWallet = () => {
    disconnect();
  };

  return (
    <WalletContext.Provider
      value={{
        isConnected,
        address,
        ensName,
        isAdmin,
        openConnectModal: openConnectModal || (() => {}),
        disconnectWallet,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};