"""Add file attachment fields to messages

Revision ID: 006_file_attachments
Revises: 005_draft_text
Create Date: 2025-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '006_file_attachments'
down_revision = '005_draft_text'
branch_labels = None
depends_on = None


def upgrade():
    # Add file attachment columns to messages table
    op.add_column('messages', 
        sa.Column('file_url', sa.String(), nullable=True)
    )
    op.add_column('messages', 
        sa.Column('file_name', sa.String(), nullable=True)
    )
    op.add_column('messages', 
        sa.Column('file_type', sa.String(), nullable=True)
    )
    op.add_column('messages', 
        sa.Column('file_size', sa.Integer(), nullable=True)
    )


def downgrade():
    # Drop file attachment columns
    op.drop_column('messages', 'file_size')
    op.drop_column('messages', 'file_type')
    op.drop_column('messages', 'file_name')
    op.drop_column('messages', 'file_url')

