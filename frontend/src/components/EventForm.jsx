import React, { useState, useEffect } from 'react';
import './EventForm.css';

function EventForm({ event, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    venue_name: '',
    location: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (event) {
      // Format datetime for input (remove timezone info, keep local time)
      const startTime = new Date(event.start_time);
      const localStartTime = new Date(startTime.getTime() - startTime.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      
      let localEndTime = '';
      if (event.end_time) {
        const endTime = new Date(event.end_time);
        localEndTime = new Date(endTime.getTime() - endTime.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
      }
      
      setFormData({
        title: event.title || '',
        description: event.description || '',
        start_time: localStartTime,
        end_time: localEndTime,
        venue_name: event.venue_name || '',
        location: event.location || '',
      });
    }
  }, [event]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = {
        ...prev,
        [name]: value
      };
      
      // If start_time changes and end_time is set, validate it
      if (name === 'start_time' && updated.end_time) {
        const startTime = new Date(updated.start_time);
        const endTime = new Date(updated.end_time);
        if (endTime <= startTime) {
          // Clear end_time if it becomes invalid
          updated.end_time = '';
        }
      }
      
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Validate end time is after start time
      if (formData.end_time) {
        const startTime = new Date(formData.start_time);
        const endTime = new Date(formData.end_time);
        
        if (endTime <= startTime) {
          setError('End time must be after start time');
          setIsSubmitting(false);
          return;
        }
      }

      // Convert local datetime to ISO string
      const startTime = new Date(formData.start_time);
      const endTime = formData.end_time ? new Date(formData.end_time) : null;
      
      const eventData = {
        title: formData.title,
        description: formData.description,
        start_time: startTime.toISOString(),
        end_time: endTime ? endTime.toISOString() : null,
        venue_name: formData.venue_name,
        location: formData.location || null,
      };

      await onSubmit(eventData);
    } catch (err) {
      setError(err.message || 'Failed to save event');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="event-form-container">
      <div className="event-form-header">
        <h2>{event ? 'Edit Event' : 'Create New Event'}</h2>
        <p className="form-subtitle">
          {event ? 'Update your event details' : 'Fill in the details to create your event'}
        </p>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="event-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="title">Event Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="e.g., Summer Music Festival 2024"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your event..."
            rows={4}
            required
            disabled={isSubmitting}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="start_time">Start Date & Time *</label>
            <input
              type="datetime-local"
              id="start_time"
              name="start_time"
              value={formData.start_time}
              onChange={handleChange}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="end_time">End Date & Time</label>
            <input
              type="datetime-local"
              id="end_time"
              name="end_time"
              value={formData.end_time}
              onChange={handleChange}
              min={formData.start_time || ''}
              disabled={isSubmitting || !formData.start_time}
            />
            {formData.end_time && formData.start_time && new Date(formData.end_time) <= new Date(formData.start_time) && (
              <span className="field-error">End time must be after start time</span>
            )}
            {!formData.start_time && (
              <p className="field-hint">Please set start time first</p>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="venue_name">Venue Name *</label>
            <input
              type="text"
              id="venue_name"
              name="venue_name"
              value={formData.venue_name}
              onChange={handleChange}
              placeholder="e.g., Central Park"
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., New York, NY or Full Address"
              disabled={isSubmitting}
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : (event ? 'Update Event' : 'Create Event')}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EventForm;

