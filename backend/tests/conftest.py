import os

# Fake settings, so tests never touch your real database
os.environ["DATABASE_URL"] = "postgresql://u:p@localhost/test"
os.environ["JWT_SECRET"] = "x" * 40
