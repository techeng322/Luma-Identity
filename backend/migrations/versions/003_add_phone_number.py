"""Add phone_number to users

Revision ID: 003_phone_number
Revises: 002_read_tracking
Create Date: 2025-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '003_phone_number'
down_revision = '002_read_tracking'
branch_labels = None
depends_on = None


def upgrade():
    # Add phone_number column to users table
    op.add_column('users', 
        sa.Column('phone_number', sa.String(), nullable=True)
    )


def downgrade():
    # Drop phone_number column
    op.drop_column('users', 'phone_number')

