"""
database.py — Sets up our connection to the SQLite database.

WHAT IS A DATABASE?
    A database is like a spreadsheet that our app uses to store data permanently.
    SQLite is a simple database that stores everything in a single file (app.db).
    It's perfect for learning and small projects.

WHAT IS SQLAlchemy?
    Instead of writing raw SQL like "SELECT * FROM users WHERE id = 1",
    SQLAlchemy lets us use Python code: User.query.get(1)
    This is called an ORM (Object-Relational Mapper).

HOW THIS FILE WORKS:
    1. We create a "database engine" — the connection to our database file
    2. We create a "session factory" — sessions are like conversations with the DB
    3. We create a "base class" — all our database tables will inherit from this
    4. We provide a helper function to get a database session for each request
"""

# SQLAlchemy imports for database setup
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# =============================================================================
# DATABASE URL — Where our database file lives
# "sqlite:///./app.db" means:
#   - sqlite:    Use SQLite (the database type)
#   - ///./      Look in the current directory
#   - app.db     The database file name
# =============================================================================
DATABASE_URL = "sqlite:///./app.db"

# =============================================================================
# ENGINE — The core connection to the database
# Think of it as the "pipe" between our Python code and the database file.
#
# connect_args={"check_same_thread": False}
#   This is SQLite-specific. SQLite normally only allows one thread to use it.
#   We disable that check because our web server uses multiple threads.
# =============================================================================
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}  # Required for SQLite + FastAPI
)

# =============================================================================
# SESSION FACTORY — Creates database sessions
# A "session" is like opening a conversation with the database:
#   - You can ask questions (queries)
#   - You can make changes (inserts, updates, deletes)
#   - When you're done, you "commit" (save) or "rollback" (undo)
#
# autocommit=False: We manually decide when to save changes
# autoflush=False:  We manually decide when to sync with the database
# =============================================================================
SessionLocal = sessionmaker(
    autocommit=False,  # Don't auto-save — we control when to save
    autoflush=False,   # Don't auto-sync — we control when to sync
    bind=engine        # Connect sessions to our engine (database)
)

# =============================================================================
# BASE CLASS — The parent class for all our database models (tables)
# When we create a class like "class User(Base):", SQLAlchemy knows
# to create a database table for it.
# =============================================================================
Base = declarative_base()


def get_db():
    """
    Get a database session for handling a single request.

    HOW THIS WORKS (it's a "generator function" — note the 'yield'):
        1. Creates a new database session
        2. 'yield' gives the session to whoever asked for it
        3. After they're done (even if an error occurred), 'finally' runs
        4. The session is closed, freeing up resources

    WHY USE 'yield' INSTEAD OF 'return'?
        'yield' is special — it pauses the function and comes back later.
        This lets us GUARANTEE the session gets closed after each request,
        preventing database connection leaks.

    This function is used as a FastAPI "dependency" — FastAPI automatically
    calls it for each incoming request and cleans up when the request is done.
    """
    # Create a new session (start a conversation with the database)
    db = SessionLocal()
    try:
        # Give the session to the route handler that needs it
        yield db
    finally:
        # ALWAYS close the session when done (even if there was an error)
        # This prevents "connection leaks" — leaving unused connections open
        db.close()
