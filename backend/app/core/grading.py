from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage
import json
import os


llm = ChatOpenAI(model=os.getenv("MODEL_NAME", "gpt-4o"), temperature=0.3)

async def grade_interview(job_title: str, transcript: list):
    
    if not transcript:
        return {"score": 0, "feedback": "No interview data found."}

    
    formatted_text = "\n".join([f"{entry.get('role', 'unknown').upper()}: {entry.get('content', '')}" for entry in transcript])

    prompt = f"""
    You are an Expert Interview Grader.
    JOB ROLE: {job_title}

    INTERVIEW TRANSCRIPT:
    {formatted_text}

    TASK:
    1. Evaluate the candidate's answers based on relevance, clarity, and technical depth.
    2. Assign a Score from 0 to 100.
    3. Provide brief feedback (2-3 sentences).

    OUTPUT JSON FORMAT ONLY:
    {{
        "score": 85,
        "feedback": "Candidate showed strong knowledge in..."
    }}
    """

    try:
        response = await llm.ainvoke([SystemMessage(content=prompt)])
        
        content = response.content.replace('```json', '').replace('```', '').strip()
        result = json.loads(content)
        return result
    except Exception as e:
        print(f"Grading Error: {e}")
        return {"score": 0, "feedback": "Error during AI grading."}