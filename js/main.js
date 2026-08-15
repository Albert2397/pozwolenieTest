import QuizManager from './modules/QuizManager.js?v=20260816-1';
import UIManager from './modules/UIManager.js?v=20260816-1';
import { QUESTION_CATEGORIES } from './config.js?v=20260816-1';

const initApp = async () => {
    const quizManager = new QuizManager();
    const uiManager = new UIManager();

    quizManager.onTimerTick = (timeLeft) => {
        uiManager.updateTimer(timeLeft);
    };

    quizManager.onTimeExpired = () => {
        // Natychmiastowe wyświetlenie wyników z informacją o końcu czasu
        uiManager.showResults({
            finalScore: quizManager.score,
            totalQuestions: quizManager.quizQuestions.length,
            quizManager,
            mode: 'exam',
            reason: 'expired'
        });
    };
    uiManager.setupEventListeners(quizManager);
    uiManager.updateTimer(quizManager.timerDuration);

    const categorySelection = document.getElementById('category-selection');
    const categoryLabel = document.getElementById('selected-category-label');
    const trainingModeLink = document.getElementById('training-mode-link');
    const lawLink = document.getElementById('law-link');
    const backToCategoriesButton = document.getElementById('back-to-category-selection');

    categorySelection?.addEventListener('click', async event => {
        const button = event.target.closest('[data-category]');
        if (!button) return;

        const categoryKey = button.dataset.category;
        const category = QUESTION_CATEGORIES[categoryKey];
        if (!category) return;

        const categoryButtons = categorySelection.querySelectorAll('[data-category]');
        categoryButtons.forEach(item => { item.disabled = true; });

        const success = await quizManager.loadQuestions(category.dataFile);
        categoryButtons.forEach(item => { item.disabled = false; });

        if (!success || quizManager.getTotalQuestionCount() === 0) {
            console.error('Aplikacja nie może wystartować - błąd ładowania pytań.');
            const details = quizManager.lastLoadError ? ` Szczegóły: ${quizManager.lastLoadError}` : '';
            uiManager.showLoadError(`Nie udało się załadować pytań.${details}`);
            return;
        }

        if (categoryLabel) categoryLabel.textContent = `Wybrany zestaw: ${category.label}`;
        if (trainingModeLink) trainingModeLink.href = `trening.html?category=${categoryKey}`;
        if (lawLink) lawLink.style.display = categoryKey === 'sport' ? 'none' : 'block';
        uiManager.showMenu();
    });

    backToCategoriesButton?.addEventListener('click', () => {
        quizManager.resetQuiz();
        uiManager.showCategorySelection();
    });

    uiManager.showCategorySelection();
};

document.addEventListener('DOMContentLoaded', initApp);
