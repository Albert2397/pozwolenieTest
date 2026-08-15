import test from 'node:test';
import assert from 'node:assert/strict';
import UIManager from '../js/modules/UIManager.js';

const createElement = () => ({
    style: {},
    innerHTML: '',
    textContent: '',
    querySelectorAll: () => []
});

const installDocument = elements => {
    const previousDocument = globalThis.document;
    globalThis.document = {
        getElementById: id => elements[id] ?? null,
        activeElement: null
    };
    return () => { globalThis.document = previousDocument; };
};

test('zmiana widoku anuluje oczekujące przejście po odpowiedzi', () => {
    const restoreDocument = installDocument({});
    try {
        const ui = new UIManager();
        ui.pendingTransitionId = setTimeout(() => {}, 10_000);

        ui._hideAllViews();

        assert.equal(ui.pendingTransitionId, null);
    } finally {
        restoreDocument();
    }
});

test('wynik pustego quizu pokazuje 0% zamiast NaN', () => {
    const resultsScreen = createElement();
    const examResultsContent = createElement();
    const restoreDocument = installDocument({
        'results-screen': resultsScreen,
        'exam-results-content': examResultsContent
    });

    try {
        const ui = new UIManager();
        ui.showResults({
            finalScore: 0,
            totalQuestions: 0,
            quizManager: {},
            mode: 'exam'
        });

        assert.match(examResultsContent.innerHTML, /0%/);
        assert.doesNotMatch(examResultsContent.innerHTML, /NaN/);
    } finally {
        restoreDocument();
    }
});
