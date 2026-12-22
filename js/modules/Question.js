/**
 * Klasa reprezentująca pojedyncze pytanie (obsługuje format JSON z tablicą odpowiedzi).
 */
class Question {
    // Akceptuje pola: number, question, answers
    constructor({ number, question, answers }) {
        if (!Number.isInteger(number) || number < 1) {
            throw new TypeError('Pytanie musi mieć dodatni, całkowity numer.');
        }
        if (typeof question !== 'string' || question.trim() === '') {
            throw new TypeError(`Pytanie ${number} nie ma treści.`);
        }
        if (!Array.isArray(answers) || answers.length < 2) {
            throw new TypeError(`Pytanie ${number} musi mieć co najmniej dwie odpowiedzi.`);
        }

        const labels = new Set();
        answers.forEach(answer => {
            if (typeof answer.label !== 'string' || answer.label.trim() === '') {
                throw new TypeError(`Pytanie ${number} zawiera odpowiedź bez etykiety.`);
            }
            if (typeof answer.text !== 'string' || answer.text.trim() === '') {
                throw new TypeError(`Pytanie ${number} zawiera odpowiedź bez treści.`);
            }

            const normalizedLabel = answer.label.toUpperCase();
            if (labels.has(normalizedLabel)) {
                throw new TypeError(`Pytanie ${number} zawiera powtórzoną etykietę odpowiedzi.`);
            }
            labels.add(normalizedLabel);
        });

        if (answers.filter(answer => answer.is_correct === true).length !== 1) {
            throw new TypeError(`Pytanie ${number} musi mieć dokładnie jedną poprawną odpowiedź.`);
        }

        this.id = number;
        this.text = question.trim();
        this.rawAnswers = answers;
        this.correctKey = this._findCorrectKey();
    }
    
    /**
     * Wyszukuje i zwraca klucz (label) poprawnej odpowiedzi.
     * @returns {string|null} Klucz odpowiedzi (np. 'A', 'B') lub null.
     */
    _findCorrectKey() {
        // Znajduje obiekt odpowiedzi, gdzie is_correct jest true
        const correct = this.rawAnswers.find(answer => answer.is_correct);
        // Zwracamy klucz (np. 'a', 'b') zamieniony na wielką literę ('A', 'B')
        return correct ? correct.label.toUpperCase() : null; 
    }

    /**
     * Sprawdza, czy podany klucz jest poprawny.
     */
    checkAnswer(selectedKey) {
        if (!selectedKey) return false;
        return selectedKey.toUpperCase() === this.correctKey;
    }

    /**
     * Zwraca całą tablicę obiektów odpowiedzi.
     */
    getAnswers() {
        return this.rawAnswers;
    }
}

export default Question;
