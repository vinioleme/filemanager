from app.extensions import db
from app.models.user import User
from app.utils.validators import validate_email, validate_password
from flask_jwt_extended import create_access_token
from datetime import timedelta

class AuthService:
    @staticmethod
    def register(email, password):
        email = email.strip() if email else ""
        if not validate_email(email):
            return {'error': 'E-mail inválido'}, 400
        
        if not validate_password(password):
            return {'error': 'A senha deve conter no mínimo 6 caracteres'}, 400

        existing_user = User.query.filter_by(email=email).first()
        if existing_user:
            return {'error': 'E-mail já cadastrado'}, 409

        new_user = User(email=email)
        new_user.set_password(password)
        
        db.session.add(new_user)
        db.session.commit()
        
        return {'message': 'Usuário cadastrado com sucesso'}, 201

    @staticmethod
    def login(email, password):
        email = email.strip() if email else ""
        user = User.query.filter_by(email=email).first()
        
        if not user or not user.check_password(password):
            return {'error': 'E-mail ou senha incorretos'}, 401

        # Generate JWT token valid for 24 hours
        access_token = create_access_token(identity=str(user.id), expires_delta=timedelta(days=1))
        
        return {
            'message': 'Login realizado com sucesso',
            'token': access_token,
            'user': user.to_dict()
        }, 200
