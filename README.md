# Flashcards Generator AI

Generador inteligente de tarjetas de estudio (flashcards) usando IA con Gemini 2.5 Pro.

## 🎯 Características

- **Generación inteligente**: Crea flashcards personalizadas sobre cualquier tema
- **3 niveles de dificultad**: Fácil, Medio, Difícil
- **Cantidad personalizable**: 5 a 50 flashcards por sesión
- **Modo de estudio interactivo**: Tarjetas con efecto flip 3D
- **Navegación completa**: Botones y teclado (flechas, espacio)
- **Rate limiting**: Previene abuso con cooldown de 30s
- **Descarga**: Exporta flashcards en formato JSON
- **Responsive**: Funciona en todos los dispositivos

## 🚀 Instalación Local

1. Clonar el repositorio
2. Instalar dependencias:
```bash
npm install
```

3. Configurar variables de entorno:
```bash
cp .env.example .env
# Editar .env con tu API key de Gemini
```

4. Iniciar el servidor:
```bash
npm start
```

5. Abrir navegador en `http://localhost:3002`

## 🎮 Cómo Usar

1. **Ingresa un tema**: Ej. "Anatomía humana", "Historia de México"
2. **Selecciona dificultad**: Fácil, Medio o Difícil
3. **Elige cantidad**: Entre 5 y 50 flashcards
4. **Genera**: Haz clic en "Generar Flashcards"
5. **Estudia**: Usa el modo interactivo para repasar

## ⌨️ Controles de Estudio

- **← →**: Navegar entre tarjetas
- **Espacio/Enter**: Voltear tarjeta
- **Click**: Voltear tarjeta
- **Botones**: Navegación visual

## 🛠️ Tecnologías

- **Backend**: Node.js, Express
- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5
- **IA**: Gemini 2.5 Pro API
- **Seguridad**: Variables de entorno, Rate limiting

## 📦 Deploy

Compatible con Render, Railway, Vercel y otros servicios.

Variables de entorno requeridas:
- `GEMINI_API_KEY`: Tu API key de Gemini AI
- `PORT`: Puerto del servidor (opcional)

## 🎨 Características del UI

- Diseño moderno con gradientes
- Animaciones suaves
- Tarjetas 3D con efecto flip
- Progress indicators
- Estados de loading y error
- Responsive design

## 🔒 Seguridad

- API key protegida en variables de entorno
- Rate limiting de 30 segundos entre generaciones
- Headers de seguridad
- Validación de entrada

## 📝 Formato de Flashcards

Las flashcards se generan en formato JSON:

```json
{
  "topic": "Anatomía Humana",
  "difficulty": "medium",
  "flashcards": [
    {
      "id": 1,
      "front": "¿Cuál es el hueso más largo del cuerpo humano?",
      "back": "El fémur, ubicado en el muslo",
      "category": "Sistema Esquelético",
      "difficulty": "medium"
    }
  ]
}
```

## 🎓 Casos de Uso

- **Estudiantes**: Preparación para exámenes
- **Profesores**: Crear material de estudio
- **Autodidactas**: Aprender nuevos temas
- **Profesionales**: Certificaciones y capacitación# Flashcards
