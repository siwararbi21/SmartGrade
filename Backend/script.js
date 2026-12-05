
"use strict";

// ========================================
// 1. RÉCUPÉRATION DES ÉLÉMENTS HTML
// ========================================

const form = document.getElementById("predictionForm");

const predictButton = document.getElementById("predictButton");
const buttonText = document.getElementById("buttonText");

const errorMessage = document.getElementById("errorMessage");

const resultValue = document.getElementById("resultValue");
const resultStatus = document.getElementById("resultStatus");
const resultDescription = document.getElementById("resultDescription");
const resultCircle = document.getElementById("resultCircle");

let predictionChart = null;


// ========================================
// 2. CRÉATION DU GRAPHIQUE
// ========================================

function createChart() {
    const canvas = document.getElementById("predictionChart");

    predictionChart = new Chart(canvas, {
        type: "line",

        data: {
            labels: [
                "G1 - Première période",
                "G2 - Deuxième période",
                "G3 - Note prédite"
            ],

            datasets: [{
                label: "Performance de l'étudiant",
                data: [0, 0, 0],

                borderColor: "#6557e9",
                backgroundColor: "rgba(101, 87, 233, 0.10)",
                borderWidth: 3,

                pointRadius: 7,
                pointHoverRadius: 10,

                pointBackgroundColor: [
                    "#3b82f6",
                    "#8b5cf6",
                    "#10b981"
                ],

                pointBorderColor: "#ffffff",
                pointBorderWidth: 3,

                tension: 0.4,
                fill: true
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            interaction: {
                intersect: false,
                mode: "index"
            },

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    backgroundColor: "#171d3b",
                    padding: 12,

                    callbacks: {
                        label: function(context) {
                            return " Note : " + context.parsed.y + " / 20";
                        }
                    }
                }
            },

            scales: {
                y: {
                    min: 0,
                    max: 20,

                    title: {
                        display: true,
                        text: "Note / 20",
                        color: "#8490a8"
                    },

                    grid: {
                        color: "#edf0f7"
                    },

                    ticks: {
                        stepSize: 2,
                        color: "#8490a8"
                    }
                },

                x: {
                    grid: {
                        display: false
                    },

                    ticks: {
                        color: "#8490a8"
                    }
                }
            }
        }
    });
}


// ========================================
// 3. MISE À JOUR DU GRAPHIQUE
// ========================================

function updateChart(g1, g2, g3) {
    if (!predictionChart) return;

    predictionChart.data.datasets[0].data = [
        Number(g1),
        Number(g2),
        Number(g3)
    ];

    predictionChart.update();
}


// ========================================
// 4. VALIDATION DES DONNÉES
// ========================================

function validateForm() {
    const fields = [
        { id: "age", min: 15, max: 25 },
        { id: "studytime", min: 1, max: 4 },
        { id: "failures", min: 0, max: 4 },
        { id: "absences", min: 0, max: 100 },
        { id: "G1", min: 0, max: 20 },
        { id: "G2", min: 0, max: 20 }
    ];

    let valid = true;

    fields.forEach(field => {
        const input = document.getElementById(field.id);
        const value = input.value.trim();
        const number = Number(value);

        input.classList.remove("invalid");

        if (
            value === "" ||
            !Number.isFinite(number) ||
            number < field.min ||
            number > field.max
        ) {
            input.classList.add("invalid");
            valid = false;
        }
    });

    return valid;
}


// ========================================
// 5. AFFICHER LES ERREURS
// ========================================

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
}

function hideError() {
    errorMessage.textContent = "";
    errorMessage.style.display = "none";
}


// ========================================
// 6. AFFICHER LE RÉSULTAT
// ========================================

function displayResult(note) {
    resultValue.textContent = Number(note).toFixed(2);

    const percentage = (Number(note) / 20) * 360;

    resultCircle.style.background =
        `conic-gradient(#10b981 0deg ${percentage}deg, #e8eafa ${percentage}deg 360deg)`;

    if (note < 10) {
        resultStatus.textContent = "Résultat faible";
        resultStatus.style.color = "#e05252";

        resultDescription.textContent =
            "L'estimation indique que l'étudiant pourrait avoir besoin d'un accompagnement supplémentaire.";

    } else if (note < 14) {
        resultStatus.textContent = "Résultat moyen";
        resultStatus.style.color = "#d18a2e";

        resultDescription.textContent =
            "L'estimation indique une performance scolaire satisfaisante.";

    } else {
        resultStatus.textContent = "Très bon résultat";
        resultStatus.style.color = "#10a878";

        resultDescription.textContent =
            "L'estimation indique une bonne performance scolaire.";
    }
}


// ========================================
// 7. AFFICHER UNE PRÉDICTION PARTAGÉE
// ========================================

function displaySharedPrediction(data) {
    if (!data || !data.student_data) return;

    const student = data.student_data;
    const note = Number(data.predicted_G3);

    if (!Number.isFinite(note)) return;

    displayResult(note);

    updateChart(
        student.G1,
        student.G2,
        note
    );
}


// ========================================
// 8. ENVOYER LES DONNÉES À FLASK
// ========================================

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    hideError();

    if (!validateForm()) {
        showError(
            "Veuillez corriger les champs en rouge (valeurs hors limites ou vides)."
        );
        return;
    }

    const studentData = {
        age: Number(document.getElementById("age").value),
        studytime: Number(document.getElementById("studytime").value),
        failures: Number(document.getElementById("failures").value),
        absences: Number(document.getElementById("absences").value),
        G1: Number(document.getElementById("G1").value),
        G2: Number(document.getElementById("G2").value)
    };

    predictButton.disabled = true;
    buttonText.textContent = "Analyse en cours...";

    try {
        const response = await fetch("/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(studentData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Une erreur est survenue.");
        }

        displaySharedPrediction(result);

        document.getElementById("prediction").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {
        showError(
            "Impossible de joindre l'API Flask. Vérifiez que le serveur est lancé. Détail : "
            + error.message
        );

    } finally {
        predictButton.disabled = false;
        buttonText.textContent = "✦ Prédire la note";
    }
});


// ========================================
// 9. RÉINITIALISER LE FORMULAIRE
// ========================================

form.addEventListener("reset", function() {
    setTimeout(async function() {
        hideError();

        document.querySelectorAll(".form-group input, .form-group select")
            .forEach(input => input.classList.remove("invalid"));

        resultValue.textContent = "--";
        resultStatus.textContent = "En attente des données";
        resultStatus.style.color = "#5145e5";

        resultDescription.textContent =
            "Remplissez le formulaire pour obtenir une estimation de la note finale.";

        resultCircle.style.background =
            "conic-gradient(#e8eafa 0deg 360deg)";

        updateChart(0, 0, 0);

        // Effacer la dernière prédiction dans Flask
        try {
            await fetch("/clear-latest", {
                method: "POST"
            });
        } catch (error) {
            console.log("Impossible de réinitialiser la prédiction.");
        }

    }, 0);
});


// ========================================
// 10. RÉINITIALISER L'AFFICHAGE
// ========================================

function resetPredictionDisplay() {
    resultValue.textContent = "--";
    resultStatus.textContent = "En attente des données";
    resultStatus.style.color = "#5145e5";

    resultDescription.textContent =
        "Remplissez le formulaire pour obtenir une estimation de la note finale.";

    resultCircle.style.background =
        "conic-gradient(#e8eafa 0deg 360deg)";

    updateChart(0, 0, 0);
}


// ========================================
// 11. RÉCUPÉRER LA DERNIÈRE PRÉDICTION
// ========================================

async function checkLatestPrediction() {
    try {
        const response = await fetch("/latest-prediction", {
            cache: "no-store"
        });

        if (!response.ok) return;

        const data = await response.json();

        if (data && data.student_data) {
            displaySharedPrediction(data);
        } else {
            resetPredictionDisplay();
        }

    } catch (error) {
        console.log("En attente du serveur Flask...");
    }
}


// ========================================
// 12. INITIALISATION
// ========================================

document.addEventListener("DOMContentLoaded", function() {
    createChart();

    // Vérifier immédiatement la dernière prédiction
    checkLatestPrediction();

    // Actualiser automatiquement chaque seconde
    setInterval(checkLatestPrediction, 1000);
});
