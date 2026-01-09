"""Add draft_text to user_behavior_events

Revision ID: 005_draft_text
Revises: 004_drafts_patterns
Create Date: 2025-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '005_draft_text'
down_revision = '004_drafts_patterns'
branch_labels = None
depends_on = None


def upgrade():
    # Add draft_text column to user_behavior_events table
    op.add_column('user_behavior_events', 
        sa.Column('draft_text', sa.Text(), nullable=True)
    )


def downgrade():
    # Drop draft_text column
    op.drop_column('user_behavior_events', 'draft_text')

