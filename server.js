const express = require('express');
const cors = require('cors');
const path = require('path');
const axios = require('axios');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3002;

// Configuración para producción
if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Verificar que el API key esté configurado
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
if (!GEMINI_API_KEY) {
    console.error('❌ ERROR: GEMINI_API_KEY no está configurada en las variables de entorno');
    console.error('Crea un archivo .env con: GEMINI_API_KEY=tu_api_key_aqui');
    process.exit(1);
}

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent';

async function generateFlashcards(topic, difficulty = 'medium', count = 20) {
    const prompt = `Crea flashcards educativas sobre "${topic}".
    
    Genera exactamente ${count} flashcards de nivel ${difficulty} con el siguiente formato JSON:
    {
        "topic": "Título del tema",
        "difficulty": "${difficulty}",
        "flashcards": [
            {
                "id": 1,
                "front": "Pregunta o concepto a estudiar",
                "back": "Respuesta completa y clara",
                "category": "Subcategoría del tema",
                "difficulty": "easy|medium|hard"
            }
        ]
    }
    
    REQUISITOS:
    - Preguntas claras y específicas
    - Respuestas completas pero concisas
    - Variedad en el tipo de preguntas (definiciones, ejemplos, aplicaciones)
    - Dificultad gradual: ${difficulty === 'easy' ? 'conceptos básicos' : difficulty === 'hard' ? 'análisis profundo y aplicaciones complejas' : 'nivel intermedio con algunos conceptos avanzados'}
    - Categorizar por subtemas cuando sea posible
    
    Responde SOLO con el JSON, sin texto adicional.`;

    try {
        const response = await axios.post(
            GEMINI_API_URL,
            {
                contents: [
                    {
                        parts: [
                            {
                                text: prompt
                            }
                        ]
                    }
                ]
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'X-goog-api-key': GEMINI_API_KEY
                }
            }
        );

        const generatedText = response.data.candidates[0].content.parts[0].text;
        console.log('Respuesta de Gemini:', generatedText);
        
        const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsedData = JSON.parse(jsonMatch[0]);
            console.log(`Flashcards generadas: ${parsedData.flashcards?.length || 0}`);
            return parsedData;
        } else {
            throw new Error('No se pudo extraer JSON válido de la respuesta');
        }
    } catch (error) {
        console.error('Error al generar flashcards:', error);
        throw error;
    }
}

// Endpoint principal para generar flashcards
app.post('/api/generate-flashcards', async (req, res) => {
    try {
        const { topic, difficulty = 'medium', count = 20 } = req.body;
        
        if (!topic) {
            return res.status(400).json({ error: 'El tema es requerido' });
        }

        if (count < 5 || count > 50) {
            return res.status(400).json({ error: 'El número de flashcards debe estar entre 5 y 50' });
        }

        console.log(`Generando ${count} flashcards de nivel ${difficulty} sobre: ${topic}`);
        
        const flashcardsData = await generateFlashcards(topic, difficulty, count);
        
        // Guardar flashcards en archivo JSON para descargar
        const filename = `flashcards_${Date.now()}.json`;
        const filepath = path.join(__dirname, 'public', 'downloads', filename);
        
        if (!fs.existsSync(path.join(__dirname, 'public', 'downloads'))) {
            fs.mkdirSync(path.join(__dirname, 'public', 'downloads'), { recursive: true });
        }
        
        fs.writeFileSync(filepath, JSON.stringify(flashcardsData, null, 2), 'utf8');
        
        res.json({
            success: true,
            message: 'Flashcards generadas exitosamente',
            downloadUrl: `/downloads/${filename}`,
            flashcardsData: flashcardsData
        });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({
            success: false,
            error: 'Error al generar las flashcards',
            details: error.message
        });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Flashcards Generator funcionando correctamente',
        timestamp: new Date().toISOString()
    });
});

// Middleware de seguridad
app.use((req, res, next) => {
    res.removeHeader('X-Powered-By');
    next();
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🃏 Flashcards Generator corriendo en puerto ${PORT}`);
    console.log(`📱 Local: http://localhost:${PORT}`);
    if (process.env.NODE_ENV === 'production') {
        console.log(`🌐 Producción: Servidor listo para recibir conexiones`);
    }
});