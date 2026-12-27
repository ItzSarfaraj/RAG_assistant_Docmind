from config import (
    MAX_OUTPUT_TOKENS,
    LLM_MODEL,
    LLM_PROVIDER,
    OPENAI_API_KEY,
    GOOGLE_API_KEY,
)

_llm_cache: dict = {}


def _build_llm(temperature: float):
    if LLM_PROVIDER == "openai":
        from langchain_openai import ChatOpenAI

        return ChatOpenAI(
            model=LLM_MODEL,
            api_key=OPENAI_API_KEY,
            temperature=temperature,
            max_tokens=MAX_OUTPUT_TOKENS,
            timeout=100,
            max_retries=0,
        )

    from langchain_google_genai import ChatGoogleGenerativeAI

    return ChatGoogleGenerativeAI(
        model=LLM_MODEL,
        google_api_key=GOOGLE_API_KEY,
        temperature=temperature,
        max_output_tokens=MAX_OUTPUT_TOKENS,
        timeout=100,
        max_retries=0,
    )


def get_llm(temperature: float = 0.0):
    if temperature not in _llm_cache:
        _llm_cache[temperature] = _build_llm(temperature)
    return _llm_cache[temperature]