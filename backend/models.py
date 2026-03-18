"""
models.py — Defines the structure of our database tables.

WHAT IS A MODEL?
    A model is a Python class that represents a database table.
    Each instance (object) of the class = one row in the table.
    Each attribute of the class = one column in the table.

    Example: The User class below creates a "users" table:
    ┌────┬──────────────────┬───────────────┬─────────────────────┐
    │ id │ email            │ name          │ created_at          │
    ├────┼──────────────────┼───────────────┼─────────────────────┤
    │ 1  │ alice@gmail.com  │ Alice Smith   │ 2024-01-15 10:30:00 │
    │ 2  │ bob@gmail.com    │ Bob Johnson   │ 2024-01-16 14:22:00 │
    └────┴──────────────────┴───────────────┴─────────────────────┘
"""

# datetime — Python's built-in module for working with dates and times
from datetime import datetime

# SQLAlchemy imports for defining table columns
from sqlalchemy import Column, Integer, String, DateTime, Boolean

# Import our Base class — all models must inherit from it
from database import Base


class User(Base):
    """
    User model — Represents a user account in our application.

    Each person who signs up (via Google OAuth) gets one row in this table.
    We store their Google info so we can recognize them when they log in again.

    TABLE NAME: "users" (set by __tablename__)
    """

    # __tablename__ tells SQLAlchemy what to name the actual database table
    # Convention: use lowercase, plural form of the model name
    __tablename__ = "users"

    # =========================================================================
    # COLUMNS — Each line below creates a column in the "users" table
    # =========================================================================

    # id: A unique number for each user (auto-incremented: 1, 2, 3, ...)
    # primary_key=True means this column uniquely identifies each row
    # index=True means the database creates a fast-lookup index on this column
    id = Column(Integer, primary_key=True, index=True)

    # email: The user's email address from Google
    # unique=True means no two users can have the same email
    # index=True for fast lookups (we search by email often)
    email = Column(String, unique=True, index=True, nullable=False)

    # name: The user's display name from Google (e.g., "Alice Smith")
    # nullable=True means this field is optional (can be empty/None)
    name = Column(String, nullable=True)

    # picture: URL to the user's Google profile picture
    # We display this in the app's navigation bar
    picture = Column(String, nullable=True)

    # google_id: The unique ID Google assigns to this user
    # This never changes, even if they change their email
    # unique=True ensures one Google account = one app account
    google_id = Column(String, unique=True, nullable=False)

    # is_active: Whether this account is enabled
    # We could set this to False to "soft delete" (disable) an account
    # default=True means new accounts are active by default
    is_active = Column(Boolean, default=True)

    # created_at: When this account was created
    # default=datetime.utcnow means it automatically records the current time
    # NOTE: We pass the function itself (utcnow), NOT utcnow() — no parentheses!
    #       This way it calls the function when each row is created, not just once.
    created_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        """
        __repr__ defines how this object looks when printed.
        Useful for debugging. Example output: <User alice@gmail.com>

        Without this, printing a User would show something unhelpful like:
        <models.User object at 0x7f8b8c0d3a90>
        """
        return f"<User {self.email}>"
