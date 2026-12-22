import Question from './Question.js?v=20260816-1';
import { EXAM_CONFIG } from '../config.js?v=20260816-1';

class QuizManager {
    constructor({ fetchFn = globalThis.fetch, config = EXAM_CONFIG } = {}) {
        this.fetchFn = fetchFn;
        this.lastLoadError = null;
        this.allQuestionsData = [];
        this.quizQuestions = [];
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.mode = null;
        this.settings = config;
        // Właściwości dla timera:
        this.timerDuration = config.durationSeconds;
        this.timeLeft = this.timerDuration;
        this.timerIntervalId = null;
        this.onTimerTick = () => {};     // Callback do aktualizacji UI
        this.onTimeExpired = () => {};   // Callback do zakończenia egzaminu
    }

    async loadQuestions(dataFile = 'questions.json') {
        try {
            this.lastLoadError = null;
            this.allQuestionsData = [];
            if (typeof this.fetchFn !== 'function') {
                throw new Error('Brak dostępnej funkcji fetch.');
            }

            const allowedDataFiles = new Set(['questions.json', 'questions_sport.json']);
            if (!allowedDataFiles.has(dataFile)) {
                throw new Error(`Nieobsługiwany zestaw pytań: ${dataFile}.`);
            }

            const questionsUrl = new URL(`../data/${dataFile}`, import.meta.url);
            const response = await this.fetchFn.call(globalThis, questionsUrl);
            if (!response.ok) {
                throw new Error(`Serwer zwrócił HTTP ${response.status}.`);
            }
            const rawData = await response.json();

            if (!rawData || !Array.isArray(rawData.questions)) {
                throw new TypeError('Plik pytań nie zawiera tablicy "questions".');
            }

            const questionsArray = rawData.questions;
            this.allQuestionsData = questionsArray.map(qData => new Question(qData));
            
            console.log("Załadowano pytań:", this.allQuestionsData.length);
            return true;
        } catch (error) {
            this.lastLoadError = error instanceof Error ? error.message : String(error);
            console.error("Błąd ładowania lub parsowania pytań:", error);
            return false;
        }
    }
    
    /**
     * RESETUJE stan quizu (wynik, indeks pytania, timer).
     */
    resetQuiz() {
        this.stopTimer();
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.quizQuestions = [];
        this.mode = null;
        this.timeLeft = this.timerDuration; 
        this.onTimerTick(this.timeLeft); 
    }

    /**
     * Przygotowuje pulę pytań dla nowej sesji quizu.
     */
    startQuiz(mode = 'all', start = 1, end = Infinity) {
        this.stopTimer();
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.mode = mode;
        
        let questionsToUse = [...this.allQuestionsData];

        if (mode === 'trening') {
            questionsToUse = questionsToUse.filter(q => q.id >= start && q.id <= end);
            this.quizQuestions = questionsToUse;
        } 
        
        else if (mode === 'exam') {
            this._shuffleArray(questionsToUse);
            this.quizQuestions = questionsToUse.slice(0, this.settings.questionLimit);
            this.startTimer();
        }
        
        else {
             this.quizQuestions = questionsToUse;
        }
    }

    getCurrentQuestion() {
        return this.quizQuestions[this.currentQuestionIndex] || null;
    }
    
    checkAnswer(selectedKey) {
        const currentQuestion = this.getCurrentQuestion();
        if (!currentQuestion) return false;

        const isCorrect = currentQuestion.checkAnswer(selectedKey);

        if (isCorrect) {
            this.score++;
        }

        this.currentQuestionIndex++; 
        
        if (this.isQuizFinished()) {
            this.stopTimer();
        }
        
        return isCorrect;
    }
    
    isQuizFinished() {
        return this.currentQuestionIndex >= this.quizQuestions.length;
    }

    /**
     * Zatrzymuje egzamin i ustawia go jako zakończony.
     */
    przerwijEgzamin() {
        this.stopTimer();
        // Ustawienie currentQuestionIndex na max, by symulować zakończenie
        this.currentQuestionIndex = this.quizQuestions.length; 
    }

    // ---------- LOGIKA TIMERA ----------
    
    startTimer() {
        this.timeLeft = this.timerDuration; 
        this.onTimerTick(this.timeLeft); 
        
        this.timerIntervalId = setInterval(() => {
            this.timeLeft--;
            this.onTimerTick(this.timeLeft); 

            if (this.timeLeft <= 0) {
                this.stopTimer();
                this.currentQuestionIndex = this.quizQuestions.length;
                this.onTimeExpired(); 
            }
        }, 1000);
    }

    stopTimer() {
        if (this.timerIntervalId) {
            clearInterval(this.timerIntervalId);
            this.timerIntervalId = null;
        }
    }
    // -----------------------------------
    
    getTotalQuestionCount() {
        return this.allQuestionsData.length;
    }

    _shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

export default QuizManager;
