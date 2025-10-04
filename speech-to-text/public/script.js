const uploadBtn = document.getElementById("uploadBtn");
const result = document.getElementById("result");
const audioFile = document.getElementById("audioFile");
const recordBtn = document.getElementById("recordBtn");
const transcriptDiv = document.getElementById("transcript");

let mediaRecorder;
let audioChunks = [];
let recording = false;

// ========== 🟢 FILE UPLOAD TRANSCRIPTION ========== //
uploadBtn.addEventListener("click", async () => {
  if (!audioFile.files.length) {
    alert("Please select an audio file first!");
    return;
  }

  const formData = new FormData();
  formData.append("audio", audioFile.files[0]);

  result.textContent = "⏳ Transcribing file...";

  try {
    const response = await fetch("/transcribe", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    if (data.text) {
      result.textContent = "✅ Transcription: " + data.text;
    } else {
      result.textContent = "❌ Error: " + (data.error || "Unknown error");
    }
  } catch (error) {
    console.error(error);
    result.textContent = "⚠️ Failed to upload and transcribe file.";
  }
});

// ========== 🎙️ MICROPHONE RECORDING TRANSCRIPTION ========== //
recordBtn.addEventListener("click", async () => {
  if (!recording) {
    startRecording();
  } else {
    stopRecording();
  }
});

async function startRecording() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];
    recording = true;

    recordBtn.textContent = "⏹ Stop Recording";
    recordBtn.classList.add("recording");

    mediaRecorder.start();

    mediaRecorder.ondataavailable = (e) => audioChunks.push(e.data);

    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: "audio/wav" });
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.wav");

      transcriptDiv.innerHTML = "⏳ Transcribing your voice...";

      try {
        const res = await fetch("/transcribe", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        if (data.text) {
          transcriptDiv.innerHTML = `<strong>Transcribed Text:</strong><br>${data.text}`;
        } else {
          transcriptDiv.textContent = "❌ No text detected or error occurred.";
        }
      } catch (err) {
        console.error(err);
        transcriptDiv.textContent = "⚠️ Error sending audio for transcription.";
      }
    };
  } catch (error) {
    alert("🎙️ Microphone access denied or not supported.");
    console.error(error);
  }
}

function stopRecording() {
  recording = false;
  recordBtn.textContent = "🎙️ Start Recording";
  recordBtn.classList.remove("recording");
  mediaRecorder.stop();
}
