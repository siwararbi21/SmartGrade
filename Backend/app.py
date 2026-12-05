
from flask import Flask, request, jsonify, send_from_directory
import joblib
import pandas as pd

app = Flask(__name__, static_folder=".", static_url_path="")

try:
    from flask_cors import CORS
    CORS(app)
except ImportError:
    pass

# Charger le modèle Machine Learning
bundle = joblib.load("model.pkl")
model = bundle["model"]
FEATURES = bundle["features"]

# Limites des valeurs acceptées
LIMITS = {
    "age": (15, 25),
    "studytime": (1, 4),
    "failures": (0, 4),
    "absences": (0, 100),
    "G1": (0, 20),
    "G2": (0, 20)
}

# Dernière prédiction partagée entre les deux interfaces
latest_prediction = None


@app.route("/")
def home():
    return send_from_directory(".", "index.html")


@app.route("/predict", methods=["POST"])
def predict():
    global latest_prediction

    data = request.get_json(silent=True)

    if not data:
        return jsonify(error="Corps JSON manquant"), 400

    row = {}

    # Vérifier les champs et leurs valeurs
    for feature in FEATURES:
        if feature not in data:
            return jsonify(
                error=f"Champ manquant : {feature}"
            ), 400

        try:
            value = float(data[feature])
        except (TypeError, ValueError):
            return jsonify(
                error=f"Valeur invalide pour {feature}"
            ), 400

        minimum, maximum = LIMITS[feature]

        if not minimum <= value <= maximum:
            return jsonify(
                error=f"{feature} doit être entre {minimum} et {maximum}"
            ), 400

        row[feature] = value

    # Faire la prédiction avec le modèle
    dataframe = pd.DataFrame([row])[FEATURES]

    prediction = float(model.predict(dataframe)[0])
    prediction = round(min(max(prediction, 0), 20), 2)

    # Enregistrer la dernière prédiction et les données utilisées
    latest_prediction = {
        "predicted_G3": prediction,
        "student_data": row
    }

    return jsonify(
        predicted_G3=prediction,
        student_data=row,
        note="Estimation pédagogique, pas une décision officielle."
    )


@app.route("/latest-prediction", methods=["GET"])
def get_latest_prediction():
    return jsonify(latest_prediction)


@app.route("/clear-latest", methods=["POST"])
def clear_latest_prediction():
    global latest_prediction
    latest_prediction = None
    return jsonify(success=True)


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True,
        use_reloader=False
    )
