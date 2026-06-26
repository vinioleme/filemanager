from datetime import datetime
from app.extensions import db

class File(db.Model):
    __tablename__ = 'files'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    nome = db.Column(db.String(255), nullable=False)
    chave = db.Column(db.String(255), unique=True, nullable=False)
    mime = db.Column(db.String(100), nullable=False)
    tamanho = db.Column(db.Integer, nullable=False)
    criado_em = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'nome': self.nome,
            'chave': self.chave,
            'mime': self.mime,
            'tamanho': self.tamanho,
            'criado_em': self.criado_em.isoformat() if self.criado_em else None
        }
