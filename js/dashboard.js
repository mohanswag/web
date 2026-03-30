// web/js/dashboard.js

// 1. Guard Authentication
const username = localStorage.getItem('FLEXAI_USERNAME');
if (!username) {
    window.location.href = 'index.html';
}

document.getElementById('userNameDisplay').textContent = username;

// 2. Global State for Today's Workout
let currentWorkoutName = "Rest Day";
let currentCalories = 0;

// 3. Application Init
document.addEventListener('DOMContentLoaded', () => {
    startWaterReminder();
    determineTodaysWorkout();
    fetchLiveStats();
});

// 4. Workout Mapping Logic (same as Android)
function determineTodaysWorkout() {
    const day = new Date().getDay(); // 0 is Sunday, 1 is Monday...
    let exercises = "";

    switch (day) {
        case 1:
            currentWorkoutName = "Chest";
            exercises = "Push-ups • Bench Press • Incline Dumbbell Press";
            currentCalories = 250;
            break;
        case 2:
            currentWorkoutName = "Legs";
            exercises = "Squats • Lunges • Leg Press • Calf Raises";
            currentCalories = 400;
            break;
        case 3:
            currentWorkoutName = "Abs";
            exercises = "Crunches • Leg Raises • Plank • Russian Twists";
            currentCalories = 150;
            break;
        case 4:
            currentWorkoutName = "Arms";
            exercises = "Bicep Curls • Tricep Dips • Hammer Curls";
            currentCalories = 200;
            break;
        case 5:
            currentWorkoutName = "Chest + Abs";
            exercises = "Incline Push-ups • Dumbbell Press • Bicycle Crunches";
            currentCalories = 350;
            break;
        case 6:
            currentWorkoutName = "Legs + Arms";
            exercises = "Squats • Step-ups • Bicep Curls • Extensions";
            currentCalories = 500;
            break;
        case 0:
            currentWorkoutName = "Full Body";
            exercises = "Burpees • Jump Squats • Mountain Climbers";
            currentCalories = 600;
            break;
    }

    document.getElementById('workoutNameTitle').textContent = currentWorkoutName;
    document.getElementById('workoutDetails').textContent = exercises;
}

// 5. Fetch Profile Stats
async function fetchLiveStats() {
    const res = await ApiService.getProfile(username);
    if (res.ok && res.data) {
        const p = res.data;

        // Update Name if set
        if (p.name) {
            document.getElementById('userNameDisplay').textContent = p.name;
        }

        // Animate numbers
        animateValue('valCalories', parseInt(document.getElementById('valCalories').innerText), p.calories_burned, 1000);
        animateValue('valStreak', parseInt(document.getElementById('valStreak').innerText), p.streak, 1000);
        animateValue('valProgress', parseInt(document.getElementById('valProgress').innerText.replace('%', '')), p.weekly_progress, 1000, '%');
    } else {
        showToast("Error loading stats.", "error");
    }
}

// Number Animation Helper
function animateValue(id, start, end, duration, suffix = "") {
    if (start === end) return;
    let obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.innerHTML = Math.floor(progress * (end - start) + start) + suffix;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// 6. Simulate Workout Button Hook
document.getElementById('btnSimulate').addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    const ogHtml = btn.innerHTML;
    btn.innerHTML = '<div class="loader"></div>';
    btn.disabled = true;

    const res = await ApiService.simulateWorkout(username, currentWorkoutName, 45, currentCalories);

    btn.innerHTML = ogHtml;
    btn.disabled = false;

    if (res.ok) {
        showToast(`Awesome! You just burned ${currentCalories} calories instantly! 🚀`);
        fetchLiveStats(); // Re-fetch from DB to show increment
    } else {
        showToast("Simulation failed. Ensure backend API is running.", "error");
    }
});

// 7. AI Tip Button Hook
document.getElementById('btnAiTip').addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    const ogHtml = btn.innerHTML;
    btn.innerHTML = '<div class="loader"></div>';
    btn.disabled = true;

    const promptText = `Provide a very short, motivating fitness tip for a user doing a ${currentWorkoutName} workout today.`;
    const res = await ApiService.getAiTip(promptText);

    btn.innerHTML = ogHtml;
    btn.disabled = false;

    if (res.ok && res.data.ai_result) {
        document.getElementById('aiResultBox').textContent = `"${res.data.ai_result}"`;
    } else {
        document.getElementById('aiResultBox').textContent = "AI engine offline. Start the ML FastAPI endpoint.";
    }
});
