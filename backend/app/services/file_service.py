import os
import uuid
from flask import current_app
from app.extensions import db
from app.models.file import File
from app.utils.validators import allowed_file
from werkzeug.utils import secure_filename

class FileService:
    @staticmethod
    def upload_file(user_id, file):
        if not file or file.filename == '':
            return {'error': 'Nenhum arquivo enviado'}, 400

        filename = secure_filename(file.filename)
        if not allowed_file(filename):
            return {'error': 'Tipo de arquivo não permitido ou extensão inválida'}, 400

        # Generate unique storage key
        file_ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
        chave = f"{uuid.uuid4().hex}.{file_ext}" if file_ext else uuid.uuid4().hex

        upload_folder = current_app.config['UPLOAD_FOLDER']
        filepath = os.path.join(upload_folder, chave)

        try:
            # Save file physically
            file.save(filepath)
            
            # Get details
            tamanho = os.path.getsize(filepath)
            mime = file.content_type or 'application/octet-stream'

            # Save to Database
            new_file = File(
                user_id=user_id,
                nome=filename,
                chave=chave,
                mime=mime,
                tamanho=tamanho
            )
            db.session.add(new_file)
            db.session.commit()

            return {'message': 'Arquivo enviado com sucesso', 'file': new_file.to_dict()}, 201

        except Exception as e:
            if os.path.exists(filepath):
                os.remove(filepath)
            return {'error': f'Falha ao processar upload: {str(e)}'}, 500

    @staticmethod
    def list_files(user_id):
        try:
            files = File.query.filter_by(user_id=user_id).order_by(File.criado_em.desc()).all()
            return [f.to_dict() for f in files], 200
        except Exception as e:
            return {'error': f'Erro ao listar arquivos: {str(e)}'}, 500

    @staticmethod
    def get_file_for_download(user_id, file_id):
        file_record = File.query.filter_by(id=file_id).first()
        if not file_record:
            return {'error': 'Arquivo não encontrado'}, 404

        if str(file_record.user_id) != str(user_id):
            return {'error': 'Não autorizado'}, 403

        upload_folder = current_app.config['UPLOAD_FOLDER']
        filepath = os.path.join(upload_folder, file_record.chave)

        if not os.path.exists(filepath):
            return {'error': 'Arquivo físico não encontrado'}, 404

        return {
            'filepath': filepath,
            'filename': file_record.nome,
            'mime': file_record.mime
        }, 200

    @staticmethod
    def delete_file(user_id, file_id):
        file_record = File.query.filter_by(id=file_id).first()
        if not file_record:
            return {'error': 'Arquivo não encontrado'}, 404

        if str(file_record.user_id) != str(user_id):
            return {'error': 'Não autorizado'}, 403

        upload_folder = current_app.config['UPLOAD_FOLDER']
        filepath = os.path.join(upload_folder, file_record.chave)

        try:
            # Delete physical file
            if os.path.exists(filepath):
                os.remove(filepath)
            
            # Delete DB record
            db.session.delete(file_record)
            db.session.commit()

            return {'message': 'Arquivo excluído com sucesso'}, 200
        except Exception as e:
            return {'error': f'Falha ao excluir arquivo: {str(e)}'}, 500
