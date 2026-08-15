import test from 'node:test';
import assert from 'node:assert/strict';
import QuizManager from '../js/modules/QuizManager.js';
import Question from '../js/modules/Question.js';

const makeQuestion = number => new Question({
    number,
    question: `Pytanie ${number}`,
    answers: [
        { label: 'a', text: 'Tak', is_correct: true },
        { label: 'b', text: 'Nie', is_correct: false }
    ]
});

test('loadQuestions zgłasza niepowodzenie dla odpowiedzi HTTP z błędem', async () => {
    const manager = new QuizManager({
        fetchFn: async () => ({ ok: false, status: 404 })
    });

    assert.equal(await manager.loadQuestions(), false);
    assert.equal(manager.getTotalQuestionCount(), 0);
});

test('loadQuestions odrzuca nieprawidłowy format danych', async () => {
    const manager = new QuizManager({
        fetchFn: async () => ({ ok: true, json: async () => ({ items: [] }) })
    });

    assert.equal(await manager.loadQuestions(), false);
});

test('loadQuestions potrafi wybrać sportowy zestaw danych', async () => {
    let requestedUrl;
    const manager = new QuizManager({
        fetchFn: async url => {
            requestedUrl = String(url);
            return {
                ok: true,
                json: async () => ({ questions: [] })
            };
        }
    });

    assert.equal(await manager.loadQuestions('questions_sport.json'), true);
    assert.match(requestedUrl, /\/data\/questions_sport\.json$/);
});

test('loadQuestions odrzuca nieznany plik danych', async () => {
    const manager = new QuizManager({ fetchFn: async () => assert.fail('fetch nie powinien zostać wywołany') });

    assert.equal(await manager.loadQuestions('../sekret.json'), false);
    assert.match(manager.lastLoadError, /Nieobsługiwany zestaw/);
});

test('egzamin uruchamia timer także przy liczbie pytań równej limitowi', () => {
    const manager = new QuizManager({
        config: { questionLimit: 2, durationSeconds: 60, passPercentage: 90 }
    });
    manager.allQuestionsData = [makeQuestion(1), makeQuestion(2)];
    let timerStarted = false;
    manager.startTimer = () => { timerStarted = true; };

    manager.startQuiz('exam');

    assert.equal(timerStarted, true);
    assert.equal(manager.mode, 'exam');
    assert.equal(manager.quizQuestions.length, 2);
});

test('reset usuwa poprzednią pulę i tryb quizu', () => {
    const manager = new QuizManager();
    manager.quizQuestions = [makeQuestion(1)];
    manager.mode = 'exam';

    manager.resetQuiz();

    assert.deepEqual(manager.quizQuestions, []);
    assert.equal(manager.mode, null);
});

test('upływ czasu kończy quiz przed wywołaniem callbacku', () => {
    const manager = new QuizManager({
        config: { questionLimit: 1, durationSeconds: 1, passPercentage: 90 }
    });
    manager.quizQuestions = [makeQuestion(1)];
    let expired = false;
    manager.onTimeExpired = () => { expired = true; };

    const originalSetInterval = globalThis.setInterval;
    const originalClearInterval = globalThis.clearInterval;
    let intervalCallback;
    globalThis.setInterval = callback => {
        intervalCallback = callback;
        return 1;
    };
    globalThis.clearInterval = () => {};

    try {
        manager.startTimer();
        intervalCallback();
    } finally {
        globalThis.setInterval = originalSetInterval;
        globalThis.clearInterval = originalClearInterval;
    }

    assert.equal(expired, true);
    assert.equal(manager.isQuizFinished(), true);
});
