import os

try:
    import google.generativeai as genai
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

# Make sure to set GOOGLE_API_KEY environment variable
API_KEY = os.environ.get("GOOGLE_API_KEY")

if GENAI_AVAILABLE and API_KEY:
    genai.configure(api_key=API_KEY)
    # Use flash model for fast response cost efficiency
    llm_model = genai.GenerativeModel('gemini-1.5-flash')
else:
    llm_model = None

def generate_farmer_explanation(disease_name: str, cause: str, prevention: list) -> str:
    """
    Given the disease details, use an LLM to generate a very simple,
    encouraging, and easy to understand explanation for a farmer.
    """
    
    if llm_model is None:
        # Fallback if API key is not configured
        return f"Your crop seems to have {disease_name}. This is usually caused by {cause}. Don't worry, you can manage this by taking a few simple steps. Make sure to use the recommended treatments and maintain good field hygiene!"
        
    prompt = f"""
    You are 'Smart Crop Doctor', a helpful AI assistant for farmers. 
    A farmer just uploaded a photo of their crop. We detected the disease is '{disease_name}'.
    The cause is '{cause}' and our recommended prevention steps are: {', '.join(prevention)}.
    
    Please write a short (3-4 sentences), simple, and encouraging explanation for the farmer. 
    Use simple language. You can include an emoji or two. Do not mention that you are an AI. 
    Speak directly to the farmer.
    """
    
    try:
        response = llm_model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"LLM Generation Error: {e}")
        return "Our system detected an issue with your crop. Please rely on the chemical and organic treatments listed below to help it recover."
