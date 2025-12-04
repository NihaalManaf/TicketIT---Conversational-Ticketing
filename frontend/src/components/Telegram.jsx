import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import './Telegram.css';

function Telegram({ onNavigateToTab }) {
  const [botToken, setBotToken] = useState('');
  const [botInfo, setBotInfo] = useState(null);
  const [webhookUrl, setWebhookUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingWebhook, setLoadingWebhook] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [loadingInfo, setLoadingInfo] = useState(true);

  useEffect(() => {
    loadBotInfo();
    loadWebhookUrl();
  }, []);

  const loadBotInfo = async () => {
    try {
      setLoadingInfo(true);
      const info = await apiClient.getTelegramBotInfo();
      setBotInfo(info);
      if (info.is_configured) {
        setBotToken('••••••••••••••••'); // Masked token
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingInfo(false);
    }
  };

  const loadWebhookUrl = async () => {
    try {
      const data = await apiClient.getWebhookUrl();
      setWebhookUrl(data.webhook_url);
    } catch (err) {
      console.error('Failed to load webhook URL:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const info = await apiClient.configureTelegramBot(botToken);
      setBotInfo(info);
      setSuccess('Telegram bot configured successfully! Redirecting to events...');
      setBotToken('••••••••••••••••'); // Mask token after saving
      // Reload webhook URL after successful configuration
      loadWebhookUrl();
      
      // Redirect to events page after 2 seconds
      setTimeout(() => {
        if (onNavigateToTab) {
          onNavigateToTab('events');
        }
      }, 2000);
    } catch (err) {
      console.error('Error configuring bot:', err);
      // Try to extract detailed error message
      const errorMessage = err.message || err.detail || 'Failed to configure bot';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTokenChange = (e) => {
    setBotToken(e.target.value);
    setError(null);
    setSuccess(null);
  };

  const handleSetupWebhook = async () => {
    setError(null);
    setSuccess(null);
    setLoadingWebhook(true);

    try {
      const result = await apiClient.setupWebhook();
      setSuccess('Webhook configured successfully! Your bot is now ready to receive messages.');
    } catch (err) {
      setError(err.message || 'Failed to set up webhook');
    } finally {
      setLoadingWebhook(false);
    }
  };

  if (loadingInfo) {
    return (
      <div className="telegram-container">
        <div className="loading">Loading bot information...</div>
      </div>
    );
  }

  return (
    <div className="telegram-container">
      <div className="telegram-header">
        <h2>Telegram Bot Configuration</h2>
        <p className="telegram-subtitle">
          Connect your Telegram bot to enable ticket sales through Telegram
        </p>
      </div>

      {botInfo?.is_configured && (
        <div className="bot-status-card">
          <div className="status-header">
            <span className="status-icon">✅</span>
            <h3>Bot Connected</h3>
          </div>
          <div className="bot-details">
            <div className="bot-detail-item">
              <span className="detail-label">Bot Username:</span>
              <span className="detail-value">@{botInfo.bot_username}</span>
            </div>
            <div className="bot-detail-item">
              <span className="detail-label">Bot ID:</span>
              <span className="detail-value">{botInfo.bot_id}</span>
            </div>
          </div>
        </div>
      )}

      {botInfo?.is_configured && webhookUrl && (
        <div className="webhook-card">
          <h3>Webhook Configuration</h3>
          <div className="webhook-url-display">
            <label>Webhook URL:</label>
            <div className="webhook-url-container">
              <code className="webhook-url">{webhookUrl}</code>
              <button
                type="button"
                className="btn btn-secondary btn-copy"
                onClick={() => {
                  navigator.clipboard.writeText(webhookUrl);
                  setSuccess('Webhook URL copied to clipboard!');
                }}
              >
                Copy
              </button>
            </div>
          </div>
          <p className="webhook-instructions">
            Set this URL as your Telegram bot webhook. You can either:
          </p>
          <div className="webhook-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSetupWebhook}
              disabled={loadingWebhook}
            >
              {loadingWebhook ? 'Setting up...' : 'Set Up Webhook Automatically'}
            </button>
            <p className="webhook-note">
              Or set it manually using the Telegram Bot API or @BotFather
            </p>
          </div>
        </div>
      )}

      <div className="telegram-form-card">
        <form onSubmit={handleSubmit} className="telegram-form">
          <div className="form-group">
            <label htmlFor="bot-token">Telegram Bot Token</label>
            <p className="form-help">
              Get your bot token from{' '}
              <a
                href="https://t.me/BotFather"
                target="_blank"
                rel="noopener noreferrer"
              >
                @BotFather
              </a>
              {' '}on Telegram
            </p>
            <input
              type="text"
              id="bot-token"
              value={botToken}
              onChange={handleTokenChange}
              placeholder="1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
              required
              disabled={loading || (botInfo?.is_configured && botToken === '••••••••••••••••')}
              className={error ? 'error' : ''}
            />
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || (botInfo?.is_configured && botToken === '••••••••••••••••')}
          >
            {loading ? 'Configuring...' : botInfo?.is_configured ? 'Update Bot Token' : 'Connect Bot'}
          </button>
        </form>
      </div>

      <div className="telegram-info-card">
        <h3>How to set up your Telegram bot:</h3>
        <ol>
          <li>Open Telegram and search for <strong>@BotFather</strong></li>
          <li>Send <code>/newbot</code> command</li>
          <li>Follow the instructions to create your bot</li>
          <li>Copy the bot token provided by BotFather</li>
          <li>Paste the token in the form above and click "Connect Bot"</li>
        </ol>
        <div className="info-note">
          <strong>Note:</strong> Make sure to set the <code>BASE_URL</code> environment variable in your backend <code>.env</code> file to your production domain (e.g., <code>BASE_URL=https://your-domain.com</code>) before setting up the webhook.
        </div>
      </div>
    </div>
  );
}

export default Telegram;

