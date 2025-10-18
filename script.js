document.addEventListener('DOMContentLoaded', () => {
    // --- Global Variables ---
    let productData = {};

    // --- Screen Elements ---
    const loaderOverlay = document.getElementById('loader-overlay');
    const onboardingScreen = document.getElementById('onboarding-screen');
    const scannerScreen = document.getElementById('scanner-screen');
    const resultsScreen = document.getElementById('results-screen');
    const personalizeNameScreen = document.getElementById('personalize-name-screen');
    const personalizeBmiScreen = document.getElementById('personalize-bmi-screen');
    const personalizeGoalScreen = document.getElementById('personalize-goal-screen');

    // --- Button and Input Elements ---
    const quickScanBtn = document.getElementById('quick-scan-btn');
    const personalizeBtn = document.getElementById('personalize-btn');
    const backBtns = document.querySelectorAll('.back-btn');
    const scanNewBtn = document.querySelector('.scan-new-btn');
    const fileUpload = document.getElementById('file-upload');
    const nameContinueBtn = document.getElementById('name-continue-btn');
    const calculateBmiBtn = document.getElementById('calculate-bmi-btn');
    const bmiContinueBtn = document.getElementById('bmi-continue-btn');
    const goalBtns = document.querySelectorAll('.goal-btn');
    
    // --- Result Page & Form Elements ---
    const scoreCircle = document.getElementById('score-circle');
    const scoreValue = document.getElementById('score-value');
    const productNameEl = document.getElementById('product-name');
    const productCategory = document.getElementById('product-category');
    const takeawayTagsContainer = document.getElementById('takeaway-tags');
    const ingredientsList = document.getElementById('ingredients-list');
    const swapName = document.getElementById('swap-name');
    const swapDesc = document.getElementById('swap-desc');
    const bmiResultContainer = document.getElementById('bmi-result-container');
    const bmiValueEl = document.getElementById('bmi-value');
    const bmiCategoryEl = document.getElementById('bmi-category');
    const goalSuggestion = document.getElementById('goal-suggestion');

    // --- Functions ---

    async function loadProductData() {
        try {
            const response = await fetch('data.json');
            productData = await response.json();
        } catch (error) { console.error("Could not load product data:", error); }
    }

    // This function INSTANTLY switches the screen (used inside the loader)
    function showScreen(screenToShow) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        screenToShow.classList.add('active');
    }

    // NEW LOADER FUNCTION: Shows loader, waits, then navigates
    function showLoaderAndNavigate(screenToShow, delay = 600) {
        loaderOverlay.classList.add('visible');
        setTimeout(() => {
            showScreen(screenToShow);
            loaderOverlay.classList.remove('visible');
        }, delay);
    }

    function displayProductResults(productId) {
        const product = productData[productId];
        if (!product) return;
        scoreValue.textContent = product.score;
        scoreCircle.className = 'score-circle';
        scoreCircle.classList.add(product.score_color);
        productNameEl.textContent = product.name;
        productCategory.textContent = product.category;
        takeawayTagsContainer.innerHTML = '';
        product.takeaways.forEach(tag => {
            const tagElement = document.createElement('span');
            tagElement.className = `tag ${tag.type}`;
            let iconClass = 'fa-solid fa-check';
            if (tag.type === 'red') iconClass = 'fa-solid fa-triangle-exclamation';
            if (tag.type === 'orange') iconClass = 'fa-solid fa-fire-flame-curved';
            tagElement.innerHTML = `<i class="${iconClass}"></i> ${tag.text}`;
            takeawayTagsContainer.appendChild(tagElement);
        });
        ingredientsList.innerHTML = product.ingredients_html;
        swapName.textContent = product.swap.name;
        swapDesc.textContent = product.swap.description;
        
        // Use the loader for this transition too
        showLoaderAndNavigate(resultsScreen);
    }

    function calculateAndShowBMI() {
        const feet = parseFloat(document.getElementById('height-ft').value);
        const inches = parseFloat(document.getElementById('height-in').value) || 0;
        const pounds = parseFloat(document.getElementById('weight-lbs').value);
        if (!feet || !pounds) { alert('Please enter a valid height and weight.'); return; }
        const totalInches = (feet * 12) + inches;
        const meters = totalInches * 0.0254;
        const kg = pounds * 0.453592;
        const bmi = kg / (meters * meters);
        const bmiFormatted = bmi.toFixed(1);
        bmiValueEl.textContent = bmiFormatted;

        let category = '', colorClass = '', suggestion = '';
        document.querySelectorAll('.goal-btn').forEach(btn => btn.classList.remove('recommended'));

        if (bmi < 18.5) {
            category = 'Underweight'; colorClass = 'orange'; suggestion = 'Based on your BMI, we suggest focusing on gaining weight.';
            document.getElementById('goal-gain').classList.add('recommended');
        } else if (bmi >= 18.5 && bmi <= 24.9) {
            category = 'Normal Weight'; colorClass = 'green'; suggestion = 'Your BMI is in a healthy range! We suggest focusing on getting fit.';
            document.getElementById('goal-fit').classList.add('recommended');
        } else if (bmi >= 25 && bmi <= 29.9) {
            category = 'Overweight'; colorClass = 'orange'; suggestion = 'Based on your BMI, we suggest focusing on shredding weight.';
            document.getElementById('goal-shred').classList.add('recommended');
        } else {
            category = 'Obesity'; colorClass = 'red'; suggestion = 'Based on your BMI, we strongly suggest focusing on shredding weight.';
            document.getElementById('goal-shred').classList.add('recommended');
        }
        bmiCategoryEl.textContent = category;
        bmiCategoryEl.className = `tag ${colorClass}`;
        goalSuggestion.textContent = suggestion;
        bmiResultContainer.classList.remove('hidden');
        bmiContinueBtn.classList.remove('hidden');
    }

    // --- Event Listeners (now using showLoaderAndNavigate) ---

    quickScanBtn.addEventListener('click', () => showLoaderAndNavigate(scannerScreen));
    personalizeBtn.addEventListener('click', () => showLoaderAndNavigate(personalizeNameScreen));

    backBtns.forEach(btn => {
        btn.addEventListener('click', () => showLoaderAndNavigate(onboardingScreen));
    });

    scanNewBtn.addEventListener('click', () => showLoaderAndNavigate(onboardingScreen));
    
    nameContinueBtn.addEventListener('click', () => {
        if (document.getElementById('user-name').value.trim() === '') {
            alert('Please enter your name.'); return;
        }
        showLoaderAndNavigate(personalizeBmiScreen);
    });

    calculateBmiBtn.addEventListener('click', calculateAndShowBMI);
    
    bmiContinueBtn.addEventListener('click', () => showLoaderAndNavigate(personalizeGoalScreen));
    
    goalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            alert(`Great! Your goal has been set. Let's start scanning products.`);
            showLoaderAndNavigate(scannerScreen);
        });
    });

    fileUpload.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;

        if (file.name.includes('cerelac_kids.jpg')) {
            displayProductResults('cerelac_kids');
        } else if (file.name.includes('juice.jpg')) {
            displayProductResults('real_fruit_juice');
        } else {
            alert(`File not recognized. Please upload 'cerelac_kids.jpg' or 'juice.jpg'.`);
        }
        event.target.value = null;
    });

    // --- Initial Load ---
    loadProductData();
    showScreen(onboardingScreen); // No loader on first load
});