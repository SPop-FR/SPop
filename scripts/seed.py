"""Script to inject a test user into the database."""

from app.core.security import get_password_hash
from app.db.database import SessionLocal
from app.models.user import User


def seed_db():
    # Ouvre une session avec la base de données
    db = SessionLocal()

    # Vérifie si l'utilisateur existe déjà pour éviter les doublons
    existing_user = db.query(User).filter(User.email == "test@spop.fr").first()

    if not existing_user:
        # Crée un faux bénévole avec un mot de passe connu mais bien haché
        test_user = User(
            email="test@spop.fr",
            hashed_password=get_password_hash("Soleil2026!"),
            first_name="Jean",
            last_name="Testeur",
            has_driving_license=True,
            is_active=True,
            is_admin=True,
        )
        db.add(test_user)
        db.commit()
        print("Utilisateur de test créé avec succès : test@spop.fr / Soleil2026!")
    else:
        print("L'utilisateur de test existe déjà.")

    db.close()


if __name__ == "__main__":
    seed_db()
