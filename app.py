import json
from pathlib import Path
from flask import Flask, render_template, jsonify

app = Flask(__name__)

SCHEDULE_FILE = Path(__file__).parent / "schedule.json"

with open(SCHEDULE_FILE) as f:
    SCHEDULES = json.load(f)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/schedule")
def get_schedule():
    return jsonify(SCHEDULES)


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
