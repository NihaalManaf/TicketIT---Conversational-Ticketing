import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import PricingForm from './PricingForm';
import './EventDetails.css';

function EventDetails({ event, onEdit, onDelete }) {
  const [pricingConfig, setPricingConfig] = useState(null);
  const [showPricingForm, setShowPricingForm] = useState(false);
  const [loadingPricing, setLoadingPricing] = useState(false);
  const [botInfo, setBotInfo] = useState(null);
  const [loadingBot, setLoadingBot] = useState(true); // Start as true to prevent flash

  // Bot configuration inline form state
  const [showBotForm, setShowBotForm] = useState(false);
  const [botToken, setBotToken] = useState('');
  const [savingBot, setSavingBot] = useState(false);
  const [botError, setBotError] = useState(null);
  const [botSuccess, setBotSuccess] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    fetchPricingConfig();
    loadBotInfo();
  }, [event?.id]);

  const loadBotInfo = async () => {
    try {
      setLoadingBot(true);
      const info = await apiClient.getTelegramBotInfo();
      setBotInfo(info);
    } catch (err) {
      console.error('Failed to load bot info:', err);
    } finally {
      setLoadingBot(false);
    }
  };

  const fetchPricingConfig = async () => {
    if (!event?.id) return;

    try {
      setLoadingPricing(true);
      const config = await apiClient.getPricingConfig(event.id);
      setPricingConfig(config);
      if (!config.ticket_types || config.ticket_types.length === 0) {
        if (pricingConfig === null) {
          setShowPricingForm(true);
        }
      }
    } catch (err) {
      console.error('Failed to fetch pricing:', err);
    } finally {
      setLoadingPricing(false);
    }
  };

  const handleSavePricing = async (pricingData) => {
    try {
      await apiClient.updatePricingConfig(event.id, pricingData);
      const config = await apiClient.getPricingConfig(event.id);
      setPricingConfig(config);
      setShowPricingForm(false);
    } catch (err) {
      console.error('Error saving pricing:', err);
      throw err;
    }
  };

  const handleSaveBot = async (e) => {
    e.preventDefault();
    setBotError(null);
    setBotSuccess(null);
    setSavingBot(true);

    try {
      const info = await apiClient.configureTelegramBot(botToken);
      setBotInfo(info);
      setBotSuccess('Bot connected successfully!');
      setBotToken('');
      setShowBotForm(false);
    } catch (err) {
      console.error('Error configuring bot:', err);
      setBotError(err.message || 'Failed to configure bot');
    } finally {
      setSavingBot(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://t.me/${botInfo.bot_username}`);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatPrice = (cents) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  return (
    <div className="event-details-container">
      <div className="event-details-header">
        <div>
          <h2>{event.title}</h2>
        </div>
        <div className="event-actions">
          <button onClick={onEdit} className="btn btn-primary">
            Edit Event
          </button>
          <button onClick={() => onDelete(event.id)} className="btn btn-danger">
            Delete Event
          </button>
        </div>
      </div>

      <div className="event-details-content">
        {event.description && (
          <div className="detail-section">
            <h3>Description</h3>
            <p>{event.description}</p>
          </div>
        )}

        <div className="detail-section">
          <h3>Event Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Start Time</span>
              <span className="info-value">{formatDate(event.start_time)}</span>
            </div>
            {event.end_time && (
              <div className="info-item">
                <span className="info-label">End Time</span>
                <span className="info-value">{formatDate(event.end_time)}</span>
              </div>
            )}
            {event.venue_name && (
              <div className="info-item">
                <span className="info-label">Venue</span>
                <span className="info-value">{event.venue_name}</span>
              </div>
            )}
            {event.location && (
              <div className="info-item">
                <span className="info-label">Location</span>
                <span className="info-value">{event.location}</span>
              </div>
            )}
            <div className="info-item">
              <span className="info-label">Created</span>
              <span className="info-value">{formatDate(event.created_at)}</span>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <div className="section-header">
            <h3>Pricing Configuration</h3>
            {!showPricingForm && (
              <button
                onClick={() => setShowPricingForm(true)}
                className="btn btn-primary btn-sm"
              >
                {pricingConfig?.ticket_types?.length > 0 ? 'Edit Pricing' : 'Configure Pricing'}
              </button>
            )}
          </div>

          {showPricingForm ? (
            <div className="pricing-section">
              <PricingForm
                pricingConfig={pricingConfig}
                onSave={handleSavePricing}
                onCancel={() => {
                  if (pricingConfig?.ticket_types?.length > 0) {
                    setShowPricingForm(false);
                  }
                }}
              />
            </div>
          ) : loadingPricing ? (
            <div className="loading-pricing">
              <p>Loading pricing...</p>
            </div>
          ) : pricingConfig && pricingConfig.ticket_types && Array.isArray(pricingConfig.ticket_types) && pricingConfig.ticket_types.length > 0 ? (
            <div className="pricing-display">
              <div className="ticket-types-grid">
                {pricingConfig.ticket_types.map((ticketType, index) => (
                  <div key={index} className="ticket-type-card-display">
                    <div className="ticket-type-name">{ticketType.name}</div>
                    <div className="ticket-type-price">{formatPrice(ticketType.price)}</div>
                    {ticketType.description && (
                      <div className="ticket-type-description">{ticketType.description}</div>
                    )}
                    {ticketType.quantity_available && (
                      <div className="ticket-type-quantity">
                        {ticketType.quantity_available} available
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="pricing-empty">
              <p>No pricing configured yet. Click "Configure Pricing" above to set up ticket types and prices.</p>
            </div>
          )}
        </div>

        <div className="detail-section">
          <h3>Next Steps</h3>
          <div className="next-steps">
            {/* Step 1: Pricing */}
            <div className={`step-item ${pricingConfig?.ticket_types?.length > 0 ? 'completed' : ''}`}>
              <span className="step-number">{pricingConfig?.ticket_types?.length > 0 ? '✓' : '1'}</span>
              <div className="step-content">
                <strong>Configure Pricing</strong>
                <p>{pricingConfig?.ticket_types?.length > 0 ? 'Pricing configured' : 'Set up ticket prices above'}</p>
              </div>
            </div>

            {/* Step 2: Telegram Bot */}
            <div className={`step-item ${botInfo?.is_configured ? 'completed' : ''}`}>
              <span className="step-number">{botInfo?.is_configured ? '✓' : '2'}</span>
              <div className="step-content">
                <strong>Connect Telegram Bot</strong>
                {loadingBot ? (
                  <p className="step-status loading">Checking bot status...</p>
                ) : botInfo?.is_configured ? (
                  <p className="step-status success">
                    {botInfo.bot_username ? `Connected: @${botInfo.bot_username}` : 'Bot connected'}
                  </p>
                ) : (
                  <>
                    <p>Connect your Telegram bot to enable ticket sales</p>
                    {!showBotForm && (
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setShowBotForm(true)}
                        style={{ marginTop: '0.5rem' }}
                      >
                        Configure Bot
                      </button>
                    )}
                  </>
                )}

                {/* Inline Bot Configuration Form */}
                {showBotForm && !botInfo?.is_configured && (
                  <div className="bot-config-inline">
                    <form onSubmit={handleSaveBot} className="bot-form">
                      <div className="form-group">
                        <label htmlFor="bot-token">Bot Token</label>
                        <p className="form-help">
                          Get your token from{' '}
                          <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer">
                            @BotFather
                          </a>
                        </p>
                        <input
                          type="text"
                          id="bot-token"
                          value={botToken}
                          onChange={(e) => {
                            setBotToken(e.target.value);
                            setBotError(null);
                          }}
                          placeholder="1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
                          required
                          disabled={savingBot}
                        />
                      </div>
                      {botError && <div className="error-message">{botError}</div>}
                      {botSuccess && <div className="success-message">{botSuccess}</div>}
                      <div className="form-actions">
                        <button
                          type="submit"
                          className="btn btn-primary btn-sm"
                          disabled={savingBot || !botToken.trim()}
                        >
                          {savingBot ? 'Connecting...' : 'Connect Bot'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setShowBotForm(false);
                            setBotToken('');
                            setBotError(null);
                          }}
                          disabled={savingBot}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Share Link */}
            <div className={`step-item ${botInfo?.is_configured && botInfo?.bot_username ? 'completed' : ''}`}>
              <span className="step-number">{botInfo?.is_configured && botInfo?.bot_username ? '✓' : '3'}</span>
              <div className="step-content">
                <strong>Share Your Event</strong>
                {botInfo?.is_configured && botInfo?.bot_username ? (
                  <div className="share-link-section">
                    <p>Share this link for ticket purchases:</p>
                    <div className="share-link-box">
                      <code className="share-link">https://t.me/{botInfo.bot_username}</code>
                      <button
                        className={`btn btn-copy ${linkCopied ? 'copied' : ''}`}
                        onClick={handleCopyLink}
                      >
                        {linkCopied ? '✓ Copied!' : 'Copy'}
                      </button>
                    </div>
                  </div>
                ) : botInfo?.is_configured ? (
                  <p className="step-status pending">Bot connected but couldn't fetch username. Try refreshing.</p>
                ) : (
                  <p className="step-status pending">Configure your Telegram bot first</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventDetails;
