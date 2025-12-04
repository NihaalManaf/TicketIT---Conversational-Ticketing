import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import EventForm from './EventForm';
import EventDetails from './EventDetails';
import './Events.css';

function Events() {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, []);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      setError(null);
      const eventData = await apiClient.getMyEvent();
      setEvent(eventData);
    } catch (err) {
      if (err.message.includes('404') || err.message.includes('No event found')) {
        setEvent(null);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (eventData) => {
    try {
      const newEvent = await apiClient.createEvent(eventData);
      setEvent(newEvent);
      setShowForm(false);
      setIsEditing(false);
    } catch (err) {
      throw err;
    }
  };

  const handleUpdateEvent = async (eventId, eventData) => {
    try {
      const updatedEvent = await apiClient.updateEvent(eventId, eventData);
      setEvent(updatedEvent);
      setShowForm(false);
      setIsEditing(false);
    } catch (err) {
      throw err;
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      return;
    }

    try {
      await apiClient.deleteEvent(eventId);
      setEvent(null);
      setShowForm(false);
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="events-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading event...</p>
        </div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="events-container">
        <EventForm
          event={isEditing ? event : null}
          onSubmit={isEditing ? (data) => handleUpdateEvent(event.id, data) : handleCreateEvent}
          onCancel={handleCancel}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="events-container">
        <div className="error-state">
          <p className="error-message">{error}</p>
          <button onClick={fetchEvent} className="btn btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="events-container">
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <h2>No Event Created</h2>
          <p>Create your first event to start selling tickets</p>
          <button onClick={() => setShowForm(true)} className="btn btn-primary">
            Create Event
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="events-container">
      <EventDetails
        event={event}
        onEdit={handleEdit}
        onDelete={handleDeleteEvent}
      />
    </div>
  );
}

export default Events;

