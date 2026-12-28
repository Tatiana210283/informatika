// ВСТАВЬТЕ СЮДА ССЫЛКУ ИЗ GOOGLE ТАБЛИЦ (Опубликовать в интернете -> CSV)
https://docs.google.com/spreadsheets/d/e/2PACX-1vTQ2TfIn0n0pcofOiw1eDjfDcWyEFDTlllpTtAKgG9_Go4ZL4LBUjUoGG_oAdEfmZKBws1_8Hlg8irS/pubhtml
const CSV_URL = "ВАША_ССЫЛКА_НА_CSV_ИЗ_GOOGLE_ТАБЛИЦ";

let allLessons = [];
let currentClass = "8";

// Парсер CSV с поддержкой переносов строк и кавычек
function parseCSV(text) {
    const rows = [];
    let row = [], cell = "", inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i], next = text[i + 1];
        if (inQuotes) {
            if (ch === '"' && next === '"') { cell += '"'; i++; }
            else if (ch === '"') { inQuotes = false; }
            else { cell += ch; }
        } else {
            if (ch === '"') { inQuotes = true; }
            else if (ch === ',') { row.push(cell.trim()); cell = ""; }
            else if (ch === '\n' || (ch === '\r' && next === '\n')) {
                row.push(cell.trim()); rows.push(row);
                row = []; cell = "";
                if (ch === '\r') i++;
            } else { cell += ch; }
        }
    }
    if (cell || row.length) { row.push(cell.trim()); rows.push(row); }
    return rows;
}

async function init() {
    const container = document.getElementById("lessons-container");
    try {
        const response = await fetch(CSV_URL);
        const data = await response.text();
        const rows = parseCSV(data);

        // Пропускаем строку заголовков (индекс 0)
        allLessons = rows.slice(1).map(r => ({
            grade: r[0] || "",
            lessonNum: r[1] || "",
            topic: r[2] || "",
            task: r[3] || "",
            downloadUrl: r[4] || "",
            submitUrl: r[5] || "",
            status: (r[6] || "Открыт").toLowerCase()
        })).filter(item => item.grade && item.topic && item.status !== "скрыт");

        renderTabs();
        renderLessons();
    } catch (e) {
        container.innerHTML = `<p class="empty">⚠️ Не удалось загрузить уроки. Проверьте ссылку на таблицу в файле script.js</p>`;
    }
}

function renderTabs() {
    const tabsContainer = document.getElementById("class-tabs");
    const grades = [...new Set(allLessons.map(l => l.grade))].sort((a, b) => Number(a) - Number(b));
    
    if (grades.length > 0 && !grades.includes(currentClass)) {
        currentClass = grades[0];
    }

    tabsContainer.innerHTML = grades.map(grade => `
        <button class="tab-btn ${grade === currentClass ? 'active' : ''}" onclick="selectClass('${grade}')">
            ${grade} класс
        </button>
    `).join("");
}

function selectClass(grade) {
    currentClass = grade;
    renderTabs();
    renderLessons();
}

function renderLessons() {
    const container = document.getElementById("lessons-container");
    const query = document.getElementById("search-input").value.toLowerCase();

    const filtered = allLessons.filter(l => 
        l.grade === currentClass &&
        (l.topic.toLowerCase().includes(query) || l.lessonNum.toLowerCase().includes(query))
    );

    if (filtered.length === 0) {
        container.innerHTML = `<p class="empty">Для ${currentClass} класса пока нет открытых уроков.</p>`;
        return;
    }

    container.innerHTML = filtered.map(l => `
        <div class="lesson-card">
            <div>
                <span class="lesson-badge">${l.lessonNum}</span>
                <h2 class="lesson-title">${l.topic}</h2>
                <p class="lesson-desc">${l.task}</p>
            </div>
            <div class="card-actions">
                ${l.downloadUrl ? `<a href="${l.downloadUrl}" target="_blank" class="btn btn-download">📥 Скачать материалы</a>` : ""}
                ${l.submitUrl ? `<a href="${l.submitUrl}" target="_blank" class="btn btn-submit">📤 Отправить на проверку</a>` : ""}
            </div>
        </div>
    `).join("");
}

document.getElementById("search-input").addEventListener("input", renderLessons);
init();
