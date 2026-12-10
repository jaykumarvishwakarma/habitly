
//Display current date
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

updateDate();

//  HABITS DATA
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

function loadHabits() {
    try {
        const savedHabits = localStorage.getItem(STORAGE_KEY);

        if (!savedHabits) {
            return defaultHabits;
        }

        const parsedHabits = JSON.parse(savedHabits);

        if (!Array.isArray(parsedHabits)) {
            return defaultHabits;
        }

        return parsedHabits.filter(habit =>
            habit &&
            typeof habit.id !== "undefined" &&
            typeof habit.name === "string" &&
            typeof habit.emoji === "string"
        ).map(habit => ({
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
                ? habit.completedDates
                : []
        }));
    } catch (error) {
        console.error("Could not load habits from localStorage.", error);
        return defaultHabits;
    }
}

let habits = loadHabits();

function saveHabits() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    } catch (error) {
        console.error("Could not save habits to localStorage.", error);
        showMessage(
            "Your browser could not save this change.",
            "error"
        );
    }
}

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

function createHabitCard(habit) {
    const today = getTodayKey();
    const isCompleted = habit.completedDates.includes(today);

    return `
        <article class="habit-card">

            <div class="card-top">
                <span class="emoji">${escapeHTML(habit.emoji)}</span>
            </div>

            <h3>${escapeHTML(habit.name)}</h3>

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
                        ${isCompleted ? "Completed ✓" : "Complete"}
                    </button>

                    <button
                        type="button"
                        class="delete-btn"
                        data-delete-id="${habit.id}"
                        aria-label="Delete ${escapeHTML(habit.name)}"
                    >
                        Delete
                    </button>
                </div>

            </div>

        </article>
    `;
}


// RENDER ALL HABIT CARDS

function renderHabits() {

    const habitGrid = document.getElementById("habit-grid");
    const habitCount = document.getElementById("habit-count");

    if (!habitGrid || !habitCount) {
        console.error("Habit grid or habit count element not found!");
        return;
    }

    if (habits.length === 0) {
        habitGrid.innerHTML = `
            <div class="empty-state">
                <h3>No habits yet!</h3>
                <p>Add your first habit to start tracking your progress.</p>
            </div>
        `;

    } else {
        habitGrid.innerHTML = habits
            .map(createHabitCard)
            .join("");
    }

    habitCount.textContent = `${habits.length} habits`;
    updateDoneToday();
}

function updateDoneToday() {
    const doneTodayElement = document.getElementById("done-today");

    if (!doneTodayElement) return;

    const today = getTodayKey();
    const completedCount = habits.filter(habit =>
        habit.completedDates.includes(today)
    ).length;

    doneTodayElement.textContent = `${completedCount}/${habits.length}`;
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

    // Check empty input

    if (habitName === "") {
        showMessage("Please enter a habit name.", "error");
        return;
    }

    // Check duplicate habit

    const isDuplicate = habits.some(
        habit => habit.name.toLowerCase() === habitName.toLowerCase()
    );

    if (isDuplicate) {
        showMessage("This habit already exists!", "error");
        return;
    }

    // Create new habit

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
    renderHabits();

    habitInput.value = "";

    selectedEmoji = "⭐";

    // Reset selected emoji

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

    if (!confirmDelete) {
        return;
    }

    habits = habits.filter(habit => habit.id !== id);

    saveHabits();
    renderHabits();

    showMessage("Habit deleted successfully!", "success");
}

// COMPLETE HABIT FOR TODAY

function toggleComplete(id) {
    const habit = habits.find(item => item.id === id);

    if (!habit) return;

    const today = getTodayKey();

    if (!Array.isArray(habit.completedDates)) {
        habit.completedDates = [];
    }

    if (habit.completedDates.includes(today)) {
        habit.completedDates = habit.completedDates.filter(
            date => date !== today
        );
        showMessage("Habit marked incomplete.", "success");
    } else {
        habit.completedDates.push(today);
        showMessage("Habit completed for today!", "success");
    }

    saveHabits();
    renderHabits();
}


// EMOJI PICKER

function setupEmojiPicker() {
    const emojiPicker = document.getElementById("emoji-picker");

    if (!emojiPicker) return;

    emojiPicker.addEventListener("click", event => {
        const button = event.target.closest(".emoji-option");

        if (!button) return;

        selectedEmoji = button.dataset.emoji;

        document.querySelectorAll(".emoji-option").forEach(option => {
            option.classList.remove("selected");
        });

        button.classList.add("selected");
    });
}


// EVENT LISTENERS

document.getElementById("add-habit-form")
    .addEventListener("submit", addHabit);

document.getElementById("habit-grid")
    .addEventListener("click", function(event) {
        const completeButton = event.target.closest("[data-complete-id]");

        if (completeButton) {
            const habitId = Number(completeButton.dataset.completeId);
            toggleComplete(habitId);
            return;
        }

        const deleteButton = event.target.closest("[data-delete-id]");

        if (!deleteButton) return;

        const habitId = Number(deleteButton.dataset.deleteId);

        deleteHabit(habitId);
    });


// CALL RENDER FUNCTION

setupEmojiPicker();
updateDate();
renderHabits();

// DAILY QUOTE

const fallbackQuotes = [
    {
        quote: "Small steps every day lead to big changes.",
        author: "Habitly"
    },
    {
        quote: "Success is the sum of small efforts repeated day after day.",
        author: "Robert Collier"
    },
    {
        quote: "You do not have to be perfect, you just have to keep going.",
        author: "Habitly"
    }
];

async function loadDailyQuote() {
    const quoteText = document.getElementById("quote-text");
    const quoteAuthor = document.getElementById("quote-author");

    if (!quoteText || !quoteAuthor) return;

    quoteText.textContent = "Loading...";
    quoteAuthor.textContent = "";

    try {
        const response = await fetch(
            "https://dummyjson.com/quotes/random"
        );

        if (!response.ok) {
            throw new Error("Quote request failed.");
        }

        const quoteData = await response.json();

        quoteText.textContent = `"${quoteData.quote}"`;
        quoteAuthor.textContent = `— ${quoteData.author}`;
    } catch (error) {
        console.error("Could not fetch a daily quote.", error);

        const fallbackIndex =
            new Date().getDate() % fallbackQuotes.length;
        const fallbackQuote = fallbackQuotes[fallbackIndex];

        quoteText.textContent = `"${fallbackQuote.quote}"`;
        quoteAuthor.textContent = `— ${fallbackQuote.author}`;
    }
}

loadDailyQuote();
