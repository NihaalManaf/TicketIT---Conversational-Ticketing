import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import PricingForm from './PricingForm';
import './Pricing.css';

function Pricing() {
  const [event, setEvent] = useState(null);
  const [pricingConfig, setPricingConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEventAndPricing();
  }, []);

  const fetchEventAndPricing = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get current event
      const eventData = await apiClient.getMyEvent();
      setEvent(eventData);
      
      // Get pricing config
      const pricing = await apiClient.getPricingConfig(eventData.id);
      setPricingConfig(pricing);
    } catch (err) {
      if (err.message.includes('404') || err.message.includes('No event found')) {
        setError('Please create an event first before configuring pricing.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSavePricing = async (pricingData) => {
    try {
      await apiClient.updatePricingConfig(event.id, pricingData);
      await fetchEventAndPricing();
    } catch (err) {
      throw err;
    }
  };

  if (loading) {
    return (
      <div className="pricing-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading pricing configuration...</p>
        </div>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="pricing-container">
        <div className="error-state">
          <p className="error-message">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pricing-container">
      <div className="pricing-header">
        <h2>Configure Pricing</h2>
        <p className="pricing-subtitle">
          Set up ticket types and prices for <strong>{event?.title}</strong>
        </p>
      </div>

      <PricingForm
        pricingConfig={pricingConfig}
        onSave={handleSavePricing}
      />
    </div>
  );
}

export default Pricing;

