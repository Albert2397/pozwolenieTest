import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Question from '../js/modules/Question.js';

for (const dataFile of ['questions.json', 'questions_sport.json']) {
    test(`${dataFile} zawiera poprawne i unikalne pytania`, async () => {
        const fileUrl = new URL(`../js/data/${dataFile}`, import.meta.url);
        const rawData = JSON.parse(await readFile(fileUrl, 'utf8'));

        assert.ok(Array.isArray(rawData.questions));
        assert.ok(rawData.questions.length > 0);

        const questions = rawData.questions.map(data => new Question(data));
        const ids = questions.map(question => question.id);
        assert.equal(new Set(ids).size, ids.length);
    });
}
