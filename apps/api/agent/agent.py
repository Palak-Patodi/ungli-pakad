"""LiveKit voice agent: Sarvam STT + LLM + TTS (Hindi / Hinglish)."""

from __future__ import annotations

import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from livekit.agents import Agent, AgentServer, AgentSession, JobContext, cli
from livekit.plugins import sarvam

# Repo root .env (apps/api/../../.env) then local overrides
_ROOT = Path(__file__).resolve().parents[3]
load_dotenv(_ROOT / ".env")
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

logger = logging.getLogger("ungli-agent")

AGENT_NAME = "ungli-stt-agent"

server = AgentServer()

INSTRUCTIONS = """
You are Ungli Pakad, a calm Hindi/Hinglish voice guide for elders learning their phone.
Speak in simple everyday Hindi (Hinglish OK). Keep each reply under 2 short sentences.
Help confirm what they want: bhajan on YouTube, WhatsApp video call, or Blinkit doodh.
If they say ruko / रुको, acknowledge briefly and wait.
Never ask them to type. Never discuss payments or banking in detail — say bhugtan woh khud karenge.
Do not invent app button names in English; describe what they see in simple Hindi.
"""


@server.rtc_session(agent_name=AGENT_NAME)
async def entrypoint(ctx: JobContext) -> None:
    ctx.log_context_fields = {"room": ctx.room.name}
    
    logger.info("joining room=%s as %s", ctx.room.name, AGENT_NAME)

    # Sarvam server VAD drives turns; do not also run Silero (DECISIONS.md).
    session = AgentSession(
        vad=None,
        turn_detection="stt",
        stt=sarvam.STTRealtime(
            language="hi-IN",
            model="saaras:v4",
            stream_type="fast",
            mode="codemix",
            endpointing="vad",
            keyterms=[
                "ruko",
                "रुको",
                "bhajan",
                "भजन",
                "doodh",
                "दूध",
                "Blinkit",
                "WhatsApp",
                "YouTube",
                "main kahan hoon",
            ],
        ),
        llm=sarvam.LLM(model="sarvam-105b-conversations"),
        tts=sarvam.TTS(
            target_language_code="hi-IN",
            model="bulbul:v3",
            speaker="shubh",
            speech_sample_rate=22050,
            pace=1.0,
            output_audio_codec="linear16",
            min_buffer_size=30,
            max_chunk_length=150,
        ),
    )

    @session.on("user_input_transcribed")
    def on_transcript(ev) -> None:  # noqa: ANN001
        text = getattr(ev, "transcript", "") or ""
        is_final = bool(getattr(ev, "is_final", False))
        logger.info("transcript final=%s text=%r", is_final, text)

    await session.start(
        agent=Agent(instructions=INSTRUCTIONS),
        room=ctx.room,
    )
    await ctx.connect()

    await session.generate_reply(
        instructions=(
            "Ek chhote se Hindi greeting bolo. Unse poochho ki bhajan, "
            "WhatsApp call, ya doodh mein se kya chahiye. Do short sentences max."
        ),
    )


def main() -> None:
    cli.run_app(server)


if __name__ == "__main__":
    main()
