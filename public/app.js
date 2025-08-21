document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('flashcardForm');
    const generateBtn = document.getElementById('generateBtn');
    const loadingSection = document.getElementById('loadingSection');
    const resultSection = document.getElementById('resultSection');
    const errorSection = document.getElementById('errorSection');
    const studyArea = document.getElementById('studyArea');
    const generatorCard = document.getElementById('generatorCard');
    
    // Variables para las flashcards
    let currentFlashcards = [];
    let currentIndex = 0;
    let isFlipped = false;

    // Rate limiting
    const cooldownTime = 30000; // 30 segundos

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const topic = document.getElementById('topic').value.trim();
        const difficulty = document.getElementById('difficulty').value;
        const count = parseInt(document.getElementById('count').value);
        
        if (!topic) {
            showError('Por favor, ingresa un tema para estudiar.');
            return;
        }

        // Rate limiting
        const lastGeneration = localStorage.getItem('lastFlashcardsGeneration');
        const now = Date.now();

        if (lastGeneration && (now - parseInt(lastGeneration)) < cooldownTime) {
            const remainingTime = Math.ceil((cooldownTime - (now - parseInt(lastGeneration))) / 1000);
            showError(`Por favor espera ${remainingTime} segundos antes de generar nuevas flashcards.`);
            return;
        }

        try {
            localStorage.setItem('lastFlashcardsGeneration', now.toString());
            showLoading();
            
            const response = await fetch('/api/generate-flashcards', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ topic, difficulty, count })
            });

            const data = await response.json();

            if (data.success) {
                showSuccess(data.downloadUrl, data.flashcardsData);
            } else {
                showError(data.error || 'Error desconocido al generar las flashcards');
            }
        } catch (error) {
            console.error('Error:', error);
            showError('Error de conexión. Verifica que el servidor esté funcionando.');
        }
    });

    function showLoading() {
        hideAllSections();
        loadingSection.style.display = 'block';
        loadingSection.classList.add('animate-slide-in');
        generateBtn.disabled = true;
        updateButtonState();
    }

    function showSuccess(downloadUrl, flashcardsData) {
        hideAllSections();
        resultSection.style.display = 'block';
        resultSection.classList.add('animate-slide-in');
        
        // Configurar enlace de descarga
        const downloadLink = document.getElementById('downloadLink');
        downloadLink.href = downloadUrl;
        
        // Guardar flashcards para el modo estudio
        currentFlashcards = flashcardsData.flashcards || [];
        currentIndex = 0;
        isFlipped = false;
        
        // Configurar botón de estudio
        const studyBtn = document.getElementById('studyBtn');
        studyBtn.onclick = startStudyMode;
        
        generateBtn.disabled = false;
        updateButtonState();
    }

    function showError(message) {
        hideAllSections();
        errorSection.style.display = 'block';
        errorSection.classList.add('animate-slide-in');
        document.getElementById('errorMessage').textContent = message;
        generateBtn.disabled = false;
        updateButtonState();
    }

    function hideAllSections() {
        [loadingSection, resultSection, errorSection].forEach(section => {
            section.style.display = 'none';
            section.classList.remove('animate-slide-in');
        });
    }

    function updateButtonState() {
        const lastGeneration = localStorage.getItem('lastFlashcardsGeneration');
        const now = Date.now();

        if (lastGeneration && (now - parseInt(lastGeneration)) < cooldownTime) {
            const remainingTime = Math.ceil((cooldownTime - (now - parseInt(lastGeneration))) / 1000);
            generateBtn.disabled = true;
            generateBtn.innerHTML = `<i class="fas fa-clock me-2"></i>Espera ${remainingTime}s`;
            
            setTimeout(updateButtonState, 1000);
        } else {
            if (!generateBtn.disabled) {
                generateBtn.innerHTML = '<i class="fas fa-magic me-2"></i>Generar Flashcards';
            }
        }
    }

    function startStudyMode() {
        if (currentFlashcards.length === 0) {
            showError('No hay flashcards para estudiar');
            return;
        }

        hideAllSections();
        generatorCard.style.display = 'none';
        studyArea.style.display = 'block';
        studyArea.classList.add('animate-slide-in');
        
        currentIndex = 0;
        isFlipped = false;
        showCurrentFlashcard();
        setupStudyControls();
    }

    function showCurrentFlashcard() {
        if (currentFlashcards.length === 0) return;

        const flashcard = currentFlashcards[currentIndex];
        const flashcardElement = document.getElementById('flashcardElement');
        const questionElement = document.getElementById('flashcardQuestion');
        const answerElement = document.getElementById('flashcardAnswer');
        const progressText = document.getElementById('progressText');
        
        // Actualizar contenido
        questionElement.textContent = flashcard.front;
        answerElement.textContent = flashcard.back;
        progressText.textContent = `${currentIndex + 1} / ${currentFlashcards.length}`;
        
        // Reset flip state
        flashcardElement.classList.remove('flipped');
        isFlipped = false;
        
        // Update navigation buttons
        document.getElementById('prevBtn').disabled = currentIndex === 0;
        document.getElementById('nextBtn').disabled = currentIndex === currentFlashcards.length - 1;
        
        if (currentIndex === currentFlashcards.length - 1) {
            document.getElementById('nextBtn').innerHTML = 'Finalizar <i class="fas fa-flag-checkered ms-2"></i>';
        } else {
            document.getElementById('nextBtn').innerHTML = 'Siguiente <i class="fas fa-chevron-right ms-2"></i>';
        }
    }

    function setupStudyControls() {
        const flashcardElement = document.getElementById('flashcardElement');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        // Flip card on click
        flashcardElement.onclick = function() {
            flashcardElement.classList.toggle('flipped');
            isFlipped = !isFlipped;
        };
        
        // Navigation
        prevBtn.onclick = function() {
            if (currentIndex > 0) {
                currentIndex--;
                showCurrentFlashcard();
            }
        };
        
        nextBtn.onclick = function() {
            if (currentIndex < currentFlashcards.length - 1) {
                currentIndex++;
                showCurrentFlashcard();
            } else {
                // Finished studying
                alert('¡Felicidades! Has terminado de estudiar todas las flashcards.');
                resetApp();
            }
        };
        
        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            if (studyArea.style.display === 'block') {
                switch(e.key) {
                    case 'ArrowLeft':
                        e.preventDefault();
                        prevBtn.click();
                        break;
                    case 'ArrowRight':
                        e.preventDefault();
                        nextBtn.click();
                        break;
                    case ' ':
                    case 'Enter':
                        e.preventDefault();
                        flashcardElement.click();
                        break;
                }
            }
        });
    }

    // Global functions
    window.resetApp = function() {
        hideAllSections();
        generatorCard.style.display = 'block';
        studyArea.style.display = 'none';
        form.reset();
        currentFlashcards = [];
        currentIndex = 0;
        isFlipped = false;
        updateButtonState();
    };

    // Health check on page load
    window.addEventListener('load', async function() {
        try {
            const response = await fetch('/api/health');
            const data = await response.json();
            console.log('Servidor:', data.message);
        } catch (error) {
            console.warn('No se pudo conectar con el servidor:', error);
        }
        
        updateButtonState();
    });

    // Initialize button state
    updateButtonState();
});