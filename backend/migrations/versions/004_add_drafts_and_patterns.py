"""Add twin_drafts and learned_patterns tables

Revision ID: 004_drafts_patterns
Revises: 003_phone_number
Create Date: 2025-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = '004_drafts_patterns'
down_revision = '003_phone_number'
branch_labels = None
depends_on = None


def upgrade():
    # Create twin_drafts table
    op.create_table(
        'twin_drafts',
        sa.Column('id', sa.String(), nullable=False),
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('chat_id', sa.String(), nullable=False),
        sa.Column('draft_text', sa.Text(), nullable=False),
        sa.Column('confidence', sa.Float(), nullable=False),
        sa.Column('reasoning', sa.Text(), nullable=True),
        sa.Column('style_tags', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('was_used', sa.String(), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.ForeignKeyConstraint(['chat_id'], ['chats.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_twin_drafts_user_id'), 'twin_drafts', ['user_id'], unique=False)
    op.create_index(op.f('ix_twin_drafts_created_at'), 'twin_drafts', ['created_at'], unique=False)
    
    # Create learned_patterns table
    op.create_table(
        'learned_patterns',
        sa.Column('id', sa.String(), nullable=False),
        sa.Column('user_id', sa.String(), nullable=False),
        sa.Column('pattern', sa.Text(), nullable=False),
        sa.Column('pattern_type', sa.String(), nullable=False),
        sa.Column('frequency', sa.Integer(), nullable=True, server_default='1'),
        sa.Column('confidence', sa.Float(), nullable=True, server_default='0.5'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_learned_patterns_user_id'), 'learned_patterns', ['user_id'], unique=False)
    op.create_index(op.f('ix_learned_patterns_created_at'), 'learned_patterns', ['created_at'], unique=False)


def downgrade():
    # Drop learned_patterns table
    op.drop_index(op.f('ix_learned_patterns_created_at'), table_name='learned_patterns')
    op.drop_index(op.f('ix_learned_patterns_user_id'), table_name='learned_patterns')
    op.drop_table('learned_patterns')
    
    # Drop twin_drafts table
    op.drop_index(op.f('ix_twin_drafts_created_at'), table_name='twin_drafts')
    op.drop_index(op.f('ix_twin_drafts_user_id'), table_name='twin_drafts')
    op.drop_table('twin_drafts')

