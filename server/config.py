import os
import sys
from dotenv import load_dotenv
from openai import OpenAI, AsyncOpenAI

# Load environment variables
load_dotenv()

# Determine active LLM provider ("opencode" or "local")
LLM_PROVIDER = os.getenv("LLM_PROVIDER", "opencode").lower()

if LLM_PROVIDER == "local":
    try:
        from local_llama_client import LocalLlamaClient
        local_llama = LocalLlamaClient()
        
        client = local_llama.client
        async_client = local_llama.async_client
        MODEL_NAME = local_llama.default_model
        
        # Build model list dynamically based on detected models
        MODEL_LIST = [MODEL_NAME]
        if MODEL_NAME != "llama3":
            MODEL_LIST.append("llama3")
        if MODEL_NAME != "mistral":
            MODEL_LIST.append("mistral")
            
        print(f"🔌 Integrated local LLaMA client. Default model: '{MODEL_NAME}'")
    except Exception as e:
        print(f"⚠️ Failed to initialize local LLaMA client: {e}. Falling back to OpenCode.", file=sys.stderr)
        LLM_PROVIDER = "opencode"

if LLM_PROVIDER != "local":
    OPENCODE_API_KEY = os.getenv("OPENCODE_API_KEY")

    # Check for API key presence
    if not OPENCODE_API_KEY:
        print("ERROR: OPENCODE_API_KEY is missing. Set it in your .env file, or set LLM_PROVIDER=local")
        sys.exit(1)

    # Central client setup
    client = OpenAI(
        api_key=OPENCODE_API_KEY,
        base_url="https://opencode.ai/zen/v1"
    )

    # Central asynchronous client setup
    async_client = AsyncOpenAI(
        api_key=OPENCODE_API_KEY,
        base_url="https://opencode.ai/zen/v1"
    )

    # Default model configuration 
    MODEL_NAME = "nemotron-3-super-free"
    MODEL_LIST = ["deepseek-v4-flash-free", "qwen3.6-plus-free", "minimax-m2.5-free", "nemotron-3-super-free"]