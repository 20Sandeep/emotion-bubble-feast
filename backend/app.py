from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app) 

emotions = []

@app.route('/api/addEmotion', methods=['POST'])
def add_emotion():
    data = request.get_json()
    emotions.append(data)
    return jsonify({"message": "Emotion added", "data": data}), 201

@app.route('/api/getEmotions', methods=['GET'])
def get_emotions():
    return jsonify(emotions)

@app.route('/api/updateEmotion/<int:index>', methods=['PUT'])
def update_emotion(index):
    if 0 <= index < len(emotions):
        data = request.get_json()
        emotions[index] = data
        return jsonify({"message": "Emotion updated", "data": data})
    return jsonify({"error": "Emotion not found"}), 404

@app.route('/api/deleteEmotion/<int:index>', methods=['DELETE'])
def delete_emotion(index):
    if 0 <= index < len(emotions):
        deleted = emotions.pop(index)
        return jsonify({"message": "Emotion deleted", "deleted": deleted})
    return jsonify({"error": "Emotion not found"}), 404

if __name__ == '__main__':
    app.run(debug=True)
