from flask import Blueprint, request, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.services.file_service import FileService

files_bp = Blueprint('files', __name__)

@files_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload():
    user_id = get_jwt_identity()
    if 'file' not in request.files:
        return jsonify({'error': 'Arquivo não enviado'}), 400
    
    file = request.files['file']
    res, status = FileService.upload_file(user_id, file)
    return jsonify(res), status

@files_bp.route('', methods=['GET'])
@jwt_required()
def list_files():
    user_id = get_jwt_identity()
    res, status = FileService.list_files(user_id)
    return jsonify(res), status

@files_bp.route('/<int:file_id>/download', methods=['GET'])
@jwt_required()
def download(file_id):
    user_id = get_jwt_identity()
    res, status = FileService.get_file_for_download(user_id, file_id)
    
    if status != 200:
        return jsonify(res), status
        
    return send_file(
        res['filepath'],
        mimetype=res['mime'],
        as_attachment=True,
        download_name=res['filename']
    )

@files_bp.route('/<int:file_id>', methods=['DELETE'])
@jwt_required()
def delete_file(file_id):
    user_id = get_jwt_identity()
    res, status = FileService.delete_file(user_id, file_id)
    return jsonify(res), status
