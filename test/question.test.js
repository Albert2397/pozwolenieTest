import test from 'node:test';
import assert from 'node:assert/strict';
import Question from '../js/modules/Question.js';

const validQuestion = {
    number: 1,
    question: 'Przykładowe pytanie?',
    answers: [
        { label: 'a', text: 'Tak', is_correct: true },
        { label: 'b', text: 'Nie', is_correct: false }
    ]
};

test('Question normalizuje etykietę i sprawdza odpowiedź bez względu na wielkość liter', () => {
    const question = new Question(validQuestion);

    assert.equal(question.correctKey, 'A');
    assert.equal(question.checkAnswer('a'), true);
    assert.equal(question.checkAnswer('B'), false);
});

test('Question odrzuca brak lub wiele poprawnych odpowiedzi', () => {
    const noCorrect = structuredClone(validQuestion);
    noCorrect.answers[0].is_correct = false;
    assert.throws(() => new Question(noCorrect), /dokładnie jedną/);

    const twoCorrect = structuredClone(validQuestion);
    twoCorrect.answers[1].is_correct = true;
    assert.throws(() => new Question(twoCorrect), /dokładnie jedną/);
});

test('Question odrzuca powtórzone etykiety', () => {
    const duplicate = structuredClone(validQuestion);
    duplicate.answers[1].label = 'A';

    assert.throws(() => new Question(duplicate), /powtórzoną etykietę/);
});
