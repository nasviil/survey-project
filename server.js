const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');

// Initialize the app
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

const db = new sqlite3.Database('./survey.db');

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS survey_responses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        answers TEXT NOT NULL,
        submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

//Routes

app.use(express.static('src'));

// Submit survey endpoint
app.post('/submit', (req, res) => {
    const { responses } = req.body;
    
    if (!responses) {
        return res.status(400).json({ error: 'No responses provided' });
    }
    
    const answersJson = JSON.stringify(responses);
    
    db.run('INSERT INTO survey_responses (answers) VALUES (?)', [answersJson], function(err) {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ error: 'Failed to save survey responses' });
        }
        
        res.json({ 
            success: true, 
            message: 'Survey submitted successfully!',
            id: this.lastID 
        });
    });
});

// Start the server
const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
