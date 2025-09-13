document.addEventListener('DOMContentLoaded', function() {
    const moodForm = document.getElementById('moodForm');
    const recList = document.getElementById('recList');
    const ctx = document.getElementById('moodChart').getContext('2d');

    let moodData = JSON.parse(localStorage.getItem('moodData')) || [];
    let chart;

    // Mood to number mapping for chart
    const moodValues = {
        'happy': 5,
        'excited': 4,
        'neutral': 3,
        'sad': 2,
        'anxious': 1,
        'stressed': 1
    };

    // Sentiment analysis function
    function analyzeSentiment(notes) {
        const positiveWords = ['happy', 'good', 'great', 'excellent', 'joy', 'love'];
        const negativeWords = ['sad', 'bad', 'terrible', 'angry', 'hate', 'anxious', 'stressed'];

        let score = 0;
        const words = notes.toLowerCase().split(/\s+/);
        words.forEach(word => {
            if (positiveWords.includes(word)) score += 1;
            if (negativeWords.includes(word)) score -= 1;
        });
        return score > 0 ? 'positive' : score < 0 ? 'negative' : 'neutral';
    }

    // Get recommendations based on mood and sentiment
    function getRecommendations(mood, sentiment) {
        const recs = {
            'happy': ['Keep up the positive mindset!', 'Share your joy with friends.'],
            'sad': ['Try deep breathing exercises.', 'Listen to uplifting music.', 'Talk to a friend.'],
            'anxious': ['Practice mindfulness meditation.', 'Go for a walk in nature.', 'Journal your thoughts.'],
            'stressed': ['Take a short break.', 'Organize your tasks.', 'Exercise to release tension.'],
            'neutral': ['Reflect on what could make your day better.', 'Try a new hobby.'],
            'excited': ['Channel that energy into productive activities!', 'Celebrate your enthusiasm.']
        };

        let baseRecs = recs[mood] || ['Stay mindful of your emotions.'];
        if (sentiment === 'negative') {
            baseRecs.push('Consider professional help if feelings persist.');
        }
        return baseRecs;
    }

    // Update recommendations display
    function updateRecommendations(mood, sentiment) {
        const recs = getRecommendations(mood, sentiment);
        recList.innerHTML = '';
        recs.forEach(rec => {
            const li = document.createElement('li');
            li.textContent = rec;
            recList.appendChild(li);
        });
    }

    // Update chart
    function updateChart() {
        const labels = moodData.map(entry => entry.date);
        const data = moodData.map(entry => moodValues[entry.mood]);

        if (chart) chart.destroy();

        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Mood Level',
                    data: data,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    backgroundColor: 'rgba(75, 192, 192, 0.2)',
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 5
                    }
                }
            }
        });
    }

    // Form submit handler
    moodForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const mood = document.getElementById('mood').value;
        const notes = document.getElementById('notes').value;
        const sentiment = analyzeSentiment(notes);
        const date = new Date().toLocaleDateString();

        const entry = { date, mood, notes, sentiment };
        moodData.push(entry);
        localStorage.setItem('moodData', JSON.stringify(moodData));

        updateRecommendations(mood, sentiment);
        updateChart();

        // Reset form
        moodForm.reset();
        alert('Check-in submitted!');
    });

    // Initial load
    if (moodData.length > 0) {
        const lastEntry = moodData[moodData.length - 1];
        updateRecommendations(lastEntry.mood, lastEntry.sentiment);
        updateChart();
    }
});
