"""Add read tracking to chat participants

Revision ID: 002_read_tracking
Revises: 001_initial
Create Date: 2025-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '002_read_tracking'
down_revision = '001_initial'
branch_labels = None
depends_on = None


def upgrade():
    # Add last_read_message_id column to chat_participants
    op.add_column('chat_participants', 
        sa.Column('last_read_message_id', sa.String(), nullable=True)
    )
    
    # Add foreign key constraint
    op.create_foreign_key(
        'fk_chat_participants_last_read_message',
        'chat_participants', 'messages',
        ['last_read_message_id'], ['id']
    )


def downgrade():
    # Drop foreign key constraint
    op.drop_constraint(
        'fk_chat_participants_last_read_message',
        'chat_participants',
        type_='foreignkey'
    )
    
    # Drop column
    op.drop_column('chat_participants', 'last_read_message_id')

