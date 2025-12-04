"""
Database initialization script
Creates all tables defined in the models
"""
from sqlalchemy import text
from app.core.database import engine, Base
from app.models import (
    Organiser,
    User,
    Event,
    Payment,
    Ticket,
    TicketJob,
    ConversationHistory,
    UserContext
)

def migrate_schema():
    """Migrate database schema"""
    print("Migrating database schema...")
    try:
        with engine.begin() as conn:  # Use begin() for automatic transaction management
            conn.execute(text("""
                DO $$ 
                BEGIN
                    -- Events table migrations
                    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                                   WHERE table_name='events' AND column_name='end_time') THEN
                        ALTER TABLE events ADD COLUMN end_time TIMESTAMPTZ;
                        RAISE NOTICE 'Added end_time column';
                    END IF;
                    
                    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                                   WHERE table_name='events' AND column_name='location') THEN
                        ALTER TABLE events ADD COLUMN location VARCHAR(255);
                        RAISE NOTICE 'Added location column';
                    END IF;
                    
                    IF EXISTS (SELECT 1 FROM information_schema.columns 
                               WHERE table_name='events' AND column_name='is_public') THEN
                        ALTER TABLE events DROP COLUMN is_public;
                        RAISE NOTICE 'Removed is_public column';
                    END IF;
                    
                    IF EXISTS (SELECT 1 FROM information_schema.columns 
                               WHERE table_name='events' AND column_name='city') THEN
                        ALTER TABLE events DROP COLUMN city;
                        RAISE NOTICE 'Removed city column';
                    END IF;
                    
                    -- Organisers table migrations
                    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                                   WHERE table_name='organisers' AND column_name='telegram_bot_token') THEN
                        ALTER TABLE organisers ADD COLUMN telegram_bot_token VARCHAR(255);
                        RAISE NOTICE 'Added telegram_bot_token column';
                    END IF;
                END $$;
            """))
        print("✅ Schema migration completed!")
    except Exception as e:
        print(f"❌ Error migrating schema: {e}")
        raise

def init_db():
    """Create all database tables"""
    print("Creating database tables...")
    try:
        # Create all tables
        Base.metadata.create_all(bind=engine)
        
        # Migrate schema if needed
        migrate_schema()
        
        print("✅ Database tables created successfully!")
    except Exception as e:
        print(f"❌ Error creating tables: {e}")
        print("\nMake sure:")
        print("1. PostgreSQL is running")
        print("2. DATABASE_URL in .env is correct")
        print("3. The database exists (CREATE DATABASE ticketit;)")
        raise

if __name__ == "__main__":
    init_db()

