import os
import sys
import requests
import asyncio
from openai import OpenAI, AsyncOpenAI

class LocalLlamaClient:
    """
    A standalone, drop-in local LLM client designed to connect to local services
    like Ollama, LM Studio, or LLaMA.cpp.
    
    Exposes both synchronous and asynchronous OpenAI-compatible interfaces, and 
    automatically detects active ports and loaded models on startup.
    """
    def __init__(self, base_url=None, api_key="not-needed", default_model=None):
        # Automatically detect running local LLM instances if base_url is not specified
        self.base_url = base_url or self._detect_local_url()
        self.api_key = api_key
        self.default_model = default_model or self._detect_local_model()
        
        # Instantiate standard OpenAI clients pointing to the local base URL
        self.client = OpenAI(api_key=self.api_key, base_url=self.base_url)
        self.async_client = AsyncOpenAI(api_key=self.api_key, base_url=self.base_url)

    def _detect_local_url(self) -> str:
        """
        Pings common local LLM endpoints to detect which one is running.
        Default order:
        1. Ollama: http://localhost:11434/v1
        2. LM Studio: http://localhost:1234/v1
        3. LLaMA.cpp: http://localhost:8080/v1
        """
        candidates = [
            ("Ollama", "http://localhost:11434/v1", "http://localhost:11434/api/tags"),
            ("LM Studio", "http://localhost:1234/v1", "http://localhost:1234/v1/models"),
            ("LLaMA.cpp", "http://localhost:8080/v1", "http://localhost:8080/v1/models"),
        ]
        
        for name, base, ping_url in candidates:
            try:
                # Use a fast 1-second timeout to avoid long waits
                response = requests.get(ping_url, timeout=1.0)
                if response.status_code == 200:
                    print(f"📡 Detected local LLM service: {name} at {base}", flush=True)
                    return base
            except Exception:
                continue
                
        # Default fallback to Ollama if nothing is found
        print("⚠️ No active local LLM detected. Defaulting to Ollama endpoint (http://localhost:11434/v1)", flush=True)
        return "http://localhost:11434/v1"

    def _detect_local_model(self) -> str:
        """
        Queries the active local LLM service to find any loaded/installed models.
        """
        try:
            # Query the list of models using the detected base URL
            response = requests.get(f"{self.base_url}/models", timeout=1.5)
            if response.status_code == 200:
                data = response.json().get("data", [])
                if data:
                    detected_model = data[0].get("id")
                    print(f"🤖 Detected local model: '{detected_model}'", flush=True)
                    return detected_model
        except Exception:
            pass
            
        # Common local default models based on port matching
        if "11434" in self.base_url:
            return "llama3"  # Standard Ollama default
        return "local-model"

    # Expose chat completions with a structure identical to openai-python
    @property
    def chat(self):
        return self.client.chat

    # Expose chat completions for the async client
    @property
    def async_chat(self):
        return self.async_client.chat

    # High-level helper methods for easy standalone usage
    def generate(self, prompt: str, system_prompt: str = None, model: str = None, **kwargs) -> str:
        """
        Synchronously generates text completion for a prompt.
        """
        model_name = model or self.default_model
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})
        
        try:
            response = self.client.chat.completions.create(
                model=model_name,
                messages=messages,
                **kwargs
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"[Local Llama Client Error]: {e}"

    async def generate_async(self, prompt: str, system_prompt: str = None, model: str = None, **kwargs) -> str:
        """
        Asynchronously generates text completion for a prompt.
        """
        model_name = model or self.default_model
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})
        
        try:
            response = await self.async_client.chat.completions.create(
                model=model_name,
                messages=messages,
                **kwargs
            )
            return response.choices[0].message.content
        except Exception as e:
            return f"[Local Llama Client Async Error]: {e}"


# Self-test block: Can be run standalone to diagnose connectivity
if __name__ == "__main__":
    print("=" * 60)
    print(" --- Local LLaMA Client Standalone Diagnostic Tool ---")
    print("=" * 60)
    print("Testing auto-detection...", flush=True)
    llama = LocalLlamaClient()
    print(f"Target Base URL: {llama.base_url}", flush=True)
    print(f"Target Model:    {llama.default_model}", flush=True)
    
    print("\nSending test query synchronously...", flush=True)
    res = llama.generate("Say 'hello' in exactly one word.")
    print(f"Sync Response:  {repr(res)}", flush=True)
    
    print("\nSending test query asynchronously...", flush=True)
    try:
        loop = asyncio.get_event_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
    async_res = loop.run_until_complete(llama.generate_async("Say 'world' in exactly one word."))
    print(f"Async Response: {repr(async_res)}", flush=True)
    print("=" * 60)
