import React, { useEffect, useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Web3 from 'web3';

function SendEthModal({ isOpen, isSending, onClose, onSend, transactionHash }) {
  const [amount, setAmount] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [formError, setFormError] = useState('');
  const [successHash, setSuccessHash] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setAmount('');
      setRecipientAddress('');
      setFormError('');
      setSuccessHash('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (transactionHash) {
      setSuccessHash(transactionHash);
    }
  }, [transactionHash]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const normalizedAddress = recipientAddress.trim();
    const normalizedAmount = amount.trim();

    if (!normalizedAddress || !normalizedAmount) {
      setFormError('Recipient wallet and amount are required.');
      return;
    }

    if (!Web3.utils.isAddress(normalizedAddress)) {
      setFormError('Enter a valid Ethereum wallet address.');
      return;
    }

    if (Number(normalizedAmount) <= 0) {
      setFormError('Amount must be greater than zero.');
      return;
    }

    try {
      setFormError('');
      const receipt = await onSend({
        amount: normalizedAmount,
        to: normalizedAddress,
      });

      setSuccessHash(receipt?.transactionHash || '');
      setAmount('');
      setRecipientAddress('');
    } catch (error) {
      setFormError(error.message || 'Transaction could not be created.');
    }
  };

  return (
    <Modal show={isOpen} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Send ETH</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <form onSubmit={handleSubmit} className="wallet_modal_form">
          <input
            type="text"
            className="mail_text"
            placeholder="Recipient wallet address"
            value={recipientAddress}
            onChange={(event) => setRecipientAddress(event.target.value)}
          />
          <input
            type="number"
            min="0"
            step="0.0001"
            className="mail_text"
            placeholder="Amount in ETH"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <p className="wallet_modal_helper">
            MetaMask will open so the connected user can review gas and sign the transaction.
          </p>
          {formError ? <p className="wallet_modal_error">{formError}</p> : null}
          {successHash ? (
            <p className="wallet_modal_success">
              Transaction submitted: {`${successHash.slice(0, 10)}...${successHash.slice(-8)}`}
            </p>
          ) : null}
          <div className="wallet_modal_actions">
            <button
              type="button"
              className="wallet_action_button wallet_action_button_secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="wallet_action_button wallet_action_button_primary"
              disabled={isSending}
            >
              {isSending ? 'Sending...' : 'Send ETH'}
            </button>
          </div>
        </form>
      </Modal.Body>
    </Modal>
  );
}

export default SendEthModal;