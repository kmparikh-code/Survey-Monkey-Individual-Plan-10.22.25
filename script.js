// State management
var answers = {};
var allQuestions = [1, 2, 3, 4];

// DOM elements
var questionsSection = document.getElementById('questionsSection');
var resultsSection = document.getElementById('resultsSection');
var submitContainer = document.getElementById('submitContainer');
var submitButton = document.getElementById('submitButton');
var startOverButton = document.getElementById('startOverButton');
var tooltip = document.getElementById('tooltip');

// Initialize event listeners
function init() {
    // Option buttons
    var optionButtons = document.querySelectorAll('.option-button');
    for (var i = 0; i < optionButtons.length; i++) {
        optionButtons[i].addEventListener('click', handleOptionClick);
    }
    
    // Submit button
    submitButton.addEventListener('click', handleSubmit);
    
    // Start over button
    startOverButton.addEventListener('click', handleStartOver);
    
    // Info buttons with tooltips
    var infoButtons = document.querySelectorAll('.info-button');
    for (var j = 0; j < infoButtons.length; j++) {
        infoButtons[j].addEventListener('mouseenter', handleTooltipShow);
        infoButtons[j].addEventListener('mouseleave', handleTooltipHide);
    }
}

// Handle option button click
function handleOptionClick(event) {
    var button = event.currentTarget;
    var questionId = parseInt(button.getAttribute('data-question'));
    var value = button.getAttribute('data-value');
    
    // Store answer
    answers[questionId] = value;
    
    // Update UI - remove selected class from siblings
    var siblings = button.parentElement.querySelectorAll('.option-button');
    for (var i = 0; i < siblings.length; i++) {
        siblings[i].classList.remove('selected');
    }
    
    // Add selected class to clicked button
    button.classList.add('selected');
    
    // Check if all questions are answered
    checkAllAnswered();
}

// Check if all questions are answered
function checkAllAnswered() {
    var allAnswered = true;
    for (var i = 0; i < allQuestions.length; i++) {
        if (!answers[allQuestions[i]]) {
            allAnswered = false;
            break;
        }
    }
    
    if (allAnswered) {
        submitContainer.style.display = 'block';
    } else {
        submitContainer.style.display = 'none';
    }
}

// Handle submit
function handleSubmit() {
    var recommendation = getRecommendation();
    displayResults(recommendation);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Get recommendation based on answers
function getRecommendation() {
    var sharedFeatures = [
        'Full HubSpot integration with real-time sync',
        'Advanced branching logic and survey customization',
        'Premium themes and extensive branding options',
        'Advanced analytics (sentiment analysis, crosstabs, statistical significance)',
        'Unlimited questions per survey'
    ];
    
    var advantageReasons = sharedFeatures.slice();
    var premierReasons = sharedFeatures.slice();
    
    // Q1: White labeling
    if (answers[1] === 'critical') {
        premierReasons.push('Complete white labeling (100% zero SurveyMonkey branding)');
    } else {
        advantageReasons.push('Can remove footer and customize branding extensively');
    }
    
    // Q2: Redirect
    if (answers[2] === 'critical') {
        premierReasons.push('Automatic redirect to different pages based on survey answers');
    }
    
    // Q3: Phone support
    if (answers[3] === 'critical') {
        premierReasons.push('Priority phone support for urgent issues');
    } else {
        advantageReasons.push('24/7 email support');
        premierReasons.push('Priority phone support + 24/7 email support');
    }
    
    // Q4: Volume
    if (answers[4] === 'no') {
        advantageReasons.push('15,000 responses per year (sufficient for your needs)');
        premierReasons.push('40,000 responses per year');
    } else {
        advantageReasons.push('15,000 responses per year (not enough for your volume)');
        premierReasons.push('40,000 responses per year (meets your high volume needs)');
    }
    
    // Always mention cost savings for Advantage
    advantageReasons.push('More affordable at $384/year ($32/month) - saves $1,044/year vs Premier');
    
    // Hard requirements
    var needsWhiteLabeling = answers[1] === 'critical';
    var needsRedirect = answers[2] === 'critical';
    var needsPhoneSupport = answers[3] === 'critical';
    var needsHighVolume = answers[4] === 'yes';
    
    var mustHavePremier = needsWhiteLabeling || needsRedirect || needsPhoneSupport || needsHighVolume;
    
    // Determine recommendation
    var isAdvantage = !mustHavePremier;
    
    if (isAdvantage) {
        // Recommending Advantage
        var whyNotPremier = [];
        
        if (answers[1] !== 'critical') {
            whyNotPremier.push("you don't need complete white labeling");
        }
        if (answers[2] !== 'critical') {
            whyNotPremier.push("you don't need automatic redirect based on survey answers");
        }
        if (answers[3] !== 'critical') {
            whyNotPremier.push("you don't need priority phone support");
        }
        if (answers[4] === 'no') {
            whyNotPremier.push("Advantage's 15,000 responses/year is sufficient for your volume");
        }
        
        var whyNotText = whyNotPremier.length > 0
            ? "I didn't recommend Premier because " + whyNotPremier.join(", and ") + "."
            : "Advantage meets all your needs at a lower cost.";
        
        return {
            name: 'Advantage Annual',
            price: '$32/month',
            annualPrice: '$384 billed annually',
            reasons: advantageReasons,
            otherPlan: {
                name: 'Premier Annual',
                price: '$119/month',
                annualPrice: '$1,428 billed annually',
                whyNot: whyNotText
            }
        };
    } else {
        // Recommending Premier
        var whyNotAdvantage = [];
        
        if (answers[1] === 'critical') {
            whyNotAdvantage.push("Advantage doesn't have complete white labeling");
        }
        if (answers[2] === 'critical') {
            whyNotAdvantage.push("Advantage doesn't have automatic redirect functionality");
        }
        if (answers[3] === 'critical') {
            whyNotAdvantage.push("Advantage doesn't have priority phone support");
        }
        if (answers[4] === 'yes') {
            whyNotAdvantage.push("Advantage's 15,000 response limit won't meet your volume needs");
        }
        
        var whyNotText2 = whyNotAdvantage.length > 0
            ? "I didn't recommend Advantage because " + whyNotAdvantage.join(", and ") + "."
            : "Premier provides the premium features you need.";
        
        return {
            name: 'Premier Annual',
            price: '$119/month',
            annualPrice: '$1,428 billed annually',
            reasons: premierReasons,
            otherPlan: {
                name: 'Advantage Annual',
                price: '$32/month',
                annualPrice: '$384 billed annually',
                whyNot: whyNotText2
            }
        };
    }
}

// Display results
function displayResults(recommendation) {
    // Hide questions, show results
    questionsSection.style.display = 'none';
    resultsSection.style.display = 'block';
    
    // Populate results
    document.getElementById('planName').textContent = recommendation.name;
    document.getElementById('planPrice').textContent = recommendation.price;
    document.getElementById('planAnnual').textContent = recommendation.annualPrice;
    
    // Features list
    var featuresList = document.getElementById('featuresList');
    featuresList.innerHTML = '';
    for (var i = 0; i < recommendation.reasons.length; i++) {
        var li = document.createElement('li');
        li.textContent = recommendation.reasons[i].replace(/^[✨💰⚠️]\s*/, '');
        featuresList.appendChild(li);
    }
    
    // Other plan info
    document.getElementById('otherPlanTitle').textContent = 'Why not ' + recommendation.otherPlan.name + '?';
    document.getElementById('otherPlanInfo').textContent = recommendation.otherPlan.name + ' costs ' + recommendation.otherPlan.price + ' (' + recommendation.otherPlan.annualPrice + ').';
    document.getElementById('otherPlanReason').textContent = recommendation.otherPlan.whyNot;
}

// Handle start over
function handleStartOver() {
    // Reset state
    answers = {};
    
    // Reset UI
    var selectedButtons = document.querySelectorAll('.option-button.selected');
    for (var i = 0; i < selectedButtons.length; i++) {
        selectedButtons[i].classList.remove('selected');
    }
    
    // Hide submit button
    submitContainer.style.display = 'none';
    
    // Show questions, hide results
    questionsSection.style.display = 'block';
    resultsSection.style.display = 'none';
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Tooltip handlers
function handleTooltipShow(event) {
    var button = event.currentTarget;
    var tooltipText = button.getAttribute('data-tooltip');
    
    if (tooltipText) {
        tooltip.textContent = tooltipText;
        tooltip.style.display = 'block';
        
        var rect = button.getBoundingClientRect();
        tooltip.style.left = (rect.left + window.scrollX) + 'px';
        tooltip.style.top = (rect.bottom + window.scrollY + 8) + 'px';
    }
}

function handleTooltipHide() {
    tooltip.style.display = 'none';
}

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

