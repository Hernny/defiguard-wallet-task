import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import Web3 from 'web3';

const WalletContext = createContext(null);

const getEthereumProvider = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.ethereum ?? null;
};

const buildWalletUnavailableError = () => (
  'No Ethereum wallet was detected. Install MetaMask to connect your account.'
);

const getReadableWalletError = (error, fallbackMessage) => {
  if (error?.code === 4001) {
    return 'The wallet request was rejected by the user.';
  }

  return error?.message || fallbackMessage;
};

export function WalletProvider({ children }) {
  const [account, setAccount] = useState('');
  const [balance, setBalance] = useState('0');
  const [chainId, setChainId] = useState('');
  const [isWalletAvailable, setIsWalletAvailable] = useState(Boolean(getEthereumProvider()));
  const [isConnecting, setIsConnecting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [walletError, setWalletError] = useState('');
  const [transactionHash, setTransactionHash] = useState('');

  const getWeb3 = useCallback(() => {
    const provider = getEthereumProvider();

    if (!provider) {
      throw new Error(buildWalletUnavailableError());
    }

    return new Web3(provider);
  }, []);

  const loadAccountData = useCallback(async (nextAccount) => {
    if (!nextAccount) {
      setAccount('');
      setBalance('0');
      setChainId('');
      return;
    }

    const web3 = getWeb3();
    const [balanceInWei, nextChainId] = await Promise.all([
      web3.eth.getBalance(nextAccount),
      web3.eth.getChainId(),
    ]);

    setAccount(nextAccount);
    setBalance(web3.utils.fromWei(balanceInWei, 'ether'));
    setChainId(String(nextChainId));
  }, [getWeb3]);

  const refreshBalance = useCallback(async () => {
    if (!account) {
      return;
    }

    try {
      setWalletError('');
      await loadAccountData(account);
    } catch (error) {
      setWalletError(error.message || 'Unable to refresh wallet balance.');
    }
  }, [account, loadAccountData]);

  const connectWallet = useCallback(async () => {
    const provider = getEthereumProvider();

    if (!provider) {
      setIsWalletAvailable(false);
      setWalletError(buildWalletUnavailableError());
      return;
    }

    try {
      setIsConnecting(true);
      setWalletError('');
      const accounts = await provider.request({ method: 'eth_requestAccounts' });
      await loadAccountData(accounts?.[0] ?? '');
    } catch (error) {
      setWalletError(getReadableWalletError(error, 'Wallet connection was rejected.'));
    } finally {
      setIsConnecting(false);
    }
  }, [loadAccountData]);

  const sendEth = useCallback(async ({ to, amount }) => {
    if (!account) {
      throw new Error('Connect a wallet before sending ETH.');
    }

    const web3 = getWeb3();

    try {
      setIsSending(true);
      setWalletError('');
      setTransactionHash('');

      const value = web3.utils.toWei(String(amount), 'ether');
      const receipt = await web3.eth.sendTransaction({
        from: account,
        to,
        value,
      });

      setTransactionHash(receipt.transactionHash || '');
      await loadAccountData(account);

      return receipt;
    } catch (error) {
      setWalletError(getReadableWalletError(error, 'Unable to send ETH.'));
      throw error;
    } finally {
      setIsSending(false);
    }
  }, [account, getWeb3, loadAccountData]);

  useEffect(() => {
    const provider = getEthereumProvider();

    setIsWalletAvailable(Boolean(provider));

    if (!provider) {
      return undefined;
    }

    const hydrateWallet = async () => {
      try {
        const existingAccounts = await provider.request({ method: 'eth_accounts' });
        await loadAccountData(existingAccounts?.[0] ?? '');
      } catch (error) {
        setWalletError(getReadableWalletError(error, 'Unable to read wallet state.'));
      }
    };

    const handleAccountsChanged = async (accounts) => {
      try {
        setWalletError('');
        setTransactionHash('');
        await loadAccountData(accounts?.[0] ?? '');
      } catch (error) {
        setWalletError(getReadableWalletError(error, 'Unable to update wallet account.'));
      }
    };

    const handleChainChanged = async () => {
      try {
        setWalletError('');
        await refreshBalance();
      } catch (error) {
        setWalletError(getReadableWalletError(error, 'Unable to update wallet network.'));
      }
    };

    hydrateWallet();
    provider.on('accountsChanged', handleAccountsChanged);
    provider.on('chainChanged', handleChainChanged);

    return () => {
      provider.removeListener('accountsChanged', handleAccountsChanged);
      provider.removeListener('chainChanged', handleChainChanged);
    };
  }, [loadAccountData, refreshBalance]);

  const value = useMemo(() => ({
    account,
    balance,
    chainId,
    connectWallet,
    isConnecting,
    isSending,
    isWalletAvailable,
    refreshBalance,
    sendEth,
    transactionHash,
    walletError,
  }), [
    account,
    balance,
    chainId,
    connectWallet,
    isConnecting,
    isSending,
    isWalletAvailable,
    refreshBalance,
    sendEth,
    transactionHash,
    walletError,
  ]);

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider.');
  }

  return context;
}