import React, { useEffect, useState } from 'react';
import Modal from 'react-bootstrap/Modal';

function ReceiveEthModal({ account, balance, chainId, isOpen, onClose }) {
  const [copyFeedback, setCopyFeedback] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setCopyFeedback('');
    }
  }, [isOpen]);

  const handleCopyAddress = async () => {
    if (!account) {
      return;
    }

    try {
      await navigator.clipboard.writeText(account);
      setCopyFeedback('Wallet address copied to clipboard.');
    } catch (error) {
      setCopyFeedback('Clipboard is unavailable. Copy the address manually.');
    }
  };

  return (
    <Modal show={isOpen} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Receive ETH</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <div className="wallet_modal_form">
          <p className="wallet_modal_helper">
            Share this public address so another wallet can transfer ETH to you.
          </p>
          <div className="wallet_receive_panel">
            <span className="wallet_receive_label">Public address</span>
            <p className="wallet_receive_value">{account}</p>
          </div>
          <div className="wallet_receive_grid">
            <div className="wallet_receive_panel">
              <span className="wallet_receive_label">Balance</span>
              <p className="wallet_receive_value">{Number(balance || 0).toFixed(4)} ETH</p>
            </div>
            <div className="wallet_receive_panel">
              <span className="wallet_receive_label">Chain ID</span>
              <p className="wallet_receive_value">{chainId || 'Unavailable'}</p>
            </div>
          </div>
          {copyFeedback ? <p className="wallet_modal_success">{copyFeedback}</p> : null}
          <div className="wallet_modal_actions">
            <button
              type="button"
              className="wallet_action_button wallet_action_button_secondary"
              onClick={onClose}
            >
              Close
            </button>
            <button
              type="button"
              className="wallet_action_button wallet_action_button_primary"
              onClick={handleCopyAddress}
            >
              Copy Address
            </button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
}

export default ReceiveEthModal;