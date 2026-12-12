const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx4WvltLrBRilVUDBhrfqiMaIYwQcwVO2qWrM5Yin6XIFM_7o-jUb-8Ci7V0xR1k3_f1Q/exec";

const questionText = document.getElementById("question-text");
const deadlineBadge = document.getElementById("deadline-badge");
const leaderboardList = document.getElementById("leaderboard-list");
const tippForm = document.getElementById("tipp-form");
const tippkodInput = document.getElementById("tippkod");
const tippInput = document.getElementById("tipp");
const submitBtn = document.getElementById("submit-btn");
const statusMsg = document.getElementById("status-msg");

// Megjegyzett tippkód visszatöltése
const mentettKod = localStorage.getItem("minisoc_tippkod");
if (mentettKod) {
    tippkodInput.value = mentettKod;
}

// Adatok betöltése a Google Táblázatból
async function adatokatBetolt() {
    try {
        const res = await fetch(SCRIPT_URL);
        const data = await res.json();

        if (data.status === "ok") {
            questionText.textContent = data.napiInfo.kerdes || "Jelenleg nincs aktív kérdés.";
            
            if (data.napiInfo.hatarido) {
                deadlineBadge.textContent = "⏳ Határidő: " + data.napiInfo.hatarido;
                deadlineBadge.classList.remove("hidden");
            } else {
                deadlineBadge.classList.add("hidden");
            }

            leaderboardList.innerHTML = "";
            if (data.ranglista && data.ranglista.length > 0) {
                data.ranglista.forEach(sor => {
                    const row = document.createElement("div");
                    row.className = "rank-row";
                    row.innerHTML = `
                        <div class="rank-left">
                            <div class="rank-pos">${sor.hely}</div>
                            <div class="rank-name">${sor.nev}</div>
                        </div>
                        <div class="rank-points">${sor.pont} pont</div>
                    `;
                    leaderboardList.appendChild(row);
                });
            } else {
                leaderboardList.innerHTML = '<p class="muted-text">Még nincsenek versenyzők.</p>';
            }
        }
    } catch (err) {
        questionText.textContent = "Nem sikerült betölteni a napi kérdést.";
        leaderboardList.innerHTML = '<p class="error-text">Hiba a ranglista betöltésekor.</p>';
    }
}

// Tipp beküldése GET paraméterekkel (így azonnal visszajön a válaszüzenet)
tippForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    const kod = tippkodInput.value.trim();
    const tipp = tippInput.value.trim();

    if (!kod || !tipp) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Küldés folyamatban...";
    statusMsg.className = "status-msg";
    statusMsg.style.display = "none";

    try {
        const kuldesUrl = `${SCRIPT_URL}?action=tipp&tippkod=${encodeURIComponent(kod)}&tipp=${encodeURIComponent(tipp)}`;
        const res = await fetch(kuldesUrl);
        const result = await res.json();

        if (result.status === "ok") {
            localStorage.setItem("minisoc_tippkod", kod);
            statusMsg.textContent = result.message;
            statusMsg.className = "status-msg success";
            statusMsg.style.display = "block";
            tippInput.value = "";
        } else {
            statusMsg.textContent = result.message;
            statusMsg.className = "status-msg error";
            statusMsg.style.display = "block";
        }
    } catch (err) {
        statusMsg.textContent = "Hálózati hiba történt a küldéskor!";
        statusMsg.className = "status-msg error";
        statusMsg.style.display = "block";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Tipp beküldése";
    }
});

adatokatBetolt();
