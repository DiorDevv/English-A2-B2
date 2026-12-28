let currentLesson=null,chatHistory=[],quizAnswers={},quizSubmitted=false;
let aiMode='speaking',isSpeaking=false,recognitionActive=false,currentRecognition=null; // gapirish bosqichi mashqdan boshlanadi, yozma suhbat tanlansa ochiladi
let ttsVoiceIdx=0,autoRead=false;
let _lastSpeakId=null,audioUrl=null;
