from app.database import SessionLocal
from app.models.user import User
import bcrypt

db = SessionLocal()

# Eliminar usuarios anteriores
try:
    db.query(User).delete()
    db.commit()
except:
    pass

# Crear contraseña hasheada con bcrypt directamente
password = b'admin123'
salt = bcrypt.gensalt()
hashed = bcrypt.hashpw(password, salt).decode('utf-8')

admin = User(
    email='admin@helpdesk.com',
    hashed_password=hashed,
    full_name='Administrador',
    role='admin',
    is_active=True
)

db.add(admin)
db.commit()
db.refresh(admin)

print("✅ Usuario creado")
print("Email: admin@helpdesk.com")
print("Password: admin123")
print(f"ID: {admin.id}")

db.close()
