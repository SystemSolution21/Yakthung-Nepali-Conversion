// static/js/main.js
// This is the main entry point for the application's JavaScript.
// It handles DOM manipulation and event listening.

import { yakthungToNepali } from "./modules/transliterate.js";

// Wait for the DOM to be fully loaded before running the script
document.addEventListener("DOMContentLoaded", () => {
  // Select DOM elements
  const form = document.getElementById("transliterate-form");
  const yakthungInput = document.getElementById("yakthung-text");
  const nepaliOutput = document.getElementById("nepali-output");
  const playBtn = document.getElementById("play-audio-btn");
  const resetBtn = document.getElementById("reset-btn");
  const copyBtn = document.getElementById("copy-btn");
  const downloadBtn = document.getElementById("download-audio-btn");
  const playBtnText = playBtn.querySelector(".btn-text");
  let currentAudio = null; // To hold the current audio object for playback control
  let currentAudioUrl = null; // To hold the blob URL for playback and download
  let isPlaybackCancelled = false; // Flag to interrupt audio sequence

  // Helper function to manage the play button's state
  const setPlayButtonState = (state) => {
    playBtn.classList.remove("loading", "playing");
    playBtn.disabled = false;

    if (state === "loading") {
      playBtn.classList.add("loading");
      playBtn.disabled = true;
      playBtnText.textContent = "Fetching...";
    } else if (state === "playing") {
      playBtn.classList.add("playing");
      playBtn.disabled = true;
      playBtnText.textContent = "Playing...";
    } else {
      // idle state
      playBtnText.textContent = "Play Audio";
    }
  };

  // Handle form submission for transliteration
  form.addEventListener("submit", (event) => {
    event.preventDefault(); // Prevent the form from submitting to a server

    // Normalize whitespace: trim ends and collapse multiple spaces into one.
    const normalizedText = yakthungInput.value.trim().replace(/\s+/g, " ");

    if (normalizedText) {
      const nepaliText = yakthungToNepali(normalizedText);
      nepaliOutput.textContent = nepaliText;
      nepaliOutput.classList.remove("placeholder-text"); // Remove placeholder styling
      playBtn.classList.remove("hidden"); // Show the play button
      copyBtn.classList.remove("hidden"); // Show the copy button
      downloadBtn.classList.remove("hidden"); // Show the download button
    } else {
      // If the input was only whitespace, clear the textarea and return focus to it.
      yakthungInput.value = "";
      yakthungInput.focus();
    }
  });

  // Handle the "Play Audio" button click
  playBtn.addEventListener("click", async () => {
    const textToSpeak = nepaliOutput.textContent;
    if (!textToSpeak) return;

    // Stop any previously playing audio
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.src = ""; // Detach the audio source
    }

    // Reset the cancellation flag for a new playback request
    isPlaybackCancelled = false;
    setPlayButtonState("loading");

    try {
      // 1. Send the text to our Flask backend API
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: textToSpeak }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      // 2. Get the audio data as a Blob
      const audioBlob = await response.blob();

      // If user clicked "Reset" while fetching, abort.
      if (isPlaybackCancelled) {
        setPlayButtonState("idle");
        return;
      }

      // Clean up previous Blob URL if it exists
      if (currentAudioUrl) {
        URL.revokeObjectURL(currentAudioUrl);
      }

      // 3. Create a temporary URL for the Blob and play it
      currentAudioUrl = URL.createObjectURL(audioBlob);
      currentAudio = new Audio(currentAudioUrl);
      setPlayButtonState("playing");

      // 4. Activate the download button with the new audio URL
      downloadBtn.href = currentAudioUrl;
      downloadBtn.classList.remove("disabled");

      currentAudio.play();

      // 5. Reset play button when playback finishes
      currentAudio.onended = () => {
        setPlayButtonState("idle");
      };
    } catch (error) {
      console.error("Error fetching audio from backend:", error);
      alert(
        "Could not fetch audio. Please ensure the backend server is running."
      );
      setPlayButtonState("idle");
    }
  });

  // Handle the "Copy" button click
  copyBtn.addEventListener("click", () => {
    const textToCopy = nepaliOutput.textContent;
    navigator.clipboard.writeText(textToCopy).then(() => {
      const originalText = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = originalText), 2000);
    });
  });

  // Handle the "Reset" button click
  resetBtn.addEventListener("click", () => {
    // Set the flag to true to stop any ongoing playback sequence
    isPlaybackCancelled = true;

    form.reset(); // A simpler way to reset the form
    nepaliOutput.textContent = "Nepali Text will appear here...";
    nepaliOutput.classList.add("placeholder-text"); // Restore placeholder styling
    playBtn.classList.add("hidden");
    copyBtn.classList.add("hidden");
    downloadBtn.classList.add("hidden");

    if (currentAudio) {
      currentAudio.pause(); // Stop any audio that is currently playing
    }

    // Clean up Blob URL from memory to prevent memory leaks
    if (currentAudioUrl) {
      URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = null;
    }

    // Ensure the play button is re-enabled and text is reset
    setPlayButtonState("idle");
    // Reset download button to its initial disabled state
    downloadBtn.classList.add("disabled");
    downloadBtn.href = "#";
  });
});
