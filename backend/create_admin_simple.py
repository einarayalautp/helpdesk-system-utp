import sys
sys.path.insert(0, '/app')

from app.database import SessionLocal, engine, Base
from sqlalchemy import text

# Crear todas las tablas
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# Eliminar usuarios anteriores
db.execute(text("DELETE FROM users"))
db.commit()

# Insertar usuario directamente con SQL
query = text("""
INSERT INTO users (email, hashed_password, full_name, role, is_active, created_at, updated_at)
VALUES (:email, :password, :name, :role, :active, NOW(), NOW())
""")

# Usar un hash simple para testing
db.execute(query, {
    'email': 'admin@helpdesk.com',
    'password': '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYqVbN5P3ZO',  # Hash de "admin123"
    'name': 'Administrador',
    'role': 'admin',
    'active': True
})

db.commit()

# Verificar
result = db.execute(text("SELECT * FROM users")).fetchall()
for row in result:
    print(f"Usuario: {row[1]}, Role: {row[4]}")

db.close()
