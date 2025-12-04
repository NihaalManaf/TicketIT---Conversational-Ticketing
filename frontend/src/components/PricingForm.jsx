import React, { useState, useEffect } from 'react';
import './PricingForm.css';

function PricingForm({ pricingConfig, onSave, onCancel }) {
  const [ticketTypes, setTicketTypes] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (pricingConfig && pricingConfig.ticket_types && pricingConfig.ticket_types.length > 0) {
      // Convert prices from cents (backend) to dollars (frontend display)
      const convertedTypes = pricingConfig.ticket_types.map(type => {
        let priceDisplay = '';
        if (type.price !== null && type.price !== undefined) {
          // If price is a number (cents from backend), convert to dollars string
          if (typeof type.price === 'number') {
            priceDisplay = (type.price / 100).toFixed(2);
          } else {
            // If it's already a string, use it as is (should be dollars)
            priceDisplay = type.price.toString();
          }
        }
        return {
          ...type,
          price: priceDisplay
        };
      });
      setTicketTypes(convertedTypes);
    } else {
      // Start with one empty ticket type
      setTicketTypes([{ name: '', price: '', description: '', quantity_available: '' }]);
    }
  }, [pricingConfig]);

  const handleTicketTypeChange = (index, field, value) => {
    const updated = [...ticketTypes];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setTicketTypes(updated);
  };

  const addTicketType = () => {
    setTicketTypes([
      ...ticketTypes,
      { name: '', price: '', description: '', quantity_available: '' }
    ]);
  };

  const removeTicketType = (index) => {
    if (ticketTypes.length > 1) {
      setTicketTypes(ticketTypes.filter((_, i) => i !== index));
    }
  };

  const formatPrice = (price) => {
    // Convert cents to dollars for display
    return (price / 100).toFixed(2);
  };

  const parsePrice = (priceString) => {
    // Convert dollars to cents
    const dollars = parseFloat(priceString);
    return isNaN(dollars) ? 0 : Math.round(dollars * 100);
  };

  const validateAndSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      // Validate all ticket types
      const validatedTypes = ticketTypes.map((type, index) => {
        if (!type.name || type.name.trim() === '') {
          throw new Error(`Ticket type ${index + 1}: Name is required`);
        }
        
        // Validate price - ensure it's a valid dollar amount string
        const priceStr = type.price?.toString().trim() || '';
        if (!priceStr) {
          throw new Error(`Ticket type ${index + 1}: Price is required`);
        }
        const priceInCents = parsePrice(priceStr);
        if (priceInCents <= 0) {
          throw new Error(`Ticket type ${index + 1}: Price must be greater than $0.00`);
        }
        
        if (type.quantity_available && parseInt(type.quantity_available) <= 0) {
          throw new Error(`Ticket type ${index + 1}: Quantity must be greater than 0`);
        }

        return {
          name: type.name.trim(),
          price: priceInCents, // Always send as cents to backend
          description: type.description?.trim() || null,
          quantity_available: type.quantity_available ? parseInt(type.quantity_available) : null
        };
      });

      await onSave({ ticket_types: validatedTypes });
    } catch (err) {
      setError(err.message || 'Failed to save pricing configuration');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="pricing-form-container">
      <form onSubmit={validateAndSubmit} className="pricing-form">
        {error && (
          <div className="error-message">{error}</div>
        )}

        <div className="ticket-types-list">
          {ticketTypes.map((ticketType, index) => (
            <div key={index} className="ticket-type-card">
              <div className="ticket-type-header">
                <h3>Ticket Type {index + 1}</h3>
                {ticketTypes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTicketType(index)}
                    className="btn-remove"
                    disabled={isSaving}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="ticket-type-fields">
                <div className="form-group">
                  <label htmlFor={`name-${index}`}>Ticket Name *</label>
                  <input
                    type="text"
                    id={`name-${index}`}
                    value={ticketType.name || ''}
                    onChange={(e) => handleTicketTypeChange(index, 'name', e.target.value)}
                    placeholder="e.g., General Admission, VIP"
                    required
                    disabled={isSaving}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor={`price-${index}`}>Price (USD) *</label>
                    <div className="price-input-wrapper">
                      <span className="currency-symbol">$</span>
                      <input
                        type="number"
                        id={`price-${index}`}
                        value={ticketType.price || ''}
                        onChange={(e) => handleTicketTypeChange(index, 'price', e.target.value)}
                        placeholder="0.00"
                        step="0.01"
                        min="0.01"
                        required
                        disabled={isSaving}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor={`quantity-${index}`}>Quantity Available</label>
                    <input
                      type="number"
                      id={`quantity-${index}`}
                      value={ticketType.quantity_available || ''}
                      onChange={(e) => handleTicketTypeChange(index, 'quantity_available', e.target.value)}
                      placeholder="Leave empty for unlimited"
                      min="1"
                      disabled={isSaving}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor={`description-${index}`}>Description</label>
                  <textarea
                    id={`description-${index}`}
                    value={ticketType.description || ''}
                    onChange={(e) => handleTicketTypeChange(index, 'description', e.target.value)}
                    placeholder="Optional description for this ticket type"
                    rows={2}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={addTicketType}
            className="btn btn-secondary"
            disabled={isSaving}
          >
            + Add Another Ticket Type
          </button>
          <div className="form-actions-right">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="btn btn-secondary"
                disabled={isSaving}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Pricing'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default PricingForm;

