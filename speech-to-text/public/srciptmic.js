const recordBtn = document.getElementById("recordBtn");
const transcriptDiv = document.getElementById("transcript");

let mediaRecorder;
let audioChunks = [];
let recording = false;

recordBtn.addEventListener("click", async () => {
  if (!recording) {
    startRecording();
  } else {
    stopRecording();
  }
});

async function startRecording() {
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

    transcriptDiv.innerHTML = "⏳ Transcribing, please wait...";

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
      transcriptDiv.textContent = "⚠️ Error sending audio for transcription.";
    }
  };
}

function stopRecording() {
  recording = false;
  recordBtn.textContent = "🎙️ Start Recording";
  recordBtn.classList.remove("recording");
  mediaRecorder.stop();
}
