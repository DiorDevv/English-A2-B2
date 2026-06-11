let currentLesson=null,currentTab='theory',chatHistory=[],quizAnswers={},quizSubmitted=false;
function jsStr(s){return s.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n').replace(/\r/g,'\\r')}
let aiMode='chat',isSpeaking=false,recognitionActive=false,currentRecognition=null;
let ttsVoiceIdx=0,autoRead=false,speakRecognition=null,speakTranscript='';
let _lastSpeakId=null;
let mediaRecorder=null,audioChunks=[],audioUrl=null;
let speakTimer=null,speakSeconds=0,silenceTimer=null,speakWordCount=0;
let speakStartTime=0,speakPaused=false;
