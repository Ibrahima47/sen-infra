"""add images column to infrastructures

Revision ID: 5fb105b5a86a
Revises: 
Create Date: 2025-11-13 11:14:45.166541

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '5fb105b5a86a'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade():
    op.add_column('infrastructures', sa.Column('images', sa.JSON(), nullable=True))

def downgrade():
    op.drop_column('infrastructures', 'images')