const QUESTIONS = [
    "I worry about things.",
    "I make friends easily.",
    "I have a vivid imagination.",
    "I get stressed out easily."
];

const SCALE_OPTIONS = [
    { value: 1, label: "Very Inaccurate" },
    { value: 2, label: "Moderately Inaccurate" },
    { value: 3, label: "Neither Accurate Nor Inaccurate" },
    { value: 4, label: "Moderately Accurate" },
    { value: 5, label: "Very Accurate" }
];

function generateSurvey() {
    const form = document.getElementById('surveyForm');
    
    QUESTIONS.forEach((question, questionIndex) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'border-t-4 border-blue-800 py-2 px-5 mb-4 bg-white shadow-md rounded-sm';

        const label = document.createElement('label');
        label.className = 'font-bold mb-3 block text-gray-800';
        label.textContent = `${questionIndex + 1}. ${question}`;
        questionDiv.appendChild(label);

        const radioContainer = document.createElement('div');
        radioContainer.className = 'flex justify-between gap-2 px-12';

        SCALE_OPTIONS.forEach((option, optionIndex) => {
            // Create wrapper
            const optionWrapper = document.createElement('div');
            optionWrapper.className =
                'flex border px-2 py-2 border-gray-500 rounded-md cursor-pointer transition-all duration-200 hover:bg-blue-50';
            
            // Create radio input
            const radio = document.createElement('input');
            radio.type = 'radio';
            radio.id = `q${questionIndex + 1}-${optionIndex + 1}`;
            radio.name = `Q${questionIndex + 1}`;
            radio.value = option.value;
            radio.className = 'hidden';
            radio.required = true;

            // Create label text
            const span = document.createElement('span');
            span.textContent = option.label;
            span.className = 'text-xs';

            optionWrapper.appendChild(radio);
            optionWrapper.appendChild(span);
            radioContainer.appendChild(optionWrapper);

            // Add click listener for selection highlighting
            optionWrapper.addEventListener('click', () => {
                // Remove highlight from all options in the same question
                const siblings = radioContainer.querySelectorAll('div');
                siblings.forEach(sib => sib.classList.remove('bg-blue-500', 'text-white', 'border-blue-500'));

                // Check the clicked radio and highlight it
                radio.checked = true;
                optionWrapper.classList.add('bg-blue-500', 'text-white', 'border-blue-500');
            });
        });

        questionDiv.appendChild(radioContainer);
        form.appendChild(questionDiv);
    });

    const submitButton = document.createElement('button');
    submitButton.type = 'submit';
    submitButton.textContent = 'Submit';
    submitButton.className =
        'px-4 bg-gray-500 hover:bg-gray-400 text-white py-2 rounded-md mt-4 transition-all';
    form.appendChild(submitButton);
}

async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const responses = {};

    for (let [key, value] of formData.entries()) {
        responses[key] = value;
    }

    console.log('Survey responses:', responses);

    const statusMessage = document.getElementById('statusMessage');
    
    try {
        // Submit to server endpoint
        const response = await fetch('/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ responses })
        });

        const result = await response.json();

        if (response.ok) {
            // Store success message in sessionStorage before reload
            sessionStorage.setItem('surveySubmitted', 'true');
            // Reload the page
            window.location.reload();
        } else {
            statusMessage.textContent = result.error || 'Failed to submit survey';
            statusMessage.className = 'text-red-600 font-semibold text-center mt-4';
        }
    } catch (error) {
        console.error('Error submitting survey:', error);
        statusMessage.textContent = 'Error submitting survey. Please try again.';
        statusMessage.className = 'text-red-600 font-semibold text-center mt-4';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    generateSurvey();
    document.getElementById('surveyForm').addEventListener('submit', handleSubmit);
    
    // Check if survey was just submitted and show success message
    if (sessionStorage.getItem('surveySubmitted') === 'true') {
        sessionStorage.removeItem('surveySubmitted');
        showSuccessMessage();
    }
});

function showSuccessMessage() {
    // Create success message element
    const successDiv = document.createElement('div');
    successDiv.textContent = 'Survey submitted successfully!';
    successDiv.className = 'fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 font-semibold';
    
    // Add to page
    document.body.appendChild(successDiv);
    
    // Remove after 2 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 2000);
}
