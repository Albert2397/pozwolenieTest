export const EXAM_CONFIG = Object.freeze({
    questionLimit: 20,
    durationSeconds: 30 * 60,
    passPercentage: 90
});

export const QUESTION_CATEGORIES = Object.freeze({
    kolekcja: Object.freeze({
        label: 'Kolekcja',
        dataFile: 'questions.json'
    }),
    sport: Object.freeze({
        label: 'Sport',
        dataFile: 'questions_sport.json'
    })
});
