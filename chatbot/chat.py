from flask import Flask, request, jsonify, send_from_directory
import google.generativeai as genai
import os
import re
import uuid

app = Flask(__name__)

API_KEY = 'AlzaSyA1DrObzBYu1AAal6Pa1xv2UyTXeZ-9mkl'
MODEL_NAME = "gemini-1.5-flash"
genai.configure(api_key=API_KEY)
model = genai.GenerativeModel(MODEL_NAME)

chat_sessions = {}
chat_histories = {}


def is_list_request(text):
    keywords = ["list", "names only", "only crops", "bullet points", "just the names"]
    return any(kw in text.lower() for kw in keywords)


def clean_crop_list(text):
    lines = text.splitlines()
    cleaned = []
    for line in lines:
        line = line.strip()
        if re.match(r'^[-*•]\s*(.+)', line):
            cleaned.append(line.lstrip('-*• ').strip())
        elif re.match(r'^\d+[\.\)]\s*(.+)', line):
            cleaned.append(re.sub(r'^\d+[\.\)]\s*', '', line).strip())
        elif len(line.split()) <= 4 and len(line) > 0:
            cleaned.append(line)
    cleaned = list(dict.fromkeys(cleaned))
    if not cleaned:
        return text
    return "\n".join(f"- {item}" for item in cleaned)


def remove_format_symbols(text):
    text = re.sub(r'\*+', '', text)
    text = re.sub(r'^[-•]\s*', '', text, flags=re.MULTILINE)
    text = re.sub(r'[_`#]', '', text)
    return text


@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    user_message = data.get("message", "").strip()
    session_id = data.get("session_id")

    if not session_id:
        session_id = str(uuid.uuid4())

    chat = chat_sessions.get(session_id)
    if user_message.lower() in ["reset", "start over"]:
        chat = model.start_chat()
        chat_sessions[session_id] = chat
        chat_histories[session_id] = []
        return jsonify({"reply": "Conversation reset.", "session_id": session_id})
    if chat is None:
        chat = model.start_chat()
        chat.send_message("You are a helpful assistant providing clear and friendly answers.")
        chat_sessions[session_id] = chat
        chat_histories[session_id] = []

    if is_list_request(user_message):
        prompt = ("List ONLY the names of crops grown in India during summer as a single bullet list, "
                  "with one crop per line, and absolutely no extra descriptions or greetings.")
        response = chat.send_message(prompt)
        reply = clean_crop_list(response.text)
    else:
        response = chat.send_message(user_message)
        reply = response.text

    reply = remove_format_symbols(reply)

    chat_histories.setdefault(session_id, []).append({"sender": "user", "text": user_message})
    chat_histories[session_id].append({"sender": "bot", "text": reply})

    return jsonify({"reply": reply, "session_id": session_id})


@app.route("/translate", methods=["POST"])
def translate():
    data = request.json
    text = data.get("text", "").strip()
    source_lang = data.get("source_lang", "en")
    target_lang = data.get("target_lang", "en")

    if not text:
        return jsonify({"translated_text": ""})

    chat = model.start_chat()
    chat.send_message("You are a professional translator.")
    prompt = f"Translate the following text from {source_lang} to {target_lang}:\n\n{text}"
    response = chat.send_message(prompt)
    translated_text = response.text.strip()

    return jsonify({"translated_text": translated_text})


@app.route("/history", methods=["GET"])
def get_histories():
    result = []
    for sid, msgs in chat_histories.items():
        if msgs:
            title = msgs[0]["text"][:40] + ("..." if len(msgs[0]["text"]) > 40 else "")
        else:
            title = "New Chat"
        result.append({"session_id": sid, "title": title})
    return jsonify({"sessions": result})


@app.route("/history/<session_id>", methods=["GET"])
def get_history(session_id):
    return jsonify({"history": chat_histories.get(session_id, [])})


@app.route("/")
def index():
    return send_from_directory("", "index.html")


if __name__ == '__main__':
    app.run(debug=True,port=5003)
