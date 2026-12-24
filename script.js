
 // DISPLAY CURRENT date

function updateDate() {
    const dateElement = document.getElementById("current-date");

    if (!dateElement) return;

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}




// HABITS data

const defaultHabits = [
    {
        id: 1,
        name: "Drink Water",
        emoji: "💧",
        description: "Drink at least 8 glasses of water daily to stay hydrated and maintain optimal health.",
        category: "HEALTH",
        completedDates: []
    },
    {
        id: 2,
        name: "Read Books",
        emoji: "📚",
        description: "Read at least 20 pages every day.",
        category: "LEARNING",
        completedDates: []
    },
    {
        id: 3,
        name: "Exercise",
        emoji: "🏋️‍♂️",
        description: "Move your body for 30 minutes.",
        category: "FITNESS",
        completedDates: []
    },
    {
        id: 4,
        name: "Meditate",
        emoji: "🧘",
        description: "Spend 10 quiet minutes with yourself.",
        category: "WELLNESS",
        completedDates: []
    },
    {
        id: 5,
        name: "Practice Coding",
        emoji: "💻",
        description: "Practice and improve your coding skills.",
        category: "PRODUCTIVITY",
        completedDates: []
    }
];

const STORAGE_KEY = "habitly-habits";

let selectedEmoji = "⭐";

function getTodayKey() {
    return new Date().toLocaleDateString("en-CA");
}


// LOCAL storege

function loadHabits() {
    try {
        const savedHabits = localStorage.getItem(STORAGE_KEY);

        if (savedHabits === null) {
            return defaultHabits.map(habit => ({
                ...habit,
                completedDates: [...habit.completedDates]
            }));
        }

        const parsedHabits = JSON.parse(savedHabits);

        if (!Array.isArray(parsedHabits)) {
            return defaultHabits.map(habit => ({
                ...habit,
                completedDates: [...habit.completedDates]
            }));
        }

        return parsedHabits
            .filter(habit =>
                habit &&
                (typeof habit.id === "number" ||
                    typeof habit.id === "string") &&
                typeof habit.name === "string" &&
                typeof habit.emoji === "string"
            )
            .map(habit => ({
                id: habit.id,
                name: habit.name,
                emoji: habit.emoji,
                description: typeof habit.description === "string"
                    ? habit.description
                    : "",
                category: typeof habit.category === "string"
                    ? habit.category
                    : "GENERAL",
                completedDates: Array.isArray(habit.completedDates)
                    ? habit.completedDates.filter(date =>
                        typeof date === "string"
                    )
                    : []
            }));

    } catch (error) {
        console.error("Error loading habits:", error);

        return defaultHabits.map(habit => ({
            ...habit,
            completedDates: [...habit.completedDates]
        }));
    }
}

function saveHabits() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
        return true;

    } catch (error) {
        console.error("Error saving habits:", error);
        showMessage("Unable to save habits in this browser.", "error");
        return false;
    }
}

let habits = loadHabits();


// ESCAPE HTML

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// CREATE ONE HABIT CARD

function createHabitCard(habit,isNew = false) {

    const today = getTodayKey();

    const isCompleted = habit.completedDates.includes(today);

    return `
        <article class="habit-card ${isNew ? "new-card":""}">

            <div class="card-top">
                <span class="emoji">${escapeHTML(habit.emoji)}</span>
            </div>

            <h3>${escapeHTML(habit.name)}</h3>

            <p class="habit-streak">
    🔥 ${calculateStreak(habit.completedDates)} day streak
</p>

            <p class="description">
                ${escapeHTML(habit.description)}
            </p>

            <div class="card-bottom">

                <span class="category">
                    ${escapeHTML(habit.category)}
                </span>

                <div class="habit-actions">

                    <button
                        type="button"
                        class="complete-btn ${isCompleted ? "completed" : ""}"
                        data-complete-id="${habit.id}"
                    >
                        ${isCompleted ? "✓ Completed" : "Complete Today"}
                    </button>

                    <button
                        type="button"
                        class="delete-btn"
                        data-delete-id="${habit.id}"
                    >
                        Delete
                    </button>

                </div>

            </div>

        </article>
    `;
}

//Filter Habits

let currentFilter = "all";

function filterHabits(){
    const today = getTodayKey();

    if (currentFilter === "done"){
        return habits.filter(habit =>
            habit.completedDates.includes(today)

        );
    }

    if (currentFilter === "pending"){
        return habits.filter(habit =>
            !habit.completedDates.includes(today)
        )
    }

    return habits;
}

// RENDER ALL HABIT CARDS


function renderHabits(newHabitId = null, animateCards = false) {

    const habitGrid = document.getElementById("habit-grid");
    const habitCount = document.getElementById("habit-count");
    const doneToday = document.getElementById("done-today");

    if (!habitGrid || !habitCount) {
        console.error("Habit elements not found!");
        return;
    }

   const filteredHabits = filterHabits();

if (filteredHabits.length === 0) {
    habitGrid.innerHTML = `
        <div class="empty-state">
            <h3>No habits found! 🌱</h3>
            <p>There are no habits in this filter.</p>
        </div>
    `;
} else {
habitGrid.innerHTML = filteredHabits
    .map(habit => createHabitCard(habit, habit.id === newHabitId || animateCards))
    .join("");}

    const today = getTodayKey();

    const completedCount = habits.filter(
        habit => habit.completedDates.includes(today)
    ).length;

    habitCount.textContent = `${habits.length} habits`;

    if (doneToday) {
        doneToday.textContent = `${completedCount}/${habits.length}`;

    }
    updateBestStreak();
    updateWeeklyProgress();
    renderWeeklyChart();
}

// SHOW MESSAGE

function showMessage(message, type) {
    const messageElement = document.getElementById("form-message");

    if (!messageElement) return;

    messageElement.textContent = message;
    messageElement.className = `form-message ${type}`;
}


// ADD NEW HABIT

function addHabit(event) {
    event.preventDefault();

    const habitInput = document.getElementById("habit-input");

    const habitName = habitInput.value.trim();

    if (habitName === "") {
        showMessage("Please enter a habit name.", "error");
        return;
    }

    const isDuplicate = habits.some(
        habit => habit.name.toLowerCase() === habitName.toLowerCase()
    );

    if (isDuplicate) {
        showMessage("This habit already exists!", "error");
        return;
    }

    const newHabit = {
        id: Date.now(),
        name: habitName,
        emoji: selectedEmoji,
        description: `Build a daily habit of ${habitName}.`,
        category: "GENERAL",
        completedDates: []
    };

    habits.push(newHabit);

    saveHabits();
    renderHabits(newHabit.id);

    habitInput.value = "";

    selectedEmoji = "⭐";

    document.querySelectorAll(".emoji-option").forEach(button => {
        button.classList.toggle(
            "selected",
            button.dataset.emoji === selectedEmoji
        );
    });

    showMessage("Habit added successfully!", "success");
}


// DELETE HABIT

function deleteHabit(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this habit?"
    );

    if (!confirmDelete) return;

    habits = habits.filter(habit => habit.id !== id);

    saveHabits();
    renderHabits();


    showMessage("Habit deleted successfully!", "success");
}


// COMPLETE OR UNDO HABIT

function toggleHabit(id) {

    const today = getTodayKey();

    habits = habits.map(habit => {

        if (habit.id === id) {

            const isCompleted = habit.completedDates.includes(today);

            return {
                ...habit,
                completedDates: isCompleted
                    ? habit.completedDates.filter(date => date !== today)
                    : [...habit.completedDates, today]
            };
        }

        return habit;
    });

    saveHabits();
    renderHabits();
}


// EMOJI PICKER

function setupEmojiPicker() {

    const emojiPicker = document.getElementById("emoji-picker");
    const habitInput = document.getElementById("habit-input");

    if (!emojiPicker || !habitInput) return;

    const suggestions = {
        "⭐": "My Daily Goal",
        "📚": "Read Books",
        "💧": "Drink Water",
        "🏃": "Exercise",
        "🧘": "Meditate",
        "💻": "Practice Coding",
        "🎯": "Set Daily Goals",

    };

    emojiPicker.addEventListener("click", event => {

        const button = event.target.closest(".emoji-option");

        if (!button) return;

        selectedEmoji = button.dataset.emoji;

        document.querySelectorAll(".emoji-option").forEach(option => {
            option.classList.remove("selected");
        });

        button.classList.add("selected");

        habitInput.value = suggestions[selectedEmoji] || "";
        habitInput.focus();
    });
}


// EVENT LISTENERS

const addHabitForm = document.getElementById("add-habit-form");

if (addHabitForm) {
    addHabitForm.addEventListener("submit", addHabit);
}

const habitGrid = document.getElementById("habit-grid");

if (habitGrid) {

    habitGrid.addEventListener("click", function(event) {

        const deleteButton = event.target.closest("[data-delete-id]");

        if (deleteButton) {
            const habitId = Number(deleteButton.dataset.deleteId);
            deleteHabit(habitId);
            return;
        }

        const completeButton = event.target.closest("[data-complete-id]");

        if (completeButton) {
            const habitId = Number(completeButton.dataset.completeId);
            completeButton.classList.remove("pop");
            void completeButton.offsetWidth;
            completeButton.classList.add("pop");
            window.setTimeout(() => toggleHabit(habitId), 180);
        }
    });
}

//Filter button events

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });
        button.classList.add("active");


            renderHabits(null, true);

    });
});

// Dark mode
function setupTheme() {
    const themeToggle = document.getElementById("theme-toggle");
    if (!themeToggle) return;

    applyTheme(document.documentElement.dataset.theme);

    themeToggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.dataset.theme;
        const nextTheme = currentTheme === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        localStorage.setItem("habitly-theme", nextTheme);
    });
}

function applyTheme(theme) {
    const themeToggle = document.getElementById("theme-toggle");
    document.documentElement.dataset.theme = theme;

    if (!themeToggle) return;

    const isDark = theme === "dark";
    themeToggle.textContent = isDark ? "☀️" : "🌙";
    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );
    themeToggle.title = isDark ? "Switch to light mode" : "Switch to dark mode";
}

// Initialize APP

setupTheme();
setupEmojiPicker();
updateDate();
renderHabits(null, true);


async function loadDailyQuote() {
    const quoteText = document.getElementById("quote-text");
    const quoteAuthor = document.getElementById("quote-author");

    if (!quoteText || !quoteAuthor) return;

    const fallbackQuotes = [
        {
            quote: "Success is the sum of small efforts repeated day in and day out.",
            author: "Robert Collier"
        },
        {
            quote: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        },
        {
            quote: "Believe you can and you're halfway there.",
            author: "Theodore Roosevelt"
        }
    ];

    quoteText.textContent = "Loading...";
    quoteAuthor.textContent = "";

    try {
        const response = await fetch("https://dummyjson.com/quotes/random");

        if (!response.ok) {
            throw new Error("Failed to fetch quote");
        }

        const data = await response.json();

        quoteText.textContent = `"${data.quote}"`;
        quoteAuthor.textContent = `— ${data.author}`;

    } catch (error) {
        console.error("Quote API Error:", error);

        const randomQuote = fallbackQuotes[
            Math.floor(Math.random() * fallbackQuotes.length)
        ];

        quoteText.textContent = `"${randomQuote.quote}"`;
        quoteAuthor.textContent = `— ${randomQuote.author}`;
    }
}

loadDailyQuote();


//date helper function

function getDateString(daysAgo) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toLocaleDateString("en-CA");
}

function calculateStreak(completedDates) {
    let streak = 0;

    let daysAgo = completedDates.includes(getDateString(0)) ? 0 : 1;

    while (completedDates.includes(getDateString(daysAgo))) {
        streak++;
        daysAgo++;
    }

    return streak;
}
//update best starak

function updateBestStreak(){
    const bestStreakElement = document.getElementById("best-streak");


    if (!bestStreakElement) return;

    const bestStreak = habits.reduce((max, habit) => {
        return Math.max(max, calculateStreak(habit.completedDates));


    }, 0);
    const nextText = `${bestStreak} days`;
    if (bestStreakElement.textContent !== nextText) {
        bestStreakElement.textContent = nextText;
        bestStreakElement.classList.remove("streak-bump");
        void bestStreakElement.offsetWidth;
        bestStreakElement.classList.add("streak-bump");
        window.setTimeout(() => bestStreakElement.classList.remove("streak-bump"), 400);
    }
}

//update weekly progress

function updateWeeklyProgress(){
    const weeklyProgressElement = document.getElementById("weekly-progress")


    if (!weeklyProgressElement) return;

    if (habits.length === 0){
        weeklyProgressElement.textContent ="0%";
        return;
    }

    let completedCount = 0;

    for (let daysAgo =0; daysAgo < 7; daysAgo++){
        const date = getDateString(daysAgo);


        completedCount += habits.filter(habit =>
            habit.completedDates.includes(date)
        ).length;
    }

    const totalPossible = habits.length * 7;

    const percentage = Math.round((
        completedCount/totalPossible) * 100);

        weeklyProgressElement.textContent=`${percentage}%`;
}

//Render Weekly Progress Chart

function renderWeeklyChart() {
    const chartElement = document.getElementById("weekly-chart");

    if (!chartElement) return;

    const today = new Date();

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    let chartHTML = "";

    for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
        const date = new Date();
        date.setDate(today.getDate() - daysAgo);

        const dateKey = getDateString(daysAgo);
        const dayName = days[date.getDay()];
        const isToday = daysAgo === 0;

        const completedCount = habits.filter(habit =>
            habit.completedDates.includes(dateKey)
        ).length;

        const percentage = habits.length === 0
            ? 0
            : Math.round((completedCount / habits.length) * 100);

        chartHTML += `
            <div class="chart-day ${isToday ? "today" : ""}">
                <span class="chart-percentage">${percentage}%</span>

                <div class="chart-bar-wrapper">
                    <div
                        class="chart-bar"
                        data-target-height="${percentage}%"
                        style="height: 0%"
                    ></div>
                </div>

                <span class="chart-label">${dayName}</span>
            </div>
        `;
    }

    chartElement.innerHTML = chartHTML;
    requestAnimationFrame(() => {
        chartElement.querySelectorAll(".chart-bar").forEach(bar => {
            bar.style.height = bar.dataset.targetHeight;
        });
    });
}
