import React from "react";
import { useState } from "react";

import "./index.css";

import AppLogo from "../../assets/images/logo.png";
import { useWallet } from "../../context/walletContext";
import ReceiveEthModal from "./ReceiveEthModal";
import SendEthModal from "./SendEthModal";

function Header() {
    const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
    const [isSendModalOpen, setIsSendModalOpen] = useState(false);
    const {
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
    } = useWallet();

    const shortAccount = account
        ? `${account.slice(0, 6)}...${account.slice(-4)}`
        : "";

    const shortTransactionHash = transactionHash
        ? `${transactionHash.slice(0, 10)}...${transactionHash.slice(-8)}`
        : "";

    const handleWalletEntry = () => {
        if (!isWalletAvailable) {
            window.open("https://metamask.io/download/", "_blank", "noopener,noreferrer");
            return;
        }

        connectWallet();
    };

    return (
        <div className="container">
            <nav className="navbar navbar-expand-lg navbar-light bg-light">
                <a className="navbar-brand" href="/">
                    <img src={AppLogo} alt="DefiGuard logo" />
                </a>
                <button 
                    className="navbar-toggler" 
                    type="button" 
                    data-toggle="collapse" 
                    data-target="#navbarSupportedContent" 
                    aria-controls="navbarSupportedContent" 
                    aria-expanded="false" 
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul className="navbar-nav ml-auto">
                        <li className="nav-item">
                            <a className="nav-link" href="/">Home</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="services">Services</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="about">About</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="features">Features</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="team">Team</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="blog">Blog</a>
                        </li>
                        <li className="nav-item">
                            <a className="nav-link" href="contact">Contact</a>
                        </li>
                    </ul>
                    <div className="wallet_header_actions">
                        <div className="wallet_status_block">
                            {account ? (
                                <>
                                    <span className="wallet_account_badge">{shortAccount}</span>
                                    <span className="wallet_balance_text">
                                        {Number(balance || 0).toFixed(4)} ETH
                                    </span>
                                </>
                            ) : (
                                <span className="wallet_balance_text">
                                    {isWalletAvailable ? "Browser wallet ready" : "MetaMask not detected"}
                                </span>
                            )}
                            {walletError ? (
                                <span className="wallet_error_text">{walletError}</span>
                            ) : null}
                            {!walletError && shortTransactionHash ? (
                                <span className="wallet_success_text">Last tx: {shortTransactionHash}</span>
                            ) : null}
                        </div>
                        <div className="wallet_button_group">
                            {!account ? (
                                <button
                                    type="button"
                                    className="wallet_action_button wallet_action_button_primary"
                                    onClick={handleWalletEntry}
                                    disabled={isConnecting}
                                >
                                    {isConnecting
                                        ? "Connecting..."
                                        : isWalletAvailable
                                            ? "Connect Wallet"
                                            : "Get MetaMask"}
                                </button>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        className="wallet_action_button"
                                        onClick={() => setIsSendModalOpen(true)}
                                    >
                                        Send
                                    </button>
                                    <button
                                        type="button"
                                        className="wallet_action_button"
                                        onClick={() => setIsReceiveModalOpen(true)}
                                    >
                                        Receive
                                    </button>
                                    <button
                                        type="button"
                                        className="wallet_action_button wallet_action_button_secondary"
                                        onClick={refreshBalance}
                                    >
                                        Refresh
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
               </div>
            </nav>
            <SendEthModal
                isOpen={isSendModalOpen}
                isSending={isSending}
                onClose={() => setIsSendModalOpen(false)}
                onSend={sendEth}
                transactionHash={transactionHash}
            />
            <ReceiveEthModal
                account={account}
                balance={balance}
                chainId={chainId}
                isOpen={isReceiveModalOpen}
                onClose={() => setIsReceiveModalOpen(false)}
            />
         </div>
    );
}


export default Header;