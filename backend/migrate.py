#!/usr/bin/env python
"""
Database migration helper script
Usage:
    python migrate.py upgrade    # Run all pending migrations
    python migrate.py downgrade   # Rollback last migration
    python migrate.py revision    # Create new migration
    python migrate.py current     # Show current migration
    python migrate.py history     # Show migration history
"""
import sys
from alembic.config import Config
from alembic import command
from config import Config as AppConfig

def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    
    alembic_cfg = Config("alembic.ini")
    alembic_cfg.set_main_option("sqlalchemy.url", AppConfig.DATABASE_URL)
    
    action = sys.argv[1].lower()
    
    if action == "upgrade":
        print("Running database migrations...")
        command.upgrade(alembic_cfg, "head")
        print("✓ Migrations completed successfully!")
    elif action == "downgrade":
        print("Rolling back last migration...")
        command.downgrade(alembic_cfg, "-1")
        print("✓ Rollback completed!")
    elif action == "revision":
        message = sys.argv[2] if len(sys.argv) > 2 else "auto migration"
        print(f"Creating new migration: {message}")
        command.revision(alembic_cfg, autogenerate=True, message=message)
        print("✓ Migration file created!")
    elif action == "current":
        command.current(alembic_cfg)
    elif action == "history":
        command.history(alembic_cfg)
    else:
        print(f"Unknown action: {action}")
        print(__doc__)
        sys.exit(1)

if __name__ == "__main__":
    main()

