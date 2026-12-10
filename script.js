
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

let habits = [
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

let selectedEmoji = "⭐";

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

                <button
                    type="button"
                    class="delete-btn"
                    data-delete-id="${habit.id}"
                >
                    Delete
                </button>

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

    renderHabits();

    showMessage("Habit deleted successfully!", "success");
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

        const deleteButton = event.target.closest("[data-delete-id]");

        if (!deleteButton) return;

        const habitId = Number(deleteButton.dataset.deleteId);

        deleteHabit(habitId);
    });


// CALL RENDER FUNCTION

setupEmojiPicker();
updateDate();
renderHabits();
