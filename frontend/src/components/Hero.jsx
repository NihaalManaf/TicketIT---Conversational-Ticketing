import React from 'react'
import './Hero.css'

function Hero() {
  return (
    <section className="hero">
      <div className="hero-container">
        <div className="hero-content">
          <h1 className="hero-title">
            Event Ticketing
            <span className="gradient-text"> Made Simple</span>
          </h1>
          <p className="hero-description">
            Sell tickets effortlessly through Telegram. AI-powered conversations, 
            seamless payments, and instant ticket delivery. Everything you need 
            to manage your events.
          </p>
          <div className="hero-cta">
            <button className="btn btn-primary">
              Get Started
            </button>
            <button className="btn btn-secondary">
              Learn More
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card">
            <div className="card-glow"></div>
            <div className="ticket-preview">
              <div className="ticket-header">
                <span className="ticket-icon">🎫</span>
                <span className="ticket-code">TKT-ABC123</span>
              </div>
              <div className="ticket-content">
                <h3>Your Event Name</h3>
                <p>December 15, 2024</p>
                <div className="qr-placeholder">
                  <div className="qr-code">QR</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="hero-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>
    </section>
  )
}

export default Hero

