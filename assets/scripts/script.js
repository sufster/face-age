const webcam = document.getElementById("webcam");
const live = new Webcam(webcam, "user");
const info = document.getElementById("info");

let interval;

Promise.all([
  faceapi.nets.tinyFaceDetector.loadFromUri("../models"),
  faceapi.nets.faceLandmark68Net.loadFromUri("../models"),
  faceapi.nets.faceRecognitionNet.loadFromUri("../models"),
  faceapi.nets.ageGenderNet.loadFromUri("../models")
]).then(startStream);

function startStream() {
  live.start();
}

webcam.addEventListener("play", () => {
  if (interval) clearInterval(interval);

  interval = setInterval(async () => {
    const detections = await faceapi
      .detectAllFaces(webcam, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withAgeAndGender(); // 👈 IMPORTANT

    console.log(detections);

    if (detections.length === 0) {
      info.textContent = "No face(s) detected. Please remove obstructions.";
      return;
    }

    info.innerHTML = detections.map(d => {
      const age = Math.round(d.age);
      const gender = d.gender;
      const prob = Math.round(d.genderProbability * 100);

      return `👤 Age: ${age} | Gender: ${gender} (${prob}%)`;
    }).join("<br>");

  }, 500);
});