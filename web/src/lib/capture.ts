export type CaptureSource = "microphone" | "shared";

export class CaptureError extends Error {}

export async function captureAudio(
  source: CaptureSource,
  includeMicrophone: boolean,
  signal: AbortSignal,
) {
  const inputs: MediaStream[] = [];
  let context: AudioContext | undefined;
  let output: MediaStream | undefined;
  const release = () => {
    signal.removeEventListener("abort", release);
    for (const media of inputs)
      media.getTracks().forEach((track) => track.stop());
    output?.getTracks().forEach((track) => track.stop());
    if (context && context.state !== "closed")
      void context.close().catch(() => {});
    context = undefined;
  };

  async function acquire(request: Promise<MediaStream>) {
    const media = await request;
    if (signal.aborted) {
      media.getTracks().forEach((track) => track.stop());
      signal.throwIfAborted();
    }
    inputs.push(media);
    return media;
  }

  signal.throwIfAborted();
  signal.addEventListener("abort", release, { once: true });
  try {
    const devices = navigator.mediaDevices;
    if (typeof MediaRecorder === "undefined") {
      throw new CaptureError(
        "Recording is unavailable in this browser view. Upload a recording or paste a transcript.",
      );
    }
    if (source === "microphone") {
      if (!devices?.getUserMedia) {
        throw new CaptureError(
          "Microphone recording is unavailable in this browser view. Upload audio instead.",
        );
      }
      const microphone = await acquire(devices.getUserMedia({ audio: true }));
      return {
        audio: microphone,
        endTracks: microphone.getAudioTracks(),
        release,
      };
    }
    if (!devices?.getDisplayMedia) {
      throw new CaptureError(
        "Tab audio sharing is unavailable in this browser view. Upload a meeting recording or paste its transcript.",
      );
    }

    // Request sharing from the click, before any other permission prompt.
    const shared = await acquire(
      devices.getDisplayMedia({ video: true, audio: true }),
    );
    const sharedAudio = shared.getAudioTracks();
    if (!sharedAudio.length) {
      throw new CaptureError(
        "The shared tab did not include audio. Choose the meeting tab and turn on Share tab audio, or upload a recording.",
      );
    }
    const endTracks = shared.getTracks();
    const tabAudio = new MediaStream(sharedAudio);
    if (!includeMicrophone) return { audio: tabAudio, endTracks, release };

    let microphone: MediaStream;
    try {
      microphone = await acquire(devices.getUserMedia({ audio: true }));
    } catch (error) {
      signal.throwIfAborted();
      throw new CaptureError(
        "Microphone access was denied. Allow microphone access or turn off Include my microphone and share again.",
        { cause: error },
      );
    }
    if (endTracks.some((track) => track.readyState === "ended")) {
      throw new CaptureError(
        "Tab sharing ended before recording started. Share the meeting tab again.",
      );
    }
    context = new AudioContext();
    const mix = context.createMediaStreamDestination();
    output = mix.stream;
    context.createMediaStreamSource(tabAudio).connect(mix);
    context.createMediaStreamSource(microphone).connect(mix);
    await context.resume();
    signal.throwIfAborted();
    return {
      audio: output,
      endTracks: [...endTracks, ...microphone.getAudioTracks()],
      release,
    };
  } catch (error) {
    release();
    throw error;
  }
}
