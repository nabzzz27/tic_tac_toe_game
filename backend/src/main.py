# backend/src/main.py
from flask import Flask, jsonify, request
from flask_socketio import SocketIO
from ai_service import create_ai_player

app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins="*") # Allow all origins for local dev

@app.route('/')
def hello_world():
    return jsonify(message='Hello from Flask Backend!')

@app.route('/api/ai-move', methods=['POST'])
def get_ai_move():
    try:
        data = request.get_json()
        
        # Validate input
        if not data or 'board' not in data or 'difficulty' not in data:
            return jsonify({'error': 'Missing board or difficulty parameter'}), 400
        
        board = data['board']
        difficulty = data['difficulty']
        ai_symbol = data.get('aiSymbol', 'O')
        
        # Validate board format
        if not isinstance(board, list) or len(board) != 9:
            return jsonify({'error': 'Board must be a list of 9 elements'}), 400
        
        # Create AI player and get move
        ai_player = create_ai_player(difficulty, ai_symbol)
        move = ai_player.get_move(board)
        
        return jsonify({
            'move': move,
            'difficulty': difficulty,
            'aiSymbol': ai_symbol
        })
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    socketio.run(app, debug=True)