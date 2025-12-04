# Quick Fix for 500 Error

The 500 error is because the `telegram_bot_token` column doesn't exist in your database yet.

## Option 1: Run SQL directly (Recommended)

Connect to your PostgreSQL database and run:

```sql
ALTER TABLE organisers ADD COLUMN IF NOT EXISTS telegram_bot_token VARCHAR(255);
```

## Option 2: Run the migration script

If you have Python access with the same environment as your server:

```bash
cd backend
python init_db.py
```

## Option 3: Create tables for new models

Also create the new tables for conversation history and user contexts:

```sql
-- Create conversation_history table
CREATE TABLE IF NOT EXISTS conversation_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    telegram_chat_id BIGINT NOT NULL,
    organiser_id UUID NOT NULL,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversation_chat ON conversation_history(telegram_chat_id, created_at);
CREATE INDEX IF NOT EXISTS idx_conversation_organiser ON conversation_history(organiser_id);

-- Create user_contexts table
CREATE TABLE IF NOT EXISTS user_contexts (
    telegram_chat_id BIGINT PRIMARY KEY,
    telegram_user_id BIGINT NOT NULL,
    telegram_username VARCHAR(255),
    organiser_id UUID NOT NULL,
    user_id UUID,
    event_id UUID,
    state VARCHAR(50) NOT NULL DEFAULT 'start',
    collected_data JSONB DEFAULT '{}',
    payment_intent_id VARCHAR(255),
    last_interaction_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_context_organiser ON user_contexts(organiser_id, state);
```

## After Migration

1. Restart your backend server
2. The 500 error should be resolved
3. You can now configure your Telegram bot in the dashboard

